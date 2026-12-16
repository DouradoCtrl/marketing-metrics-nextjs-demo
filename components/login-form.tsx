"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const DEMO_EMAIL = "demo@marketingmetrics.dev";
const DEMO_PASSWORD = "demo1234";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const isFormValid = email.trim().length > 0 && password.trim().length > 0;

  const handleRestoreDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setIsLoading(true);
    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: searchParams.get("callbackUrl") || "/",
      });

      if (result?.error) {
        toast.error(result.error);
        return;
      }

      if (result?.ok) {
        toast.success("Login realizado com sucesso!");
        router.push(result.url || "/");
      }
    } catch {
      toast.error("Ocorreu um erro inesperado. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Bem-vindo de volta
        </h1>
        <p className="text-slate-400 dark:text-zinc-400 text-sm sm:text-base mt-2.5">
          Digite suas credenciais para acessar o painel
        </p>
      </div>

      <form
        className={cn("space-y-6", className)}
        onSubmit={handleSubmit}
        {...props}
      >
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-2"
          >
            E-mail
          </label>
          <input
            id="email"
            type="email"
            placeholder="seuemail@exemplo.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            className="w-full h-14 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-[#F8FAFC] dark:bg-zinc-900/70 px-4 py-4 text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 transition-all focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-800 focus:ring-2 focus:ring-blue-800/15 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-semibold text-slate-800 dark:text-zinc-200 mb-2"
          >
            Senha
          </label>
          <input
            id="password"
            type="password"
            placeholder="Digite sua senha"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            className="w-full h-14 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-[#F8FAFC] dark:bg-zinc-900/70 px-4 py-4 text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 transition-all focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-800 focus:ring-2 focus:ring-blue-800/15 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="flex items-center justify-between text-sm pt-1">
          <span className="text-slate-400 dark:text-zinc-400">
            Credenciais demo pré-preenchidas
          </span>
          <button
            type="button"
            onClick={handleRestoreDemo}
            className="font-semibold text-slate-800 dark:text-zinc-200 hover:text-blue-800 dark:hover:text-blue-400 transition-colors cursor-pointer"
          >
            Restaurar acesso
          </button>
        </div>

        <button
          type="submit"
          disabled={isLoading || !isFormValid}
          className="w-full h-14 rounded-2xl bg-blue-800 hover:bg-blue-700 text-white font-bold text-base shadow-xs transition-all active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="size-5 animate-spin" />
              <span>Acessando...</span>
            </>
          ) : (
            "Entrar"
          )}
        </button>
      </form>
    </div>
  );
}
