"use client";

import React, { useState, useRef, useEffect } from "react";
import { TrendingUp, Target, Sparkles, RefreshCw } from "lucide-react";

export function DraggableAnalyticsShowcase() {
  const [positions, setPositions] = useState({
    google: { x: 0, y: 0 },
    meta: { x: 0, y: 0 },
    goals: { x: 0, y: 0 },
  });

  const [activeCard, setActiveCard] = useState<"google" | "meta" | "goals" | null>(null);

  const dragStart = useRef({ x: 0, y: 0 });
  const cardStart = useRef({ x: 0, y: 0 });

  // Refs do DOM para medição dos limites físicos
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = {
    google: useRef<HTMLDivElement>(null),
    meta: useRef<HTMLDivElement>(null),
    goals: useRef<HTMLDivElement>(null),
  };

  // Cache de limites físicos calculados no arrasto
  const boundaries = useRef<{
    [key in "google" | "meta" | "goals"]?: {
      minX: number;
      maxX: number;
      minY: number;
      maxY: number;
    }
  }>({});

  const handleStart = (e: React.MouseEvent | React.TouchEvent, card: "google" | "meta" | "goals") => {
    setActiveCard(card);
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    
    dragStart.current = { x: clientX, y: clientY };
    cardStart.current = { x: positions[card].x, y: positions[card].y };

    // Calcular e armazenar em cache os limites físicos para este card
    const cardElement = cardRefs[card].current;
    const container = cardElement?.closest("#analytics-panel") || containerRef.current;
    if (container && cardElement) {
      const containerRect = container.getBoundingClientRect();
      const cardRect = cardElement.getBoundingClientRect();

      // Obter posição original do card sem a translação atual
      const originalLeft = cardRect.left - positions[card].x;
      const originalTop = cardRect.top - positions[card].y;

      boundaries.current[card] = {
        minX: containerRect.left - originalLeft,
        maxX: containerRect.right - originalLeft - cardRect.width,
        minY: containerRect.top - originalTop,
        maxY: containerRect.bottom - originalTop - cardRect.height,
      };
    }
  };

  const handleMove = (e: MouseEvent | TouchEvent) => {
    const card = activeCard;
    if (!card) return;

    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    const deltaX = clientX - dragStart.current.x;
    const deltaY = clientY - dragStart.current.y;

    const newX = cardStart.current.x + deltaX;
    const newY = cardStart.current.y + deltaY;

    // Obter limites clampados do cache
    const bounds = boundaries.current[card];
    let clampedX = newX;
    let clampedY = newY;

    if (bounds) {
      clampedX = Math.max(bounds.minX, Math.min(bounds.maxX, newX));
      clampedY = Math.max(bounds.minY, Math.min(bounds.maxY, newY));
    }

    setPositions((prev) => ({
      ...prev,
      [card]: {
        x: clampedX,
        y: clampedY,
      },
    }));
  };

  const handleEnd = () => {
    setActiveCard(null);
  };

  useEffect(() => {
    if (activeCard) {
      window.addEventListener("mousemove", handleMove);
      window.addEventListener("mouseup", handleEnd);
      window.addEventListener("touchmove", handleMove, { passive: false });
      window.addEventListener("touchend", handleEnd);
    }
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleEnd);
      window.removeEventListener("touchmove", handleMove);
      window.removeEventListener("touchend", handleEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCard]);

  const resetPositions = () => {
    setPositions({
      google: { x: 0, y: 0 },
      meta: { x: 0, y: 0 },
      goals: { x: 0, y: 0 },
    });
  };

  const hasDragged = 
    positions.google.x !== 0 || positions.google.y !== 0 ||
    positions.meta.x !== 0 || positions.meta.y !== 0 ||
    positions.goals.x !== 0 || positions.goals.y !== 0;

  return (
    <div className="relative w-full max-w-xl flex flex-col gap-6 z-10 select-none">
      
      {/* Cabeçalho de Introdução Lateral */}
      <div className="space-y-3 mb-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-blue-500/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400 border border-blue-500/20 dark:border-blue-400/20 transition-all duration-300">
            <Sparkles className="size-3.5 animate-pulse" />
            <span>Métricas de Performance Multi-Canal</span>
          </div>
          
          {hasDragged && (
            <button 
              onClick={resetPositions}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-200 hover:bg-slate-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-200 border border-slate-300/40 dark:border-zinc-700/40 cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <RefreshCw className="size-3 animate-[spin_4s_linear_infinite]" />
              <span>Restaurar Layout</span>
            </button>
          )}
        </div>
        
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white sm:text-4xl leading-tight transition-colors duration-300">
          Tome decisões baseadas em <span className="bg-gradient-to-r from-blue-800 via-blue-600 to-blue-500 dark:from-blue-400 dark:via-blue-500 dark:to-sky-400 bg-clip-text text-transparent">dados reais</span>
        </h2>
        <p className="text-muted-foreground text-sm max-w-md transition-colors duration-300">
          Centralize campanhas de Google Ads e Meta Ads em uma única plataforma analítica.
        </p>
      </div>

      {/* Grid dos widgets flutuantes / Dashboard Analytics Mock (Ref container) */}
      <div 
        ref={containerRef}
        className="grid grid-cols-2 gap-4 relative min-h-[260px]"
      >
        
        {/* Widget 1: Google Ads metrics */}
        <div 
          ref={cardRefs.google}
          onMouseDown={(e) => handleStart(e, "google")}
          onTouchStart={(e) => handleStart(e, "google")}
          style={{
            transform: `translate(${positions.google.x}px, ${positions.google.y}px)`,
            transition: activeCard === "google" ? "none" : "transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)",
            touchAction: "none"
          }}
          className={`relative select-none ${
            activeCard === "google" 
              ? "z-30 scale-[1.03]" 
              : "z-10"
          }`}
        >
          <div 
            style={{ animation: activeCard === "google" ? "none" : undefined }}
            className={`animate-float-1 p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg group transition-all duration-300 ${
              activeCard === "google" 
                ? "shadow-2xl border-blue-500/40 dark:border-blue-500/40 cursor-grabbing" 
                : "cursor-grab hover:shadow-xl hover:bg-white/80 dark:hover:bg-zinc-900/80"
            }`}
          >
            <div className="flex items-center justify-between mb-4 pointer-events-none">
              <div className="flex items-center gap-2">
                <div className="size-2.5 rounded-full bg-blue-500 shadow-md shadow-blue-500/40" />
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground transition-colors duration-300">Google Ads</span>
              </div>
              <span className="text-[11px] font-bold text-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/20 px-2 py-0.5 rounded-full transition-colors duration-300">
                +12.4%
              </span>
            </div>
            <div className="space-y-0.5 pointer-events-none">
              <span className="text-xs text-muted-foreground font-medium transition-colors duration-300 block">Custo por Conversão</span>
              <div className="text-2xl font-black text-slate-800 dark:text-white transition-colors duration-300">R$ 14,80</div>
            </div>
            
            {/* Barras de Gráfico Simulado */}
            <div className="mt-4 flex items-end gap-1.5 h-10 pointer-events-none">
              <div className="w-full bg-blue-200 dark:bg-blue-900/30 h-1/3 rounded-xs transition-all duration-300 group-hover:h-[40%]" />
              <div className="w-full bg-blue-300 dark:bg-blue-900/40 h-2/3 rounded-xs transition-all duration-300 group-hover:h-[75%]" />
              <div className="w-full bg-blue-400 dark:bg-blue-900/60 h-1/2 rounded-xs transition-all duration-300 group-hover:h-[60%]" />
              <div className="w-full bg-blue-500 dark:bg-blue-500/80 h-4/5 rounded-xs transition-all duration-300 group-hover:h-[90%]" />
              <div className="w-full bg-blue-600 dark:bg-blue-500 h-full rounded-xs transition-all duration-300" />
            </div>
          </div>
        </div>

        {/* Widget 2: Meta Ads metrics */}
        <div 
          // eslint-disable-next-line react-hooks/refs
          ref={cardRefs.meta}
          onMouseDown={(e) => handleStart(e, "meta")}
          onTouchStart={(e) => handleStart(e, "meta")}
          style={{
            transform: `translate(${positions.meta.x}px, ${positions.meta.y}px)`,
            transition: activeCard === "meta" ? "none" : "transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)",
            touchAction: "none"
          }}
          className={`relative select-none ${
            activeCard === "meta" 
              ? "z-30 scale-[1.03]" 
              : "z-10"
          }`}
        >
          <div 
            style={{ animation: activeCard === "meta" ? "none" : undefined }}
            className={`animate-float-2 p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg group transition-all duration-300 ${
              activeCard === "meta" 
                ? "shadow-2xl border-blue-500/40 dark:border-blue-500/40 cursor-grabbing" 
                : "cursor-grab hover:shadow-xl hover:bg-white/80 dark:hover:bg-zinc-900/80"
            }`}
          >
            <div className="flex items-center justify-between mb-4 pointer-events-none">
              <div className="flex items-center gap-2">
                <div className="size-2.5 rounded-full bg-sky-500 shadow-md shadow-sky-500/40" />
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground transition-colors duration-300">Meta Ads</span>
              </div>
              <span className="text-[11px] font-bold text-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/20 px-2 py-0.5 rounded-full transition-colors duration-300">
                +18.7%
              </span>
            </div>
            <div className="space-y-0.5 pointer-events-none">
              <span className="text-xs text-muted-foreground font-medium transition-colors duration-300 block">ROAS Geral</span>
              <div className="text-2xl font-black text-slate-800 dark:text-white transition-colors duration-300">4.85x</div>
            </div>
            
            {/* Linha de Gráfico Simulado */}
            <div className="mt-4 flex items-end justify-between h-10 w-full relative pointer-events-none">
              <svg className="w-full h-full text-sky-500 dark:text-sky-400" viewBox="0 0 100 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 35 C15 30, 30 10, 50 18 C70 25, 85 5, 100 2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" className="drop-shadow-[0_2px_8px_rgba(56,189,248,0.3)] transition-all duration-500" />
                <path d="M0 35 C15 30, 30 10, 50 18 C70 25, 85 5, 100 2 L 100 40 L 0 40 Z" fill="url(#gradient-meta)" className="opacity-10 dark:opacity-20 transition-opacity duration-300" />
                <defs>
                  <linearGradient id="gradient-meta" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="currentColor" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>

        {/* Widget 3: Conversões / Barra de Progresso do Funil (Largura completa) */}
        <div 
          // eslint-disable-next-line react-hooks/refs
          ref={cardRefs.goals}
          onMouseDown={(e) => handleStart(e, "goals")}
          onTouchStart={(e) => handleStart(e, "goals")}
          style={{
            transform: `translate(${positions.goals.x}px, ${positions.goals.y}px)`,
            transition: activeCard === "goals" ? "none" : "transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)",
            touchAction: "none"
          }}
          className={`col-span-2 relative select-none ${
            activeCard === "goals" 
              ? "z-30 scale-[1.02]" 
              : "z-10"
          }`}
        >
          <div 
            style={{ animation: activeCard === "goals" ? "none" : undefined }}
            className={`animate-float-3 p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg group transition-all duration-300 ${
              activeCard === "goals" 
                ? "shadow-2xl border-blue-500/40 dark:border-blue-500/40 cursor-grabbing" 
                : "cursor-grab hover:shadow-xl hover:bg-white/80 dark:hover:bg-zinc-900/80"
            }`}
          >
            <div className="flex items-center justify-between mb-2 pointer-events-none">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground transition-colors duration-300 flex items-center gap-1.5">
                <Target className="size-4 text-rose-500 animate-pulse" />
                Progresso de Metas
              </span>
              <div className="flex items-center gap-1 text-[11px] text-emerald-500 font-bold transition-colors duration-300">
                <TrendingUp className="size-3.5" />
                <span>Conversão Geral: 3.4%</span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 mt-2 pointer-events-none">
              <div className="w-full bg-slate-200 dark:bg-zinc-800 rounded-full h-3 overflow-hidden border border-slate-200/10 dark:border-zinc-700/10">
                <div className="bg-gradient-to-r from-blue-800 via-blue-600 to-sky-500 dark:from-blue-900 dark:via-blue-700 dark:to-sky-400 h-full rounded-full w-[78%] transition-all duration-500 relative">
                  <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0.15)_75%,transparent_75%,transparent)] bg-[length:1rem_1rem] animate-[shimmer_2s_linear_infinite]" />
                </div>
              </div>
              <span className="text-sm font-black text-slate-800 dark:text-white transition-colors duration-300">78%</span>
            </div>
          </div>
        </div>

      </div>

      {/* Animações CSS embutidas de Flutuação e Shimmer */}
      <style>{`
        @keyframes float-1 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-6px) rotate(0.4deg); }
        }
        @keyframes float-2 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(-0.5deg); }
        }
        @keyframes float-3 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-5px) rotate(0.3deg); }
        }
        .animate-float-1 {
          animation: float-1 4.5s ease-in-out infinite;
        }
        .animate-float-2 {
          animation: float-2 5.5s ease-in-out infinite;
        }
        .animate-float-3 {
          animation: float-3 5s ease-in-out infinite;
        }
        @keyframes shimmer {
          0% { background-position: 0 0; }
          100% { background-position: 1rem 0; }
        }
      `}</style>
    </div>
  );
}
