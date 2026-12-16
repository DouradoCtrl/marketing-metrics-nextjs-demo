import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { ThemeToggle } from "@/components/theme-toggle";

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full bg-white dark:bg-zinc-950 grid grid-cols-1 lg:grid-cols-2 p-3 sm:p-4 lg:p-5 selection:bg-blue-900 selection:text-white transition-colors duration-300">
      {/* Painel Esquerdo — Editorial Brand Canvas */}
      <aside className="hidden lg:flex relative flex-col justify-between overflow-hidden rounded-[24px] bg-blue-800 p-8 xl:p-10 text-white">
        {/* Linhas verticais arquitetônicas sutis */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.04) 0px, rgba(255, 255, 255, 0.04) 1px, transparent 1px, transparent 52px)",
          }}
        />

        {/* Realces radiais contidos */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 75% 25%, rgba(59, 130, 246, 0.34), transparent 55%), radial-gradient(circle at 20% 80%, rgba(29, 78, 216, 0.45), transparent 55%)",
          }}
        />

        {/* Barra superior editorial */}
        <div className="relative z-10 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.2em] text-white/85">
          <span>Ambiente Demo</span>
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-white/40" />
            <span className="tracking-[0.24em] text-white">
              Nexa Marketing Metrics
            </span>
            <span className="h-px w-4 bg-white/40" />
          </div>
        </div>

        {/* Ilustração monoline minimalista */}
        <div className="relative z-10 flex flex-1 items-center justify-center py-6">
          <svg
            viewBox="0 0 240 240"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-36 h-36 xl:w-44 xl:h-44 drop-shadow-sm"
            aria-hidden="true"
          >
            {/* Círculos concêntricos sutis */}
            <circle cx="120" cy="120" r="106" stroke="white" strokeOpacity="0.1" strokeWidth="1" />
            <circle cx="120" cy="120" r="78" stroke="white" strokeOpacity="0.16" strokeWidth="1" />

            {/* Eixo base */}
            <line
              x1="62"
              y1="158"
              x2="178"
              y2="158"
              stroke="white"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeOpacity="0.85"
            />

            {/* Barras monoline */}
            <rect
              x="76"
              y="126"
              width="18"
              height="32"
              rx="4"
              stroke="white"
              strokeWidth="1.75"
              strokeOpacity="0.8"
            />
            <rect
              x="111"
              y="104"
              width="18"
              height="54"
              rx="4"
              stroke="white"
              strokeWidth="1.75"
              strokeOpacity="0.9"
            />
            <rect
              x="146"
              y="80"
              width="18"
              height="78"
              rx="4"
              stroke="white"
              strokeWidth="1.75"
            />

            {/* Curva de tendência ascendente */}
            <path
              d="M78 108 L118 86 L158 58"
              stroke="white"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M148 56 L160 56 L160 68"
              stroke="white"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Detalhe sutil de brilho */}
            <path
              d="M178 72 L180 77 L185 79 L180 81 L178 86 L176 81 L171 79 L176 77 Z"
              fill="white"
              fillOpacity="0.85"
            />
            <circle cx="68" cy="84" r="2.2" fill="white" fillOpacity="0.55" />
          </svg>
        </div>

        {/* Chamada editorial */}
        <div className="relative z-10 max-w-md">
          <h2 className="font-serif font-normal text-3xl xl:text-4xl leading-[1.15] tracking-tight text-white">
            Seus dados de tráfego
            <br />
            <span className="italic">em decisões reais.</span>
          </h2>
          <p className="mt-3 max-w-sm text-xs xl:text-sm leading-relaxed text-blue-100/90">
            Acompanhe campanhas do Google Ads e Meta Ads, funil de vendas e
            retorno sobre investimento em um único painel.
          </p>
        </div>
      </aside>

      {/* Painel Direito — Formulário limpo e respirado */}
      <main className="relative flex flex-col justify-between items-center bg-white dark:bg-zinc-950 px-6 py-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <ThemeToggle />
        </div>

        {/* Marca destacada no topo */}
        <div className="pt-2 lg:pt-4 flex items-center gap-3.5">
          <div className="shrink-0 rounded-2xl bg-blue-800 p-2.5 shadow-sm">
            <img src="/logo.svg" alt="Nexa Marketing Metrics" className="size-7 block" />
          </div>
          <div className="leading-none">
            <span className="font-extrabold text-2xl tracking-tight text-slate-900 dark:text-white block">
              Nexa
            </span>
            <span className="text-xs text-slate-400 dark:text-zinc-400 font-medium block mt-1">
              Marketing Metrics
            </span>
          </div>
        </div>

        {/* Formulário centralizado */}
        <div className="w-full max-w-[390px] xl:max-w-[420px] my-auto py-8">
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>

        {/* Rodapé discreto */}
        <footer className="pb-1 text-center text-xs text-slate-400 dark:text-zinc-500">
          © {new Date().getFullYear()} Marketing Metrics · Ambiente demonstrativo interativo
        </footer>
      </main>
    </div>
  );
}
