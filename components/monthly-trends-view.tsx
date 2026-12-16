"use client";

import { Sparkles, MessageSquare, CheckCircle, TrendingUp } from "lucide-react";


import {
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
  Area,
  AreaChart,
} from "recharts";

import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const formatNumber = (num?: string | number) => {
  if (num === undefined || num === null) return "0";
  return new Intl.NumberFormat("pt-BR").format(Number(num));
};

const monthlyChartConfig = {
  messages: { label: "Mensagens", color: "#6366f1" },
  sales: { label: "Vendas", color: "#10b981" },
  conversionRate: { label: "Taxa de Conversão (%)", color: "#06b6d4" },
} satisfies ChartConfig;

interface MonthlyMergedData {
  month: string;
  displayMonth: string;
  messages: number;
  sales: number;
  conversionRate: number;
}

interface MonthlyTrendsViewProps {
  monthlyData: MonthlyMergedData[];
  loadingMonthly: boolean;
}

export function MonthlyTrendsView({
  monthlyData,
  loadingMonthly,
}: MonthlyTrendsViewProps) {
  const totalMonthlyMessages = monthlyData.reduce(
    (acc, curr) => acc + curr.messages,
    0,
  );
  const totalMonthlySales = monthlyData.reduce(
    (acc, curr) => acc + curr.sales,
    0,
  );

  const bestSalesMonth =
    monthlyData.length > 0
      ? [...monthlyData].sort((a, b) => b.sales - a.sales)[0]
      : null;

  const bestConvMonth =
    monthlyData.length > 0
      ? [...monthlyData].sort((a, b) => b.conversionRate - a.conversionRate)[0]
      : null;

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-[800px] shrink-0 select-none">
      {/* PAGE HEADER DA ESQUERDA */}
      <div className="text-center max-w-2xl select-none mb-2">
        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-foreground/75 bg-clip-text flex items-center justify-center gap-2">
          Tendências Mensais
        </h2>
        <p className="text-sm text-muted-foreground mt-2">
          Evolução histórica mensal de mensagens e vendas para análise de
          sazonalidade e conversão.
        </p>
      </div>

      {/* CARDS DE RESUMO MENSAL */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full justify-items-center">
        {/* Card 1: Mensagens Totais */}
        <Card className="w-[180px] p-0 transition-all duration-300 hover:border-indigo-500/40 hover:shadow-[0_0_15px_-5px_rgba(99,102,241,0.15)]">
          <CardHeader className="p-3.5 pb-3 flex flex-col gap-1 items-center text-center">
            <CardDescription className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <MessageSquare className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>Mensagens Totais</span>
            </CardDescription>
            <CardTitle className="text-xl font-bold tracking-tight text-foreground mt-1">
              {loadingMonthly ? (
                <Skeleton className="w-16 h-6" />
              ) : (
                formatNumber(totalMonthlyMessages)
              )}
            </CardTitle>
          </CardHeader>
        </Card>

        {/* Card 2: Vendas Totais */}
        <Card className="w-[180px] p-0 transition-all duration-300 hover:border-emerald-500/40 hover:shadow-[0_0_15px_-5px_rgba(16,185,129,0.15)]">
          <CardHeader className="p-3.5 pb-3 flex flex-col gap-1 items-center text-center">
            <CardDescription className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Vendas Totais</span>
            </CardDescription>
            <CardTitle className="text-xl font-bold tracking-tight text-foreground mt-1">
              {loadingMonthly ? (
                <Skeleton className="w-16 h-6" />
              ) : (
                formatNumber(totalMonthlySales)
              )}
            </CardTitle>
          </CardHeader>
        </Card>

        {/* Card 3: Melhor Mês */}
        <Card className="w-[180px] p-0 transition-all duration-300 hover:border-amber-500/40 hover:shadow-[0_0_15px_-5px_rgba(245,158,11,0.15)]">
          <CardHeader className="p-3.5 pb-3 flex flex-col gap-1 items-center text-center">
            <CardDescription className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <TrendingUp className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Melhor Mês</span>
            </CardDescription>
            <CardTitle className="text-base font-bold tracking-tight text-foreground mt-1">
              {loadingMonthly ? (
                <Skeleton className="w-16 h-6" />
              ) : bestSalesMonth ? (
                `${bestSalesMonth.displayMonth}`
              ) : (
                "-"
              )}
            </CardTitle>
            <span className="text-[10px] text-muted-foreground font-mono mt-0.5">
              {bestSalesMonth
                ? `${formatNumber(bestSalesMonth.sales)} vendas`
                : ""}
            </span>
          </CardHeader>
        </Card>

        {/* Card 4: Pico de Conversão */}
        <Card className="w-[180px] p-0 transition-all duration-300 hover:border-cyan-500/40 hover:shadow-[0_0_15px_-5px_rgba(6,182,212,0.15)]">
          <CardHeader className="p-3.5 pb-3 flex flex-col gap-1 items-center text-center">
            <CardDescription className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>Pico Conversão</span>
            </CardDescription>
            <CardTitle className="text-base font-bold tracking-tight text-foreground mt-1">
              {loadingMonthly ? (
                <Skeleton className="w-16 h-6" />
              ) : bestConvMonth ? (
                `${bestConvMonth.displayMonth}`
              ) : (
                "-"
              )}
            </CardTitle>
            <span className="text-[10px] text-muted-foreground font-mono mt-0.5">
              {bestConvMonth
                ? `${bestConvMonth.conversionRate.toFixed(1).replace(".", ",")}%`
                : ""}
            </span>
          </CardHeader>
        </Card>
      </div>

      {/* GRÁFICOS */}
      <div className="flex flex-col gap-6 w-full items-center">
        {/* Grafico 1: Mensagens vs Vendas */}
        <Card className="w-full max-w-[800px] border bg-card text-card-foreground shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" /> Comparativo
              Mensal: Mensagens vs Vendas
            </CardTitle>
            <CardDescription>
              Visualização mensal consolidada do tráfego de conversas em relação
              às vendas efetivadas.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            {loadingMonthly ? (
              <Skeleton className="h-[250px] w-full" />
            ) : monthlyData.length === 0 ? (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">
                Nenhum dado encontrado para o período selecionado.
              </div>
            ) : (
              <ChartContainer
                config={monthlyChartConfig}
                className="h-[250px] w-full"
              >
                <LineChart
                  data={monthlyData}
                  margin={{ left: 12, right: 12, top: 10, bottom: 5 }}
                >
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="3 3"
                    className="stroke-muted/30"
                  />
                  <XAxis
                    dataKey="displayMonth"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                  />
                  <YAxis
                    yAxisId="left"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={4}
                    width={30}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    yAxisId="left"
                    dataKey="messages"
                    type="monotone"
                    stroke="var(--color-messages)"
                    strokeWidth={3}
                    dot={{
                      r: 4,
                      strokeWidth: 2,
                      fill: "var(--color-messages)",
                    }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    yAxisId="left"
                    dataKey="sales"
                    type="monotone"
                    stroke="var(--color-sales)"
                    strokeWidth={3}
                    dot={{ r: 4, strokeWidth: 2, fill: "var(--color-sales)" }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* Grafico 2: Taxa de Conversão Mensal */}
        <Card className="w-full max-w-[800px] border bg-card text-card-foreground shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" /> Taxa de Conversão
              Mensal (%)
            </CardTitle>
            <CardDescription>
              Percentual mensal de leads convertidos em vendas concluídas.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            {loadingMonthly ? (
              <Skeleton className="h-[180px] w-full" />
            ) : monthlyData.length === 0 ? (
              <div className="h-[180px] flex items-center justify-center text-muted-foreground text-sm">
                Nenhum dado encontrado para o período selecionado.
              </div>
            ) : (
              <ChartContainer
                config={monthlyChartConfig}
                className="h-[180px] w-full"
              >
                <AreaChart
                  data={monthlyData}
                  margin={{ left: 12, right: 12, top: 10, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="colorConv" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="var(--color-conversionRate)"
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--color-conversionRate)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="3 3"
                    className="stroke-muted/30"
                  />
                  <XAxis
                    dataKey="displayMonth"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickMargin={4}
                    width={30}
                    unit="%"
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    dataKey="conversionRate"
                    type="monotone"
                    stroke="var(--color-conversionRate)"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorConv)"
                    dot={{
                      r: 3,
                      strokeWidth: 1.5,
                      fill: "var(--color-conversionRate)",
                    }}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
