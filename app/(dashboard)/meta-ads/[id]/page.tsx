"use client";

import { Header } from "@/components/header";
import { useSession } from "next-auth/react";
import { useEffect, useState, use } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { MousePointerClick, DollarSign, Eye, Percent, Activity, MessageSquare } from "lucide-react";
import { MetricsDetailsModal } from "@/components/metrics-details-modal";
import { CampaignPerformanceCharts } from "@/components/campaign-performance-charts";

import { format, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import { QuickFilters } from "@/components/quick-filters";
import { AdvancedFilters } from "@/components/advanced-filters";
import { fetchMetaCampaignInfo, fetchMetaCombinedMetrics, Paging } from "../../../../services/MetaAdsDashboardService";
import { formatCurrency, formatNumber, formatPercent, getStatusText, getStatusColor, formatMonthYear } from "@/lib/format-utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PageProps {
  params: Promise<{ id: string }>;
}

interface Campaign {
  status: string;
  name: string;
}

interface CombinedMetricsResult {
  month: string;
  impressions: number;
  clicks: number;
  costMicros: number;
  messagingConversationStarted7d?: number;
  linkClick?: number;
}

export default function CampaignDetailsPage({ params }: PageProps) {
  const { id } = use(params);
  const { data: session } = useSession();
  const searchParams = useSearchParams();

  const initialName = searchParams.get("name");
  const initialStatus = searchParams.get("status");

  const getDefaultStartDate = () => {
    const accountDate = new Date("2023-04-28T00:00:00");
    const threeYearsAgo = new Date();
    threeYearsAgo.setFullYear(threeYearsAgo.getFullYear() - 3);
    return accountDate < threeYearsAgo ? threeYearsAgo : accountDate;
  };

  const getDefaultEndDate = () => new Date();

  // Estados dos filtros principais
  const [startDate, setStartDate] = useState<Date | null>(getDefaultStartDate());
  const [endDate, setEndDate] = useState<Date | null>(getDefaultEndDate());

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

  // Estados de dados
  const [loadingInfo, setLoadingInfo] = useState<boolean>(true);
  const [loadingMetrics, setLoadingMetrics] = useState<boolean>(true);
  const [results, setResults] = useState<CombinedMetricsResult[]>([]);
  const [paging, setPaging] = useState<Paging | null>(null);
  const [limit, setLimit] = useState<number>(10);
  const [campaignInfo, setCampaignInfo] = useState<Campaign | null>(null);
  const [selectedRowMetrics, setSelectedRowMetrics] = useState<{
    month: string;
    impressions: number;
    clicks: number;
    ctr: number;
    averageCpc?: number;
    cpm: number;
    costMicros: number;
    messagingConversationStarted7d?: number;
    linkClick?: number;
  } | null>(null);

  const loadCampaignInfo = async () => {
    const accessToken = (session as { accessToken?: string })?.accessToken;
    if (!accessToken || !id) return;

    setLoadingInfo(true);
    try {
      const info = await fetchMetaCampaignInfo(id, accessToken);
      if (info) {
        setCampaignInfo({
          name: info.name,
          status: info.effective_status === "ACTIVE" ? "ENABLED" : info.effective_status
        });
      }
    } catch (error) {
      console.error("Erro ao buscar info da campanha Meta Ads:", error);
    } finally {
      setLoadingInfo(false);
    }
  };

  const loadCampaignMetrics = async (cursorParams?: { after?: string; before?: string }) => {
    const accessToken = (session as { accessToken?: string })?.accessToken;
    if (!accessToken || !id) return;

    setLoadingMetrics(true);
    try {
      const response = await fetchMetaCombinedMetrics(id, startDate, endDate, accessToken, {
        limit,
        ...cursorParams,
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setResults((response.data || []) as any);
      setPaging(response.paging || null);
    } catch (error) {
      console.error("Erro ao buscar métricas da campanha Meta Ads:", error);
      setResults([]);
      setPaging(null);
    } finally {
      setLoadingMetrics(false);
    }
  };

  const handleNextPage = () => {
    if (paging?.cursors?.after) {
      void loadCampaignMetrics({ after: paging.cursors.after });
    }
  };

  const handlePreviousPage = () => {
    if (paging?.cursors?.before) {
      void loadCampaignMetrics({ before: paging.cursors.before });
    }
  };

  useEffect(() => {
    if (initialName && initialStatus) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCampaignInfo({
        name: initialName,
        status: initialStatus === "ACTIVE" ? "ENABLED" : initialStatus
      });
      setLoadingInfo(false);
    } else if (session?.accessToken) {
      void loadCampaignInfo();
    } else if (session === null) {
      setLoadingInfo(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, id]);

  useEffect(() => {
    if (session?.accessToken) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void loadCampaignMetrics();
    } else if (session === null) {
      setLoadingMetrics(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, session, startDate, endDate, limit]);

  // Totais agregados (Single Pass)
  let totalClicks = 0;
  let totalCostMicros = 0;
  let totalImpressions = 0;
  let totalLinkClicks = 0;
  let totalMessagingConversations = 0;

  for (const result of results) {
    totalClicks += result.clicks || 0;
    totalCostMicros += result.costMicros || 0;
    totalImpressions += result.impressions || 0;
    totalLinkClicks += result.linkClick || 0;
    totalMessagingConversations += result.messagingConversationStarted7d || 0;
  }

  const avgCtr = totalImpressions > 0 ? totalClicks / totalImpressions : 0;
  const avgCpm = totalImpressions > 0 ? (totalCostMicros / totalImpressions) * 1000 : 0;
  const avgCpc = totalClicks > 0 ? totalCostMicros / totalClicks : 0;

  // Componentes de Cards extraídos para reutilização nas Tabs
  const CardImpressions = () => (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription className="flex items-center gap-2 font-medium">
          <Eye className="h-4 w-4 text-orange-500" />
          Total de Impressões
        </CardDescription>
        <CardTitle className="text-4xl text-orange-600 dark:text-orange-500">
          {loadingMetrics ? <Skeleton className="h-10 w-24" /> : formatNumber(totalImpressions)}
        </CardTitle>
      </CardHeader>
    </Card>
  );

  const CardClicks = () => (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription className="flex items-center gap-2 font-medium">
          <MousePointerClick className="h-4 w-4 text-muted-foreground" />
          Total de Cliques
        </CardDescription>
        <CardTitle className="text-4xl text-blue-600 dark:text-blue-500">
          {loadingMetrics ? <Skeleton className="h-10 w-16" /> : formatNumber(totalClicks)}
        </CardTitle>
      </CardHeader>
    </Card>
  );

  const CardLinkClicks = () => (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription className="flex items-center gap-2 font-medium">
          <MousePointerClick className="h-4 w-4 text-sky-500" />
          Cliques no Link
        </CardDescription>
        <CardTitle className="text-4xl text-sky-600 dark:text-sky-500">
          {loadingMetrics ? <Skeleton className="h-10 w-24" /> : formatNumber(totalLinkClicks)}
        </CardTitle>
      </CardHeader>
    </Card>
  );

  const CardMessagingConversations = () => (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription className="flex items-center gap-2 font-medium">
          <MessageSquare className="h-4 w-4 text-pink-500" />
          Conversas Iniciadas
        </CardDescription>
        <CardTitle className="text-4xl text-pink-600 dark:text-pink-500">
          {loadingMetrics ? <Skeleton className="h-10 w-24" /> : formatNumber(totalMessagingConversations)}
        </CardTitle>
      </CardHeader>
    </Card>
  );

  const CardCtr = () => (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription className="flex items-center gap-2 font-medium">
          <Percent className="h-4 w-4 text-cyan-500" />
          CTR Médio
        </CardDescription>
        <CardTitle className="text-4xl text-cyan-600 dark:text-cyan-500">
          {loadingMetrics ? <Skeleton className="h-10 w-24" /> : formatPercent(avgCtr)}
        </CardTitle>
      </CardHeader>
    </Card>
  );

  const CardCpm = () => (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription className="flex items-center gap-2 font-medium">
          <Activity className="h-4 w-4 text-indigo-500" />
          CPM Médio
        </CardDescription>
        <CardTitle className="text-4xl text-indigo-600 dark:text-indigo-500">
          {loadingMetrics ? <Skeleton className="h-10 w-24" /> : formatCurrency(avgCpm)}
        </CardTitle>
      </CardHeader>
    </Card>
  );

  const CardCpc = () => (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription className="flex items-center gap-2 font-medium">
          <DollarSign className="h-4 w-4 text-amber-500" />
          CPC Médio Geral
        </CardDescription>
        <CardTitle className="text-4xl text-amber-600 dark:text-amber-500">
          {loadingMetrics ? <Skeleton className="h-10 w-24" /> : formatCurrency(avgCpc)}
        </CardTitle>
      </CardHeader>
    </Card>
  );



  const CardTotalCost = () => (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription className="flex items-center gap-2 font-medium">
          <DollarSign className="h-4 w-4 text-purple-600 dark:text-purple-500" />
          Custo Total
        </CardDescription>
        <CardTitle className="text-4xl text-purple-600 dark:text-purple-500">
          {loadingMetrics ? <Skeleton className="h-10 w-32" /> : formatCurrency(totalCostMicros)}
        </CardTitle>
      </CardHeader>
    </Card>
  );

  const MetricsTable = () => (
    <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden mt-2">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent bg-muted/50">
            <TableHead>Mês</TableHead>
            <TableHead className="text-right font-bold">Impressões</TableHead>
            <TableHead className="text-right font-bold">Cliques</TableHead>
            <TableHead className="text-right font-bold">Cliques no Link</TableHead>
            <TableHead className="text-right font-bold">Mensagens</TableHead>
            <TableHead className="text-right font-bold">Custo</TableHead>
            <TableHead className="text-center w-25 font-bold">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loadingMetrics ? (
            <TableRow>
              <TableCell colSpan={7} className="h-32 text-center">
                <div className="flex justify-center items-center h-full">
                  <span className="text-muted-foreground animate-pulse">Carregando métricas...</span>
                </div>
              </TableCell>
            </TableRow>
          ) : results.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                Nenhum dado de métrica encontrado para este período.
              </TableCell>
            </TableRow>
          ) : (
            results.map((result, index) => {
              const rowClicks = result.clicks || 0;
              const rowImpressions = result.impressions || 0;
              const rowCostMicros = result.costMicros || 0;

              const rowCtr = rowImpressions > 0 ? rowClicks / rowImpressions : 0;
              const rowCpm = rowImpressions > 0 ? (rowCostMicros / rowImpressions) * 1000 : 0;
              const rowCpc = rowClicks > 0 ? rowCostMicros / rowClicks : 0;

              return (
                <TableRow key={index}>
                  <TableCell className="font-medium capitalize">
                    {formatMonthYear(result.month)}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {formatNumber(rowImpressions)}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {formatNumber(rowClicks)}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground font-medium">
                    {result.linkClick !== undefined ? formatNumber(result.linkClick) : "-"}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground font-medium">
                    {result.messagingConversationStarted7d !== undefined ? formatNumber(result.messagingConversationStarted7d) : "-"}
                  </TableCell>
                  <TableCell className="text-right font-medium text-purple-600">
                    {formatCurrency(rowCostMicros)}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={() =>
                        setSelectedRowMetrics({
                          month: result.month,
                          impressions: rowImpressions,
                          clicks: rowClicks,
                          ctr: rowCtr,
                          averageCpc: rowCpc,
                          cpm: rowCpm,
                          costMicros: rowCostMicros,
                          messagingConversationStarted7d: result.messagingConversationStarted7d,
                          linkClick: result.linkClick,
                        })
                      }
                    >
                      <Eye className="h-4 w-4" />
                      <span className="sr-only">Detalhes</span>
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
        <TableFooter>
          <TableRow className="hover:bg-transparent">
            <TableCell className="font-bold">Total</TableCell>
            <TableCell className="text-right font-bold">
              {formatNumber(totalImpressions)}
            </TableCell>
            <TableCell className="text-right font-bold">
              {formatNumber(totalClicks)}
            </TableCell>
            <TableCell className="text-right font-bold text-muted-foreground">
              {totalLinkClicks > 0 ? formatNumber(totalLinkClicks) : "-"}
            </TableCell>
            <TableCell className="text-right font-bold text-muted-foreground">
              {totalMessagingConversations > 0 ? formatNumber(totalMessagingConversations) : "-"}
            </TableCell>
            <TableCell colSpan={2} className="text-center font-bold">
              <div className="ml-4">
                {formatCurrency(totalCostMicros)}
              </div>
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
      {results.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-4 border-t bg-muted/10">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">Itens por página:</span>
            <Select
              value={String(limit)}
              onValueChange={(val) => setLimit(Number(val))}
            >
              <SelectTrigger className="w-[80px] h-8">
                <SelectValue placeholder="10" />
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
                disabled={!paging.previous || loadingMetrics}
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleNextPage}
                disabled={!paging.next || loadingMetrics}
              >
                Próximo
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-1 flex-col h-full bg-muted/20">
      <Header>
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-1 max-w-full no-scrollbar">
          <div className="ml-2 text-xs font-medium text-muted-foreground flex items-center bg-muted/50 px-3 py-1.5 rounded-md border whitespace-nowrap shrink-0">
            {startDate && endDate ? `${format(startDate, "dd/MM/yyyy")} a ${format(endDate, "dd/MM/yyyy")}` : "Todo o Período"}
          </div>

          <QuickFilters
            onDateChange={handleDateChange}
          />

          <AdvancedFilters
            initialStartDate={startDate || undefined}
            initialEndDate={endDate || undefined}
            onApply={handleDateChange}
          />
        </div>
      </Header>

      <div className="flex flex-1 flex-col p-4 md:p-6 lg:p-8 gap-6">
        {/* Cabeçalho da página (Título) */}
        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {loadingInfo && !campaignInfo ? (
                <Skeleton className="h-9 w-64" />
              ) : (
                campaignInfo?.name || "Campanha não encontrada"
              )}
            </h1>
            <p className="text-muted-foreground mt-2 flex items-center gap-2">
              ID: {id}
              {campaignInfo?.status && (
                <span className={cn(
                  "inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset",
                  getStatusColor(campaignInfo.status)
                )}>
                  {getStatusText(campaignInfo.status)}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* KPIs Tabs */}
        <Tabs defaultValue="relevantes" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="relevantes">Relevantes</TabsTrigger>
            <TabsTrigger value="trafego">Tráfego</TabsTrigger>
            <TabsTrigger value="custos">Custos</TabsTrigger>
            <TabsTrigger value="todos">Todos</TabsTrigger>
          </TabsList>

          <TabsContent value="relevantes" className="mt-0">
            <div className="grid auto-rows-min gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
              <CardTotalCost />
              <CardImpressions />
              <CardClicks />
              <CardLinkClicks />
              <CardMessagingConversations />
            </div>
          </TabsContent>

          <TabsContent value="trafego" className="mt-0">
            <div className="grid auto-rows-min gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
              <CardImpressions />
              <CardClicks />
              <CardLinkClicks />
              <CardCtr />
              <CardCpc />
            </div>
          </TabsContent>

          <TabsContent value="custos" className="mt-0">
            <div className="grid auto-rows-min gap-4 grid-cols-1 md:grid-cols-3 lg:grid-cols-3">
              <CardTotalCost />
              <CardCpm />
              <CardCpc />
            </div>
          </TabsContent>

          <TabsContent value="todos" className="mt-0">
            <div className="grid auto-rows-min gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              <CardTotalCost />
              <CardImpressions />
              <CardClicks />
              <CardLinkClicks />
              <CardCtr />
              <CardCpm />
              <CardCpc />
              <CardMessagingConversations />
            </div>
          </TabsContent>
        </Tabs>

        {/* Dados Detalhados Tabs (Tabela vs Gráficos) */}
        <Tabs defaultValue="tabela" className="w-full mt-2">
          <TabsList className="mb-4">
            <TabsTrigger value="tabela">Tabela de Desempenho</TabsTrigger>
            <TabsTrigger value="graficos">Gráfico de Desempenho</TabsTrigger>
          </TabsList>

          <TabsContent value="tabela" className="mt-0">
            <MetricsTable />
          </TabsContent>

          <TabsContent value="graficos" className="mt-0">
            {loadingMetrics ? (
              <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden mt-2 p-8 flex justify-center items-center h-64">
                <span className="text-muted-foreground animate-pulse">Carregando gráficos...</span>
              </div>
            ) : results.length > 0 ? (
              <div className="mt-2">
                <CampaignPerformanceCharts
                  data={results}
                  startDate={startDate}
                  endDate={endDate}
                />
              </div>
            ) : (
              <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden mt-2 p-8 flex justify-center items-center h-64">
                <span className="text-muted-foreground">Nenhum dado encontrado para gerar gráficos.</span>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Modal de Detalhes */}
        {selectedRowMetrics && (
          <MetricsDetailsModal
            month={selectedRowMetrics.month}
            impressions={selectedRowMetrics.impressions}
            clicks={selectedRowMetrics.clicks}
            ctr={selectedRowMetrics.ctr}
            averageCpc={selectedRowMetrics.averageCpc}
            cpm={selectedRowMetrics.cpm}
            costMicros={selectedRowMetrics.costMicros}
            messagingConversationStarted7d={selectedRowMetrics.messagingConversationStarted7d}
            linkClick={selectedRowMetrics.linkClick}
            formatCurrency={formatCurrency}
            formatNumber={formatNumber}
            formatPercent={formatPercent}
            open={!!selectedRowMetrics}
            onOpenChange={(open: boolean) => !open && setSelectedRowMetrics(null)}
          />
        )}
      </div>
    </div>
  );
}
