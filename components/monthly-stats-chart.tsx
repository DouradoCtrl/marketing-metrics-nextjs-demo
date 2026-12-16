"use client"

import { TrendingUp } from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import { format, parse } from "date-fns"
import { ptBR } from "date-fns/locale"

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
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { useMemo } from "react"

interface DataPoint {
  month: string; // format: YYYY-MM
  quantity: number;
}

interface MonthlyStatsChartProps {
  data: DataPoint[];
  title: string;
  description?: string;
  loading?: boolean;
  className?: string;
  color?: string; // hex color
  dataLabel?: string;
}

export function MonthlyStatsChart({
  data,
  title,
  description,
  loading = false,
  className,
  color = "#3b82f6",
  dataLabel = "Quantidade",
}: MonthlyStatsChartProps) {
  const chartConfig = {
    quantity: { label: dataLabel, color },
  } satisfies ChartConfig

  const formattedData = useMemo(() => {
    return data.map((item) => {
      let parsedDate;
      try {
        // Parse "YYYY-MM"
        parsedDate = parse(item.month, "yyyy-MM", new Date());
      } catch {
        parsedDate = new Date();
      }
      return {
        ...item,
        displayMonth: format(parsedDate, "MMM/yy", { locale: ptBR }),
      };
    });
  }, [data]);

  if (loading) {
    return (
      <Card className={cn("w-full", className)}>
        <CardHeader>
          <Skeleton className="h-6 w-1/4 mb-2" />
          <Skeleton className="h-4 w-1/3" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-[2/1] md:aspect-auto md:h-[350px]">
          <LineChart
            accessibilityLayer
            data={formattedData}
            margin={{ left: 12, right: 12, top: 20 }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="displayMonth"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              padding={{ left: 32, right: 32 }}
            />
            <YAxis hide domain={['auto', 'auto']} />
            <ChartTooltip
              cursor={{ stroke: '#ddd', strokeWidth: 1 }}
              content={<ChartTooltipContent hideLabel className="w-[180px]" />}
            />
            <Line
              dataKey="quantity"
              type="monotone"
              stroke="var(--color-quantity)"
              strokeWidth={3}
              dot={{ r: 4, strokeWidth: 2 }}
              activeDot={{ r: 6 }}
              connectNulls
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          {formattedData.length > 0 ? (
            <>Análise de {formattedData.length} meses <TrendingUp className="h-4 w-4" /></>
          ) : (
            "Nenhum dado encontrado"
          )}
        </div>
      </CardFooter>
    </Card>
  )
}
