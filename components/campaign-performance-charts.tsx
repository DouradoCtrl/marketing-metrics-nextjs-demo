"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Line,
  LineChart,
} from "recharts"
import { TrendingUp, DollarSign, Activity } from "lucide-react"
import { format } from "date-fns"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import { formatCurrency, formatNumber, formatPercent, formatMonthYear } from "@/lib/format-utils"

interface MonthlyData {
  month: string;
  impressions: number;
  clicks: number;
  costMicros: number;
}

interface CampaignPerformanceChartsProps {
  data: MonthlyData[];
  startDate: Date | null;
  endDate: Date | null;
}

export function CampaignPerformanceCharts({
  data,
  startDate,
  endDate
}: CampaignPerformanceChartsProps) {

  // Ordena os dados cronologicamente (crescente)
  const sortedData = [...data].sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());

  // Prepara os dados adicionando métricas calculadas por mês
  const chartData = sortedData.map(item => {
    const cost = item.costMicros || 0;
    const cpc = item.clicks > 0 ? cost / item.clicks : 0;
    const ctr = item.impressions > 0 ? (item.clicks / item.impressions) : 0;

    return {
      ...item,
      formattedMonth: formatMonthYear(item.month),
      cpc,
      ctr,
    };
  });

  const efficiencyConfig = {
    cpc: { label: "CPC", color: "#3b82f6" },
  }

  const trafficConfig = {
    clicks: { label: "Cliques", color: "#3b82f6" },
    impressions: { label: "Impressões", color: "#8b5cf6" },
  }

  const dateRangeStr = startDate && endDate 
    ? `${format(startDate, "dd/MM/yyyy")} a ${format(endDate, "dd/MM/yyyy")}`
    : "Todo o período";

  return (
    <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
      {/* Gráfico 1: Eficiência de Custo (CPC) */}
      <Card className="flex flex-col">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-muted-foreground" />
            <CardTitle>CPC Médio Mensal</CardTitle>
          </div>
          <CardDescription>Oscilação do CPC ao longo do tempo ({dateRangeStr})</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 pb-4">
          <ChartContainer config={efficiencyConfig} className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 20, right: 10, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis 
                  dataKey="formattedMonth" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fontSize: 12 }}
                  tickMargin={8}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `R$ ${val}`}
                  tick={{ fontSize: 11 }}
                  width={60}
                />
                <ChartTooltip 
                  cursor={{ stroke: 'rgba(0,0,0,0.1)', strokeWidth: 2 }}
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="rounded-lg border border-border/50 bg-background px-3 py-2 text-sm shadow-xl min-w-40">
                          <div className="font-semibold mb-2">{label}</div>
                          <div className="grid gap-2">
                            {payload.map((entry, index) => (
                              <div key={index} className="flex justify-between items-center gap-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                                  <span className="text-muted-foreground">{entry.name}</span>
                                </div>
                                <span className="font-bold font-mono tabular-nums">{formatCurrency(entry.value as number)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <ChartLegend verticalAlign="top" height={36} content={<ChartLegendContent />} />
                <Line 
                  type="monotone" 
                  dataKey="cpc" 
                  name="CPC"
                  stroke="var(--color-cpc)" 
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
        <CardFooter className="flex-col items-start gap-2 text-sm pt-2 border-t">
          <div className="flex gap-2 font-medium leading-none items-center">
            <DollarSign className="h-4 w-4 text-purple-500" />
            Tendência de Custo por Clique (CPC)
          </div>
          <div className="leading-none text-muted-foreground mt-1">
            Monitore como o custo médio pago por cada clique nas suas campanhas varia ao longo dos meses.
          </div>
        </CardFooter>
      </Card>

      {/* Gráfico 2: Tráfego (Impressões x Cliques) */}
      <Card className="flex flex-col">
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-muted-foreground" />
            <CardTitle>Crescimento de Tráfego (Impressões vs Cliques)</CardTitle>
          </div>
          <CardDescription>Volume de atração de usuários ({dateRangeStr})</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 pb-4">
          <ChartContainer config={trafficConfig} className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 10, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis 
                  dataKey="formattedMonth" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fontSize: 12 }}
                />
                <YAxis 
                  yAxisId="left" 
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => formatNumber(val)}
                  width={50}
                />
                <YAxis 
                  yAxisId="right" 
                  orientation="right" 
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => formatNumber(val)}
                  width={50}
                />
                <ChartTooltip 
                  cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="rounded-lg border border-border/50 bg-background px-3 py-2 text-sm shadow-xl min-w-40">
                          <div className="font-semibold mb-2">{label}</div>
                          <div className="grid gap-2">
                            {payload.map((entry, index) => (
                              <div key={index} className="flex justify-between items-center gap-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                                  <span className="text-muted-foreground">{entry.name}</span>
                                </div>
                                <span className="font-bold font-mono tabular-nums">{formatNumber(entry.value as number)}</span>
                              </div>
                            ))}
                            <div className="border-t pt-2 mt-1 flex justify-between items-center gap-4">
                                <span className="text-muted-foreground font-medium">CTR</span>
                                <span className="font-bold font-mono text-emerald-600 tabular-nums">
                                  {formatPercent(payload[0].payload.ctr)}
                                </span>
                            </div>
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <ChartLegend verticalAlign="top" height={36} content={<ChartLegendContent />} />
                <Bar yAxisId="left" dataKey="clicks" name="Cliques" fill="var(--color-clicks)" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar yAxisId="right" dataKey="impressions" name="Impressões" fill="var(--color-impressions)" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
