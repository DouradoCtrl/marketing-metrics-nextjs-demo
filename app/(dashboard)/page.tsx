"use client";

import { Header } from "@/components/header";
import { useSession } from "next-auth/react";
import { useEffect, useState, useRef } from "react";
import { format, differenceInDays, parse } from "date-fns";
import { ptBR } from "date-fns/locale";
import { QuickFilters } from "@/components/quick-filters";
import { AdvancedFilters } from "@/components/advanced-filters";
import { DashboardResume, AdSpendResume, DashboardService } from "@/services/DashboardService";
import { getMonthlyMessageStats } from "@/services/MessageService";
import { getMonthlySalesStats } from "@/services/SaleService";
import { Button } from "@/components/ui/button";
import { 
  TrendingUp, Plus, Minus, Maximize2, Minimize2, RotateCcw, Users
} from "lucide-react";
import { FunnelView } from "@/components/funnel-view";
import { MonthlyTrendsView } from "@/components/monthly-trends-view";

export default function DashboardResumePage() {
  const { data: session } = useSession();
  const [resume, setResume] = useState<DashboardResume | null>(null);
  const [spendData, setSpendData] = useState<AdSpendResume | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingSpend, setLoadingSpend] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Canva-like Pan and Zoom states
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const viewportRef = useRef<HTMLDivElement>(null);

  // Active Tab state
  const [activeTab, setActiveTab] = useState<"funnel" | "charts">("funnel");

  // Monthly stats states
  const [monthlyData, setMonthlyData] = useState<{
    month: string;
    displayMonth: string;
    messages: number;
    sales: number;
    conversionRate: number;
  }[]>([]);
  const [loadingMonthly, setLoadingMonthly] = useState(true);

  const cpl = spendData && resume && resume.allConversations > 0
    ? spendData.totalSpend / resume.allConversations
    : null;

  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest("a") || target.closest("input")) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    if (!document.fullscreenElement) {
      viewport.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch((err) => {
          console.error(`Erro ao ativar tela cheia: ${err.message}`);
        });
    } else {
      document.exitFullscreen();
    }
  };

  const resetCanvas = () => {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  };

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomFactor = 0.05;
      setZoom((prevZoom) => {
        return e.deltaY < 0 
          ? Math.min(prevZoom + zoomFactor, 1.8) 
          : Math.max(prevZoom - zoomFactor, 0.6);
      });
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    viewport.addEventListener("wheel", handleWheel, { passive: false });
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    
    return () => {
      viewport.removeEventListener("wheel", handleWheel);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const getDefaultStartDate = () => {
    return new Date("2025-01-01T00:00:00");
  };

  const getDefaultEndDate = () => new Date();

  const [startDate, setStartDate] = useState<Date | null>(getDefaultStartDate());
  const [endDate, setEndDate] = useState<Date | null>(getDefaultEndDate());

  const loadData = async () => {
    const accessToken = session?.accessToken;
    if (!accessToken) {
      if (session === null) {
        setLoading(false);
        setLoadingSpend(false);
        setLoadingMonthly(false);
      }
      return;
    }

    setLoading(true);
    setLoadingSpend(true);
    setLoadingMonthly(true);
    setFetchError(null);
    try {
      const formattedStartDate = startDate ? format(startDate, "yyyy-MM-dd") : undefined;
      const formattedEndDate = endDate ? format(endDate, "yyyy-MM-dd") : undefined;

      const formattedStartStr = format(startDate || getDefaultStartDate(), "yyyy-MM-dd");
      const formattedEndStr = format(endDate || getDefaultEndDate(), "yyyy-MM-dd");

      const [resumeRes, spendRes, messageStatsRes, salesStatsRes] = await Promise.allSettled([
        DashboardService.getDashboardResume(accessToken, formattedStartDate, formattedEndDate),
        DashboardService.getAdSpend(accessToken, formattedStartDate, formattedEndDate),
        getMonthlyMessageStats(formattedStartStr, formattedEndStr, accessToken),
        getMonthlySalesStats(formattedStartStr, formattedEndStr, accessToken)
      ]);

      if (resumeRes.status === "fulfilled" && resumeRes.value && resumeRes.value.status === "success" && resumeRes.value.data) {
        setResume(resumeRes.value.data);
      } else {
        const errorMsg = resumeRes.status === "fulfilled" ? resumeRes.value?.message : (resumeRes.reason?.message || "Erro ao carregar resumo.");
        setFetchError(prev => prev ? `${prev} | ${errorMsg}` : errorMsg);
      }

      if (spendRes.status === "fulfilled" && spendRes.value && spendRes.value.status === "success" && spendRes.value.data) {
        setSpendData(spendRes.value.data);
      } else {
        const errorMsg = spendRes.status === "fulfilled" ? spendRes.value?.message : (spendRes.reason?.message || "Erro ao carregar gastos.");
        setFetchError(prev => prev ? `${prev} | ${errorMsg}` : errorMsg);
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let msgStats: any[] = [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let slsStats: any[] = [];

      if (messageStatsRes.status === "fulfilled" && messageStatsRes.value) {
        msgStats = messageStatsRes.value.stats || [];
      }
      if (salesStatsRes.status === "fulfilled" && salesStatsRes.value) {
        slsStats = salesStatsRes.value.stats || [];
      }

      const monthsMap: Record<string, { messages: number; sales: number }> = {};
      
      msgStats.forEach((item) => {
        monthsMap[item.month] = { messages: Number(item.quantity || 0), sales: 0 };
      });

      slsStats.forEach((item) => {
        if (monthsMap[item.month]) {
          monthsMap[item.month].sales = Number(item.quantity || 0);
        } else {
          monthsMap[item.month] = { messages: 0, sales: Number(item.quantity || 0) };
        }
      });

      const merged = Object.entries(monthsMap).map(([month, data]) => {
        let parsedDate;
        try {
          parsedDate = parse(month, "yyyy-MM", new Date());
        } catch {
          parsedDate = new Date();
        }
        const displayMonth = format(parsedDate, "MMM/yy", { locale: ptBR });
        const conversionRate = data.messages > 0 ? (data.sales / data.messages) * 100 : 0;
        
        return {
          month,
          displayMonth,
          messages: data.messages,
          sales: data.sales,
          conversionRate,
        };
      });

      merged.sort((a, b) => a.month.localeCompare(b.month));
      setMonthlyData(merged);
    } catch (error: unknown) {
      console.error("Erro ao carregar dados do dashboard:", error);
      setFetchError((error as Error)?.message || "Erro inesperado na requisição.");
    } finally {
      setLoading(false);
      setLoadingSpend(false);
      setLoadingMonthly(false);
    }
  };

  useEffect(() => {
    if (session) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, startDate, endDate]);

  const handleDateChange = (start: Date | null, end: Date | null) => {
    let resolvedStart = start || getDefaultStartDate();
    const resolvedEnd = end || getDefaultEndDate();
    if (differenceInDays(resolvedEnd, resolvedStart) > 1095) {
      const adjustedStart = new Date(resolvedEnd);
      adjustedStart.setFullYear(adjustedStart.getFullYear() - 3);
      resolvedStart = adjustedStart;
    }
    setStartDate(resolvedStart);
    setEndDate(resolvedEnd);
  };

  return (
    <div className="flex flex-1 flex-col min-w-0 bg-background">
      
      {/* Gradients used in SVG indicators */}
      <svg className="absolute w-0 h-0" width="0" height="0">
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#4f46e5" />
          </linearGradient>
          <linearGradient id="circleProgressGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
      </svg>

      <Header>
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-1 max-w-full no-scrollbar">
          <div className="ml-2 text-xs font-medium text-muted-foreground flex items-center bg-muted/50 px-3 py-1.5 rounded-md border whitespace-nowrap shrink-0">
            {startDate && endDate ? `${format(startDate, "dd/MM/yyyy")} a ${format(endDate, "dd/MM/yyyy")}` : "Todo o Período"}
          </div>
          <QuickFilters onDateChange={handleDateChange} />
          <AdvancedFilters 
            initialStartDate={startDate || undefined} 
            initialEndDate={endDate || undefined} 
            onApply={handleDateChange} 
          />
        </div>
      </Header>

      <div className="flex flex-1 flex-col p-0 min-w-0 w-full h-full">
        
        {fetchError && (
          <div className="mx-4 my-2 max-w-4xl bg-destructive/10 border border-destructive/20 rounded-xl p-4 text-sm text-destructive flex items-start gap-3">
            <span className="font-semibold">Erro:</span>
            <p className="flex-1">{fetchError}</p>
          </div>
        )}

        {/* CANVAS VIEWPORT CONTAINER */}
        <div 
          ref={viewportRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className={`relative flex-1 w-full h-full min-h-[600px] border-t overflow-hidden bg-background select-none transition-colors duration-200 cursor-grab ${isDragging ? "cursor-grabbing" : ""}`}
        >
          {/* Grid background to look like Canva / Infinite board */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808007_1px,transparent_1px),linear-gradient(to_bottom,#80808007_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

          {/* Floating Canvas top-center tab controls */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-background/80 backdrop-blur-md border p-1.5 rounded-full shadow-sm z-30 select-none">
            <Button
              variant={activeTab === "funnel" ? "secondary" : "ghost"}
              size="sm"
              className={`rounded-full px-4 h-8 text-xs font-semibold transition-all ${
                activeTab === "funnel" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => {
                setActiveTab("funnel");
                resetCanvas();
              }}
            >
              <Users className="w-3.5 h-3.5 mr-1.5" /> Funil de Vendas
            </Button>
            <Button
              variant={activeTab === "charts" ? "secondary" : "ghost"}
              size="sm"
              className={`rounded-full px-4 h-8 text-xs font-semibold transition-all ${
                activeTab === "charts" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => {
                setActiveTab("charts");
                resetCanvas();
              }}
            >
              <TrendingUp className="w-3.5 h-3.5 mr-1.5" /> Gráficos & Tendências
            </Button>
          </div>

          {/* Canva board contents */}
          <div 
            className="absolute inset-0 flex flex-col items-center justify-start gap-8 p-8 pt-24 transform-gpu"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "top center",
              transition: isDragging ? "none" : "transform 0.15s cubic-bezier(0.2, 0.8, 0.2, 1)"
            }}
          >
            {activeTab === "charts" ? (
              <MonthlyTrendsView 
                monthlyData={monthlyData} 
                loadingMonthly={loadingMonthly} 
              />
            ) : (
              <FunnelView 
                resume={resume} 
                spendData={spendData} 
                loading={loading} 
                loadingSpend={loadingSpend} 
                cpl={cpl} 
              />
            )}
          </div>

          {/* Floating Canva controls in the bottom-right corner */}
          <div className="absolute bottom-4 right-4 flex items-center gap-1.5 bg-background/80 backdrop-blur-md border px-2.5 py-1.5 rounded-full shadow-sm z-30">
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-7 h-7 rounded-full text-muted-foreground hover:text-foreground"
              onClick={() => setZoom(prev => Math.min(prev + 0.1, 1.8))}
              title="Aumentar Zoom"
            >
              <Plus className="w-4 h-4" />
            </Button>
            <span className="text-[10px] font-bold text-muted-foreground min-w-[32px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-7 h-7 rounded-full text-muted-foreground hover:text-foreground"
              onClick={() => setZoom(prev => Math.max(prev - 0.1, 0.6))}
              title="Diminuir Zoom"
            >
              <Minus className="w-4 h-4" />
            </Button>
            <div className="w-px h-4 bg-muted mx-1" />
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-7 h-7 rounded-full text-muted-foreground hover:text-foreground"
              onClick={resetCanvas}
              title="Centralizar Visualização"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </Button>
            <div className="w-px h-4 bg-muted mx-1" />
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-7 h-7 rounded-full text-muted-foreground hover:text-foreground"
              onClick={toggleFullscreen}
              title={isFullscreen ? "Sair da Tela Cheia" : "Tela Cheia"}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </Button>
          </div>

        </div>

      </div>
    </div>
  );
}
