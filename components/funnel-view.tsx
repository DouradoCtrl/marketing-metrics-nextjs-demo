"use client";

import {
  Eye,
  MessageSquare,
  CheckCircle,
  TrendingUp,
  ChevronsRight,
  Users,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import type {
  DashboardResume,
  AdSpendResume,
} from "@/services/DashboardService";

// Platform brand SVGs
const MetaLogo = () => (
  <img
    src="/logos/metalogo.svg"
    alt="Meta Logo"
    className="w-5 h-5 md:w-6 md:h-6 shrink-0"
  />
);

const GoogleLogo = () => (
  <img
    src="/logos/google-ads.svg"
    alt="Google Ads Logo"
    className="w-5 h-5 md:w-6 md:h-6 shrink-0"
  />
);

const formatNumber = (num?: string | number) => {
  if (num === undefined || num === null) return "0";
  return new Intl.NumberFormat("pt-BR").format(Number(num));
};

const formatCurrency = (num?: number) => {
  if (num === undefined || num === null) return "R$ 0,00";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(num);
};

// Modern Thin Vertical Connector with pulsing data point
const PlatformConnector = ({
  glowColor = "bg-blue-400",
  pointColor = "bg-blue-500",
}) => (
  <div className="h-8 w-px bg-gradient-to-b from-white/10 to-white/20 relative my-1">
    <div
      className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${glowColor} animate-ping`}
    />
    <div
      className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full ${pointColor}`}
    />
  </div>
);

// High-tech SVG Y-connector merging two platforms to the central global message card
const MergeConnector = () => (
  <svg
    viewBox="0 0 240 48"
    className="w-full max-w-[280px] h-12 text-slate-800 dark:text-slate-800/60 my-1"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
  >
    {/* Left branch from Meta to center */}
    <path
      d="M 45 0 C 45 24, 120 24, 120 24"
      className="stroke-slate-700/50 dark:stroke-slate-700/30"
    />
    {/* Right branch from Google to center */}
    <path
      d="M 195 0 C 195 24, 120 24, 120 24"
      className="stroke-slate-700/50 dark:stroke-slate-700/30"
    />
    {/* Stem down to central card */}
    <path
      d="M 120 24 L 120 48"
      className="stroke-slate-600/50 dark:stroke-slate-600/30"
    />

    {/* Animated glowing dot flowing from Meta (Left) to center-bottom */}
    <circle
      r="2.5"
      fill="#a855f7"
      className="filter drop-shadow-[0_0_2px_#a855f7]"
    >
      <animateMotion
        dur="2.4s"
        repeatCount="indefinite"
        path="M 45 0 C 45 24, 120 24, 120 24 L 120 48"
      />
    </circle>
    {/* Animated glowing dot flowing from Google (Right) to center-bottom */}
    <circle
      r="2.5"
      fill="#3b82f6"
      className="filter drop-shadow-[0_0_2px_#3b82f6]"
    >
      <animateMotion
        dur="2.4s"
        repeatCount="indefinite"
        path="M 195 0 C 195 24, 120 24, 120 24 L 120 48"
      />
    </circle>
  </svg>
);

interface FunnelViewProps {
  resume: DashboardResume | null;
  spendData: AdSpendResume | null;
  loading: boolean;
  loadingSpend: boolean;
  cpl: number | null;
}

export function FunnelView({
  resume,
  spendData,
  loading,
  loadingSpend,
  cpl,
}: FunnelViewProps) {
  return (
    <div className="flex flex-col items-center gap-8 shrink-0">
      {/* PAGE HEADER (INSIDE CANVAS) */}
      <div className="text-center max-w-2xl select-none mb-2">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-foreground/75 bg-clip-text">
          Funil de Vendas
        </h1>
        <p className="text-sm text-muted-foreground mt-2">
          Desempenho consolidado de tráfego, engajamento e conversão de vendas
          das suas campanhas.
        </p>
      </div>

      {/* MAIN FUNNEL & INDICATORS LAYOUT */}
      <div className="flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-20 w-full max-w-5xl select-none">
        {/* LADO ESQUERDO: O FLUXO DO FUNIL DE CARD SHADCN UI */}
        <div className="flex flex-col items-center w-full md:w-auto">
          {/* Nível 1: Plataformas lado a lado */}
          <div className="flex flex-col md:flex-row gap-8 md:gap-14 items-center justify-center w-full mb-1">
            {/* Coluna Meta Ads */}
            <div className="flex flex-col items-center w-full max-w-[250px]">
              <div className="flex items-center gap-2 mb-3">
                <MetaLogo />
                <span className="text-lg font-bold text-foreground/90 tracking-tight">
                  Meta Ads
                </span>
              </div>

              {/* Nível 1.1: Impressões - Shadcn Card */}
              <Card className="w-[230px] p-0 transition-all duration-300 hover:border-purple-500/40 hover:shadow-[0_0_20px_-5px_rgba(168,85,247,0.15)]">
                <CardHeader className="p-4 pb-3 flex flex-col gap-1 items-center text-center">
                  <CardDescription className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <Eye className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <span>Total de Impressões</span>
                  </CardDescription>
                  <CardTitle className="text-2xl font-black tracking-tight text-foreground mt-1">
                    {loading ? (
                      <Skeleton className="w-24 h-7" />
                    ) : (
                      formatNumber(resume?.metaImpressions)
                    )}
                  </CardTitle>
                </CardHeader>
              </Card>

              <PlatformConnector
                glowColor="bg-purple-400/30"
                pointColor="bg-purple-500"
              />

              {/* Nível 1.2: Conversas - Shadcn Card */}
              <Card className="w-[180px] p-0 transition-all duration-300 hover:border-purple-500/40 hover:shadow-[0_0_15px_-5px_rgba(168,85,247,0.15)]">
                <CardHeader className="p-3.5 pb-3 flex flex-col gap-1 items-center text-center">
                  <CardDescription className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <MessageSquare className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <span>Conversas</span>
                  </CardDescription>
                  <CardTitle className="text-xl font-bold tracking-tight text-foreground mt-1">
                    {loading ? (
                      <Skeleton className="w-16 h-6" />
                    ) : (
                      formatNumber(resume?.metaConversations)
                    )}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>

            {/* Coluna Google Ads */}
            <div className="flex flex-col items-center w-full max-w-[250px]">
              <div className="flex items-center gap-2 mb-3">
                <GoogleLogo />
                <span className="text-lg font-bold text-foreground/90 tracking-tight">
                  Google Ads
                </span>
              </div>

              {/* Nível 1.1: Impressões - Shadcn Card */}
              <Card className="w-[230px] p-0 transition-all duration-300 hover:border-blue-500/40 hover:shadow-[0_0_20px_-5px_rgba(59,130,246,0.15)]">
                <CardHeader className="p-4 pb-3 flex flex-col gap-1 items-center text-center">
                  <CardDescription className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <Eye className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>Total de Impressões</span>
                  </CardDescription>
                  <CardTitle className="text-2xl font-black tracking-tight text-foreground mt-1">
                    {loading ? (
                      <Skeleton className="w-24 h-7" />
                    ) : (
                      formatNumber(resume?.googleImpressions)
                    )}
                  </CardTitle>
                </CardHeader>
              </Card>

              <PlatformConnector
                glowColor="bg-blue-400/30"
                pointColor="bg-blue-500"
              />

              {/* Nível 1.2: Conversões - Shadcn Card */}
              <Card className="w-[180px] p-0 transition-all duration-300 hover:border-blue-500/40 hover:shadow-[0_0_15px_-5px_rgba(59,130,246,0.15)]">
                <CardHeader className="p-3.5 pb-3 flex flex-col gap-1 items-center text-center">
                  <CardDescription className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <TrendingUp className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>Cliques no Link</span>
                  </CardDescription>
                  <CardTitle className="text-xl font-bold tracking-tight text-foreground mt-1">
                    {loading ? (
                      <Skeleton className="w-16 h-6" />
                    ) : (
                      formatNumber(resume?.googleConversions)
                    )}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>
          </div>

          {/* Merge Connector SVG */}
          <MergeConnector />

          {/* Nível 2: Conversas Totais / Globais - Shadcn Card */}
          <Card className="w-[300px] p-0 transition-all duration-300 hover:border-indigo-500/40 hover:shadow-[0_0_25px_-5px_rgba(99,102,241,0.25)]">
            <CardHeader className="p-4 pb-3 flex flex-col gap-1 items-center text-center">
              <CardDescription className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground text-indigo-400">
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>Leads</span>
              </CardDescription>
              <CardTitle className="text-3xl font-black tracking-tight text-foreground mt-1">
                {loading ? (
                  <Skeleton className="w-28 h-8" />
                ) : (
                  formatNumber(resume?.allConversations)
                )}
              </CardTitle>
            </CardHeader>
          </Card>

          {/* Central Down Indicator */}
          <PlatformConnector
            glowColor="bg-indigo-400/30"
            pointColor="bg-indigo-500"
          />

          {/* Nível 3: Vendas Concluídas - Shadcn Card */}
          <Card className="w-[200px] p-0 transition-all duration-300 hover:border-emerald-500/40 hover:shadow-[0_0_25px_-5px_rgba(16,185,129,0.25)]">
            <CardHeader className="p-3.5 pb-3 flex flex-col gap-1 items-center text-center">
              <CardDescription className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground text-emerald-400">
                <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Concluídos</span>
              </CardDescription>
              <CardTitle className="text-2xl font-black tracking-tight text-foreground mt-1">
                {loading ? (
                  <Skeleton className="w-20 h-7" />
                ) : (
                  formatNumber(resume?.salesCompleted)
                )}
              </CardTitle>
            </CardHeader>
          </Card>

          {/* Dotted end line */}
          <div className="h-6 w-px bg-dashed bg-gradient-to-b from-emerald-500/40 to-transparent my-1" />
        </div>

        {/* LADO DIREITO: INDICADOR DE CONVERSÃO GRANDE */}
        <div className="flex flex-row items-center justify-center mt-6 lg:mt-0 shrink-0">
          {/* Indicador horizontal ">>" */}
          <div className="text-muted-foreground/30 mx-4 hidden lg:block animate-pulse">
            <ChevronsRight className="w-10 h-10" />
          </div>

          {/* Grande Círculo de Conversão - Shadcn Card */}
          <Card className="flex flex-col items-center rounded-3xl p-6 md:p-8 shadow-sm">
            <CardContent className="p-0 flex flex-col items-center">
              {/* Título da Taxa de Conversão acima do Círculo */}
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-5 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-blue-400" /> TAXA DE
                CONVERSÃO
              </span>

              <div className="relative w-44 h-44 md:w-48 md:h-48 flex items-center justify-center">
                {/* SVG do anel de progresso circular */}
                <svg
                  viewBox="0 0 192 192"
                  className="absolute inset-0 w-full h-full -rotate-90"
                >
                  {/* Círculo do canal (Background) */}
                  <circle
                    cx="96"
                    cy="96"
                    r="82"
                    className="fill-transparent stroke-slate-800 dark:stroke-slate-900"
                    strokeWidth="4"
                  />
                  {/* Círculo do progresso preenchido */}
                  <circle
                    cx="96"
                    cy="96"
                    r="82"
                    className="fill-transparent stroke-[url(#circleProgressGrad)]"
                    strokeWidth="5.5"
                    strokeDasharray="515"
                    strokeDashoffset={
                      loading
                        ? 515
                        : 515 - (515 * (resume?.conversionRate || 0)) / 100
                    }
                    strokeLinecap="round"
                    style={{
                      transition:
                        "stroke-dashoffset 1.8s cubic-bezier(0.4, 0, 0.2, 1)",
                      filter: "drop-shadow(0 0 6px rgba(6, 182, 212, 0.4))",
                    }}
                  />
                </svg>

                <div className="text-center z-10 flex flex-col items-center justify-center p-2">
                  {loading ? (
                    <Skeleton className="w-20 h-10 bg-white/5" />
                  ) : (
                    <div className="flex items-start justify-center">
                      <span className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-none">
                        {resume
                          ? resume.conversionRate.toFixed(1).replace(".", ",")
                          : "0,0"}
                      </span>
                      <span className="text-lg md:text-xl font-extrabold text-cyan-400 ml-0.5 leading-none">
                        %
                      </span>
                    </div>
                  )}
                  <span className="text-[9px] font-extrabold text-muted-foreground/80 uppercase tracking-widest mt-3">
                    CONVERSÕES
                  </span>
                </div>
              </div>

              {/* Descritivo rápido de eficiência */}
              <div className="mt-5 text-center text-xs text-muted-foreground max-w-[170px] leading-relaxed border-t border-white/5 pt-4">
                Métrica geral calculada pela proporção de
                <span className="font-semibold text-foreground">
                  {" "}
                  Vendas
                </span>{" "}
                por
                <span className="font-semibold text-foreground">
                  {" "}
                  Conversas
                </span>{" "}
                registrada.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* SPEND FUNNEL & COST METRICS LAYOUT */}
      <div className="w-full max-w-5xl border-t border-muted/50 pt-8 mt-4 flex flex-col items-center justify-center gap-6 select-none">
        <div className="text-center max-w-2xl select-none mb-2">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-foreground/75 bg-clip-text">
            Investimento e Custos em Anúncios
          </h2>
          <p className="text-xs text-muted-foreground mt-1.5">
            Consolidado do orçamento investido e a eficiência de custos com base
            nos leads gerados.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-20 w-full max-w-5xl">
          {/* LADO ESQUERDO: O FLUXO DO FUNIL DE INVESTIMENTO (SPEND) */}
          <div className="flex flex-col items-center w-full md:w-auto">
            {/* Nível 1: Plataformas lado a lado */}
            <div className="flex flex-col md:flex-row gap-8 md:gap-14 items-center justify-center w-full mb-1">
              {/* Meta Ads Spend */}
              <div className="flex flex-col items-center w-full max-w-[250px]">
                <div className="flex items-center gap-2 mb-3">
                  <MetaLogo />
                  <span className="text-lg font-bold text-foreground/90 tracking-tight">
                    Meta Ads
                  </span>
                </div>

                <Card className="w-[230px] p-0 transition-all duration-300 hover:border-purple-500/40 hover:shadow-[0_0_20px_-5px_rgba(168,85,247,0.15)]">
                  <CardHeader className="p-4 pb-3 flex flex-col gap-1 items-center text-center">
                    <CardDescription className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                      <Eye className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                      <span>Valor Investido</span>
                    </CardDescription>
                    <CardTitle className="text-2xl font-black tracking-tight text-foreground mt-1">
                      {loadingSpend ? (
                        <Skeleton className="w-24 h-7" />
                      ) : (
                        formatCurrency(spendData?.metaAdsSpend)
                      )}
                    </CardTitle>
                  </CardHeader>
                </Card>
              </div>

              {/* Google Ads Spend */}
              <div className="flex flex-col items-center w-full max-w-[250px]">
                <div className="flex items-center gap-2 mb-3">
                  <GoogleLogo />
                  <span className="text-lg font-bold text-foreground/90 tracking-tight">
                    Google Ads
                  </span>
                </div>

                <Card className="w-[230px] p-0 transition-all duration-300 hover:border-blue-500/40 hover:shadow-[0_0_20px_-5px_rgba(59,130,246,0.15)]">
                  <CardHeader className="p-4 pb-3 flex flex-col gap-1 items-center text-center">
                    <CardDescription className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                      <Eye className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span>Valor Investido</span>
                    </CardDescription>
                    <CardTitle className="text-2xl font-black tracking-tight text-foreground mt-1">
                      {loadingSpend ? (
                        <Skeleton className="w-24 h-7" />
                      ) : (
                        formatCurrency(spendData?.googleAdsSpend)
                      )}
                    </CardTitle>
                  </CardHeader>
                </Card>
              </div>
            </div>

            {/* Merge Connector SVG */}
            <MergeConnector />

            {/* Nível 2: Investimento Total */}
            <Card className="w-[300px] p-0 transition-all duration-300 hover:border-emerald-500/40 hover:shadow-[0_0_25px_-5px_rgba(16,185,129,0.25)]">
              <CardHeader className="p-4 pb-3 flex flex-col gap-1 items-center text-center">
                <CardDescription className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground text-emerald-400">
                  <Users className="w-3.5 h-3.5 shrink-0" />
                  <span>Investimento Consolidado</span>
                </CardDescription>
                <CardTitle className="text-3xl font-black tracking-tight text-foreground mt-1">
                  {loadingSpend ? (
                    <Skeleton className="w-28 h-8" />
                  ) : (
                    formatCurrency(spendData?.totalSpend)
                  )}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          {/* LADO DIREITO: INDICADOR DE EFICIÊNCIA DE CUSTO (CPL) */}
          <div className="flex flex-row items-center justify-center mt-6 lg:mt-0 shrink-0">
            {/* Indicador horizontal ">>" */}
            <div className="text-muted-foreground/30 mx-4 hidden lg:block animate-pulse">
              <ChevronsRight className="w-10 h-10" />
            </div>

            {/* Card do Custo por Lead (CPL) */}
            <Card className="flex flex-col items-center rounded-3xl p-6 md:p-8 shadow-sm">
              <CardContent className="p-0 flex flex-col items-center">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-5 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> CUSTO
                  POR LEAD (CPL)
                </span>

                <div className="relative w-44 h-44 md:w-48 md:h-48 flex items-center justify-center bg-muted/20 rounded-full border border-dashed border-muted-foreground/20">
                  <div className="text-center z-10 flex flex-col items-center justify-center p-2">
                    {loading || loadingSpend ? (
                      <Skeleton className="w-20 h-10 bg-white/5" />
                    ) : (
                      <div className="flex items-center justify-center">
                        <span className="text-2xl md:text-3xl font-black text-foreground tracking-tight leading-none">
                          {cpl !== null ? formatCurrency(cpl) : "R$ 0,00"}
                        </span>
                      </div>
                    )}
                    <span className="text-[9px] font-extrabold text-muted-foreground/80 uppercase tracking-widest mt-3">
                      POR LEAD
                    </span>
                  </div>
                </div>

                {/* Descritivo rápido de eficiência */}
                <div className="mt-5 text-center text-xs text-muted-foreground max-w-[170px] leading-relaxed border-t border-white/5 pt-4">
                  Métrica calculada dividindo o
                  <span className="font-semibold text-foreground">
                    {" "}
                    Investimento Total
                  </span>{" "}
                  pelo número consolidado de
                  <span className="font-semibold text-foreground"> Leads</span>.
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
