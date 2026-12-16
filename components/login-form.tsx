"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Mail, Lock, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function LoginForm({
                            className,
                            ...props
                          }: React.ComponentProps<"form">) {
  const [email, setEmail] = useState("demo@marketingmetrics.dev");
  const [password, setPassword] = useState("demo1234");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
    <div className="w-full rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl shadow-slate-200/50 dark:shadow-black/60 p-6 md:p-8 transition-all duration-300">
      <form
          className={cn("flex flex-col gap-6", className)}
          onSubmit={handleSubmit}
          {...props}
      >
        <FieldGroup className="gap-5">
          
          {/* Header com Badge e Título Premium */}
          <div className="flex flex-col items-center gap-2 text-center">
            
            {/* Logo Centralizada no Card */}
            <div className="flex items-center gap-2.5 mb-2 transition-transform duration-300 hover:scale-[1.01]">
              <div className="shrink-0 rounded-lg bg-blue-800 p-1 shadow-md shadow-blue-800/10">
                <img src="/logo.svg" alt="Logo" className="size-5 block" />
              </div>
              <span className="font-bold text-base text-slate-900 dark:text-white transition-colors duration-300">
                Nexa
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-zinc-400 transition-colors duration-300">
              Marketing Metrics
            </h1>
            
            <p className="text-xs text-balance text-muted-foreground max-w-[280px] transition-colors duration-300">
              Gerencie suas campanhas e controle suas estratégias de tráfego pago.
            </p>

            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[11px] font-medium text-blue-700 dark:text-blue-300">
              <span>Modo Demonstração — clique em Entrar</span>
            </div>
          </div>
          
          {/* Campo E-mail com Ícone */}
          <Field className="group/field">
            <FieldLabel htmlFor="email" className="text-sm font-semibold text-slate-700 dark:text-zinc-300 ml-1 mb-1 transition-colors duration-300">
              E-mail
            </FieldLabel>
            <div className="relative flex items-center">
              <Mail className="absolute left-3.5 size-5 text-muted-foreground/80 transition-colors duration-300 group-focus-within/field:text-blue-600 pointer-events-none" />
              <Input
                  id="email"
                  type="email"
                  placeholder="seuemail@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className="pl-11 h-12 text-base rounded-xl bg-white/50 dark:bg-zinc-950/40 border-slate-200/80 dark:border-zinc-800/80 focus-visible:border-blue-600 focus-visible:ring-blue-600/25 dark:focus-visible:ring-blue-600/30 transition-all duration-300"
              />
            </div>
          </Field>
          
          {/* Campo Senha com Ícone */}
          <Field className="group/field">
            <div className="flex items-center justify-between ml-1 mb-1">
              <FieldLabel htmlFor="password" className="text-sm font-semibold text-slate-700 dark:text-zinc-300 transition-colors duration-300">
                Senha
              </FieldLabel>
            </div>
            <div className="relative flex items-center">
              <Lock className="absolute left-3.5 size-5 text-muted-foreground/80 transition-colors duration-300 group-focus-within/field:text-blue-600 pointer-events-none" />
              <Input
                  id="password"
                  type="password"
                  placeholder="Digite sua senha"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  className="pl-11 h-12 text-base rounded-xl bg-white/50 dark:bg-zinc-950/40 border-slate-200/80 dark:border-zinc-800/80 focus-visible:border-blue-600 focus-visible:ring-blue-600/25 dark:focus-visible:ring-blue-600/30 transition-all duration-300"
              />
            </div>
          </Field>
          
          {/* Botão de Login Estilizado */}
          <Field className="mt-2">
            <Button
                type="submit"
                disabled={isLoading}
                className="h-12 w-full text-base rounded-xl font-bold bg-gradient-to-r from-blue-800 via-blue-700 to-blue-600 hover:from-blue-700 hover:via-blue-600 hover:to-blue-500 text-white shadow-lg shadow-blue-800/25 dark:shadow-blue-800/35 border-0 transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-5 animate-spin" />
                  <span>Acessando...</span>
                </>
              ) : (
                "Entrar"
              )}
            </Button>
          </Field>
          
        </FieldGroup>
      </form>
    </div>
  );
}
