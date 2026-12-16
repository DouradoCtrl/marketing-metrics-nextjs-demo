"use client";

import { Header } from "@/components/header";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { format, differenceInDays } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CircleCheck, CirclePause, Search, LayoutList, CheckCircle2, PauseCircle, MousePointerClick, Eye, DollarSign, Activity, MessageSquare, SlidersHorizontal } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { QuickFilters } from "@/components/quick-filters";
import { AdvancedFilters } from "@/components/advanced-filters";
import { InvestmentProgress } from "@/components/investment-progress";
import { MetaCampaignMonthlyChart } from "@/components/meta-campaign-monthly-chart";
import { fetchAccountInsights, fetchMetaCampaigns, Campaign, Paging } from "../../../services/MetaAdsDashboardService";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const formatMetaCurrency = (val?: string | number) => {
  if (val === undefined || val === null || isNaN(Number(val))) return "R$ 0,00";
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(val));
};

const formatNumber = (num?: string | number) => {
  if (!num) return "0";
  return new Intl.NumberFormat('pt-BR').format(Number(num));
};

const BUDGET_SETTINGS = {
  MIN: 3500,
  MAX: 4000,
  STEP: 50,
} as const;

export default function Page() {
  const { data: session } = useSession();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [paging, setPaging] = useState<Paging | null>(null);
  const [loading, setLoading] = useState(true);
  const [generalMetrics, setGeneralMetrics] = useState<Record<string, number>[] | null>(null);
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [visibleColumns, setVisibleColumns] = useState({
    id: false,
    status: true,
    clicks: true,
    linkClicks: true,
    messages: true,
    impressions: true,
    cpc: false,
    spend: true,
  });

  const getDefaultStartDate = () => {
    const accountDate = new Date("2023-04-28T00:00:00");
    const threeYearsAgo = new Date();
    threeYearsAgo.setFullYear(threeYearsAgo.getFullYear() - 3);
    return accountDate < threeYearsAgo ? threeYearsAgo : accountDate;
  };

  const getDefaultEndDate = () => new Date();

  const [startDate, setStartDate] = useState<Date | null>(getDefaultStartDate());
  const [endDate, setEndDate] = useState<Date | null>(getDefaultEndDate());
  const [monthlyBudget, setMonthlyBudget] = useState<number[]>([BUDGET_SETTINGS.MIN]);
  const [limit, setLimit] = useState<number>(25);
  const [pageNumber, setPageNumber] = useState<number>(1);

  const loadData = async (cursorParams?: { after?: string; before?: string }) => {
    const accessToken = session?.accessToken;
    if (!accessToken) return;

    setLoading(true);
    setLoadingMetrics(true);
    try {
      const formattedDateRange = {
        date_start: startDate ? format(startDate, "yyyy-MM-dd") : "2023-04-28",
        date_stop: endDate ? format(endDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
      };

      const [campaignsData, metricsData] = await Promise.all([
        fetchMetaCampaigns(formattedDateRange, accessToken, {
          limit,
          ...cursorParams,
        }),
        fetchAccountInsights(formattedDateRange, accessToken),
      ]);

      setCampaigns(campaignsData?.data || []);
      setPaging(campaignsData?.paging || null);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setGeneralMetrics((metricsData?.data || []) as any);

      if (!cursorParams?.after && !cursorParams?.before) {
        setPageNumber(1);
      }
    } catch (error) {
      console.error("Erro ao buscar dados do Meta Ads:", error);
      setCampaigns([]);
      setPaging(null);
      setGeneralMetrics([]);
    } finally {
      setLoading(false);
      setLoadingMetrics(false);
    }
  };

  useEffect(() => {
    const accessToken = session?.accessToken;
    if (!accessToken) {
      if (session === null) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLoading(false);
        setLoadingMetrics(false);
      }
      return;
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, startDate, endDate, limit]);

  const activeCampaigns = campaigns.filter(
    (c) => c.effective_status === "ACTIVE"
  ).length;
  const pausedCampaigns = campaigns.filter(
    (c) => c.effective_status === "PAUSED"
  ).length;

  const handleDateChange = (start: Date | null, end: Date | null) => {
    let resolvedStart = start || getDefaultStartDate();
    const resolvedEnd = end || getDefaultEndDate();

    // Limita o período a no máximo 3 anos (1095 dias)
    if (differenceInDays(resolvedEnd, resolvedStart) > 1095) {
      const adjustedStart = new Date(resolvedEnd);
      adjustedStart.setFullYear(adjustedStart.getFullYear() - 3);
      resolvedStart = adjustedStart;
    }

    setStartDate(resolvedStart);
    setEndDate(resolvedEnd);
  };

  const handleAdvancedFilterApply = (start: Date, end: Date) => {
    handleDateChange(start, end);
  };

  const handleNextPage = () => {
    if (paging?.cursors?.after) {
      loadData({ after: paging.cursors.after });
      setPageNumber((prev) => prev + 1);
    }
  };

  const handlePreviousPage = () => {
    if (paging?.cursors?.before) {
      loadData({ before: paging.cursors.before });
      setPageNumber((prev) => Math.max(1, prev - 1));
    }
  };

  const diffDays = differenceInDays(endDate!, startDate!);
  const periodMonths = Math.max(1, Math.round(diffDays / 30));
  const totalBudget = monthlyBudget[0] * periodMonths;

  // Agregar métricas gerais da conta a partir da resposta da API
  const clicks = generalMetrics?.reduce((sum: number, item: Record<string, number>) => sum + (item.clicks || 0), 0) || 0;
  const linkClicks = generalMetrics?.reduce((sum: number, item: Record<string, number>) => sum + (item.linkClick || 0), 0) || 0;
  const messagingConversations = generalMetrics?.reduce((sum: number, item: Record<string, number>) => sum + (item.messagingConversationStarted7d || 0), 0) || 0;
  const impressions = generalMetrics?.reduce((sum: number, item: Record<string, number>) => sum + (item.impressions || 0), 0) || 0;
  const spend = generalMetrics?.reduce((sum: number, item: Record<string, number>) => sum + (item.spend || 0), 0) || 0;
  const cpc = clicks > 0 ? spend / clicks : (generalMetrics?.[0]?.cpc || 0);
  const activeColumnsCount = 3 + Object.values(visibleColumns).filter(Boolean).length;

  const currentSpend = spend;

  return (
    <div className="flex flex-1 flex-col min-w-0">
      <Header>
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-1 max-w-full no-scrollbar">
          <div className="ml-2 text-xs font-medium text-muted-foreground flex items-center bg-muted/50 px-3 py-1.5 rounded-md border whitespace-nowrap shrink-0">
            {startDate && endDate ? `${format(startDate, "dd/MM/yyyy")} a ${format(endDate, "dd/MM/yyyy")}` : "Todo o Período"}
          </div>
          <QuickFilters onDateChange={handleDateChange} />
          <AdvancedFilters 
            initialStartDate={startDate || undefined} 
            initialEndDate={endDate || undefined} 
            onApply={handleAdvancedFilterApply} 
          />
        </div>
      </Header>
      <div className="flex flex-1 flex-col p-4 md:p-6 lg:p-8 gap-6 min-w-0">
        
        {/* Cabeçalho da Página */}
        <div className="flex items-center gap-3">
          <img src="/logos/metalogo.svg" alt="Meta Logo" className="w-8 h-8 shrink-0" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Meta Ads</h1>
            <p className="text-sm text-muted-foreground">Desempenho geral e métricas consolidadas das suas campanhas do Meta Ads.</p>
          </div>
        </div>

        {/* Métricas Gerais (Conta) */}
        <div className="grid auto-rows-min gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <MousePointerClick className="h-4 w-4 text-blue-600 dark:text-blue-500" />
                Total de Cliques
              </CardDescription>
              <CardTitle className="text-3xl">
                {loadingMetrics ? <Skeleton className="h-8 w-24" /> : formatNumber(clicks)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <MousePointerClick className="h-4 w-4 text-sky-600 dark:text-sky-500" />
                Cliques no Link
              </CardDescription>
              <CardTitle className="text-3xl">
                {loadingMetrics ? <Skeleton className="h-8 w-24" /> : formatNumber(linkClicks)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-pink-600 dark:text-pink-500" />
                Conversas Iniciadas
              </CardDescription>
              <CardTitle className="text-3xl">
                {loadingMetrics ? <Skeleton className="h-8 w-24" /> : formatNumber(messagingConversations)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-purple-600 dark:text-purple-500" />
                Total de Impressões
              </CardDescription>
              <CardTitle className="text-3xl">
                {loadingMetrics ? <Skeleton className="h-8 w-24" /> : formatNumber(impressions)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-orange-600 dark:text-orange-500" />
                CPC Médio Geral
              </CardDescription>
              <CardTitle className="text-3xl">
                {loadingMetrics ? <Skeleton className="h-8 w-24" /> : formatMetaCurrency(cpc)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-emerald-600 dark:text-emerald-500" />
                Custo Total
              </CardDescription>
              <CardTitle className="text-3xl">
                {loadingMetrics ? <Skeleton className="h-8 w-24" /> : formatMetaCurrency(spend)}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        <InvestmentProgress
          currentSpend={currentSpend}
          periodMonths={periodMonths}
          monthlyBudget={monthlyBudget}
          onMonthlyBudgetChange={setMonthlyBudget}
          totalBudget={totalBudget}
          loading={loadingMetrics}
          minBudget={BUDGET_SETTINGS.MIN}
          maxBudget={BUDGET_SETTINGS.MAX}
          step={BUDGET_SETTINGS.STEP}
        />

        <Tabs defaultValue="campaign" className="w-full">
          <TabsList>
            <TabsTrigger value="campaign">Campanhas</TabsTrigger>
            <TabsTrigger value="graphics">Gráficos</TabsTrigger>
          </TabsList>
          <TabsContent value="campaign" className="min-w-0">
            <div className="grid auto-rows-min gap-4 md:grid-cols-3 my-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription className="flex items-center gap-2">
                    <LayoutList className="h-4 w-4 text-muted-foreground" />
                    Campanhas Carregadas
                  </CardDescription>
                  <CardTitle className="text-3xl">{loading ? <Skeleton className="h-8 w-16" /> : campaigns.length}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-500" />
                    Campanhas Ativas
                  </CardDescription>
                  <CardTitle className="text-3xl text-green-600 dark:text-green-500">
                    {loading ? <Skeleton className="h-8 w-16" /> : activeCampaigns}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription className="flex items-center gap-2">
                    <PauseCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-500" />
                    Campanhas Pausadas
                  </CardDescription>
                  <CardTitle className="text-3xl text-yellow-600 dark:text-yellow-500">
                    {loading ? <Skeleton className="h-8 w-16" /> : pausedCampaigns}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 mt-2">
              <div>
                <h3 className="text-lg font-semibold tracking-tight">Campanhas</h3>
                <p className="text-sm text-muted-foreground">Gerencie e analise o desempenho individual das suas campanhas do Meta Ads.</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8 gap-2">
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      <span>Colunas</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Visualizar Colunas</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem
                      checked={visibleColumns.id}
                      onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, id: checked }))}
                    >
                      ID da Campanha
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleColumns.status}
                      onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, status: checked }))}
                    >
                      Status
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleColumns.clicks}
                      onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, clicks: checked }))}
                    >
                      Cliques Totais
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleColumns.linkClicks}
                      onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, linkClicks: checked }))}
                    >
                      Cliques no Link
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleColumns.messages}
                      onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, messages: checked }))}
                    >
                      Mensagens
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleColumns.impressions}
                      onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, impressions: checked }))}
                    >
                      Impressões
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleColumns.cpc}
                      onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, cpc: checked }))}
                    >
                      CPC Médio
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={visibleColumns.spend}
                      onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, spend: checked }))}
                    >
                      Custo
                    </DropdownMenuCheckboxItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden mt-2">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-center w-16">#</TableHead>
                    <TableHead>Nome</TableHead>
                    {visibleColumns.id && <TableHead>ID</TableHead>}
                    {visibleColumns.status && <TableHead className="text-center">Status</TableHead>}
                    {visibleColumns.clicks && <TableHead className="text-right">Cliques</TableHead>}
                    {visibleColumns.linkClicks && <TableHead className="text-right">Cliques no Link</TableHead>}
                    {visibleColumns.messages && <TableHead className="text-right">Mensagens</TableHead>}
                    {visibleColumns.impressions && <TableHead className="text-right">Impressões</TableHead>}
                    {visibleColumns.cpc && <TableHead className="text-right">CPC Médio</TableHead>}
                    {visibleColumns.spend && <TableHead className="text-right">Custo</TableHead>}
                    <TableHead className="text-center">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={activeColumnsCount} className="h-24 text-center">
                        <div className="flex justify-center items-center h-full space-x-2">
                          <Skeleton className="h-8 w-full max-w-[500px]" />
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : campaigns.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={activeColumnsCount} className="h-24 text-center text-muted-foreground">
                        Nenhuma campanha encontrada.
                      </TableCell>
                    </TableRow>
                  ) : (
                    campaigns.map((campaign, index) => {
                      const campaignInsight = campaign.insights?.data?.[0];
                      return (
                        <TableRow key={campaign.id}>
                          <TableCell className="text-center text-muted-foreground">{(pageNumber - 1) * limit + index + 1}</TableCell>
                          <TableCell className="font-medium">{campaign.name}</TableCell>
                          {visibleColumns.id && (
                             <TableCell>
                               <Badge variant="outline" className="font-mono">
                                 {campaign.id}
                               </Badge>
                             </TableCell>
                           )}
                           {visibleColumns.status && (
                             <TableCell className="text-center">
                               <div className="flex justify-center">
                                 {campaign.effective_status === "ACTIVE" ? (
                                   <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-500">
                                     <CircleCheck className="h-4 w-4" />
                                     <span className="text-xs font-medium">Ativa</span>
                                   </div>
                                 ) : campaign.effective_status === "PAUSED" ? (
                                   <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-500">
                                     <CirclePause className="h-4 w-4" />
                                     <span className="text-xs font-medium">Pausada</span>
                                   </div>
                                 ) : (
                                   <span className="text-xs font-medium text-muted-foreground">{campaign.effective_status}</span>
                                 )}
                               </div>
                             </TableCell>
                           )}
                           {visibleColumns.clicks && (
                             <TableCell className="text-right font-medium">
                               {formatNumber(campaignInsight?.clicks)}
                             </TableCell>
                           )}
                           {visibleColumns.linkClicks && (
                             <TableCell className="text-right font-medium text-muted-foreground">
                               {campaignInsight?.linkClick !== undefined ? formatNumber(campaignInsight.linkClick) : "-"}
                             </TableCell>
                           )}
                           {visibleColumns.messages && (
                             <TableCell className="text-right font-medium text-muted-foreground">
                               {campaignInsight?.messagingConversationStarted7d !== undefined ? formatNumber(campaignInsight.messagingConversationStarted7d) : "-"}
                             </TableCell>
                           )}
                           {visibleColumns.impressions && (
                             <TableCell className="text-right font-medium">
                               {formatNumber(campaignInsight?.impressions)}
                             </TableCell>
                           )}
                           {visibleColumns.cpc && (
                             <TableCell className="text-right font-medium text-muted-foreground">
                               {formatMetaCurrency(campaignInsight?.cpc)}
                             </TableCell>
                           )}
                           {visibleColumns.spend && (
                             <TableCell className="text-right font-medium text-muted-foreground">
                               {formatMetaCurrency(campaignInsight?.spend)}
                             </TableCell>
                           )}
                          <TableCell>
                            <div className="flex justify-center">
                              <Button size="sm" variant="outline" className="h-8 gap-1.5" asChild>
                                <Link href={`/meta-ads/${campaign.id}?name=${encodeURIComponent(campaign.name)}&status=${campaign.effective_status}`}>
                                  <Search className="h-3.5 w-3.5" />
                                  <span>Detalhes</span>
                                </Link>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
              {/* Paginação */}
              {campaigns.length > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-4 border-t bg-muted/10">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">Itens por página:</span>
                    <Select
                      value={String(limit)}
                      onValueChange={(val) => setLimit(Number(val))}
                    >
                      <SelectTrigger className="w-[80px] h-8">
                        <SelectValue placeholder="25" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5</SelectItem>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="25">25</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                        <SelectItem value="100">100</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {paging && (paging.previous || paging.next) && (
                    <div className="flex items-center space-x-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handlePreviousPage}
                        disabled={!paging.previous || loading}
                      >
                        Anterior
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleNextPage}
                        disabled={!paging.next || loading}
                      >
                        Próximo
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </TabsContent>
          <TabsContent value="graphics">
            <MetaCampaignMonthlyChart className="mt-6"
              accessToken={session?.accessToken || ""}
              startDate={startDate}
              endDate={endDate}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
