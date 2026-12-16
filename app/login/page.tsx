import { LoginForm } from "@/components/login-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { DraggableAnalyticsShowcase } from "@/components/draggable-analytics-showcase";
import { ShieldCheck } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="relative min-h-screen w-full flex items-stretch justify-center overflow-hidden bg-slate-50 dark:bg-[#09090b] transition-colors duration-500">
      
      {/* Botão de Alterar Tema (Top-Right) */}
      <div className="absolute top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      {/* Padrão Dot Matrix para Light Mode */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.4] dark:opacity-0 mix-blend-multiply transition-opacity duration-500"
        style={{ 
          backgroundImage: 'radial-gradient(#94a3b8 1.2px, transparent 1.2px)', 
          backgroundSize: '24px 24px' 
        }} 
      />
      
      {/* Padrão Dot Matrix para Dark Mode */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-0 dark:opacity-[0.25] transition-opacity duration-500"
        style={{ 
          backgroundImage: 'radial-gradient(#52525b 1.2px, transparent 1.2px)', 
          backgroundSize: '24px 24px' 
        }} 
      />

      {/* Mesh Glows - Gradientes abstratos imersivos de fundo */}
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-blue-500/10 dark:hidden blur-[120px] pointer-events-none transition-all duration-500" />
      <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full bg-blue-600/10 dark:hidden blur-[120px] pointer-events-none transition-all duration-500" />
      <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-blue-500/5 dark:hidden blur-[100px] pointer-events-none transition-all duration-500" />

      {/* Layout Split-Screen Grid */}
      <div className="relative w-full grid lg:grid-cols-12 min-h-screen z-10">
        
        {/* Lado Esquerdo - Formulário de Login */}
        <div className="col-span-12 lg:col-span-5 flex flex-col justify-between p-6 md:p-12 lg:p-16 min-h-screen bg-transparent">
          
          {/* Logo da Marca (Superior) */}
          <div className="flex items-center gap-3 transition-transform duration-300 hover:scale-[1.01]">
            <div className="shrink-0 rounded-lg bg-blue-800 p-1 shadow-lg shadow-blue-800/20">
              <img src="/logo.svg" alt="Logo" className="size-6 block" />
            </div>
            <div>
              <span className="font-bold text-lg text-slate-900 dark:text-white transition-colors duration-300 block leading-none mb-0.5">
                Nexa
              </span>
              <span className="block text-xs text-muted-foreground transition-colors duration-300 leading-none">
                Marketing Metrics
              </span>
            </div>
          </div>

          {/* Área Central do Card de Login */}
          <div className="w-full max-w-md mx-auto my-auto py-12">
            <LoginForm />
          </div>

          {/* Rodapé do Painel de Login */}
          <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-slate-200/50 dark:border-zinc-800/50 pt-6 transition-colors duration-500">
            <div className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="size-4 text-emerald-500" />
              <span>Acesso seguro SSL</span>
            </div>
            <span>© {new Date().getFullYear()} Marketing Metrics</span>
          </div>
        </div>

        {/* Lado Direito - Painel de Analytics Conceitual */}
        <div id="analytics-panel" className="hidden lg:flex lg:col-span-7 relative flex-col items-center justify-center p-12 overflow-hidden border-l border-slate-200/50 dark:border-zinc-800/50 bg-slate-100/20 dark:bg-zinc-900/10 backdrop-blur-xs transition-colors duration-500">
          
          {/* Gradiente adicional */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-700/5 via-transparent to-blue-500/5 dark:hidden pointer-events-none" />
          
          {/* Fundo de Grade Geométrica Decorativa */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] opacity-[0.35] dark:opacity-20 pointer-events-none transition-opacity duration-500">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="panel-grid" width="80" height="80" patternUnits="userSpaceOnUse">
                  <path d="M 80 0 L 0 0 0 80" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-slate-400 dark:text-zinc-700" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#panel-grid)" />
            </svg>
          </div>

          {/* Cards & Painéis de Analytics Simulados */}
          <DraggableAnalyticsShowcase />

        </div>

      </div>

      {/* Adicionar a animação Keyframe customizada inline para efeitos visuais */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: 0 0; }
          100% { background-position: 1rem 0; }
        }
      `}</style>
    </div>
  );
}
