"use client";

import { useState } from "react";
import { Info, Database, RotateCcw, ShieldCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function DemoWelcomeModal() {
  const [open, setOpen] = useState(true);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-xl rounded-3xl p-6 sm:p-8 border-border/80">
        <DialogHeader className="space-y-4 text-left">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-800 text-white shadow-xs">
            <Info className="size-6" />
          </div>

          <div className="space-y-1.5">
            <DialogTitle className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ambiente de Demonstração
            </DialogTitle>
            <DialogDescription className="text-sm sm:text-base leading-relaxed">
              Esta aplicação está operando em modo demonstrativo interativo,
              simulando localmente a API em Java Spring Boot.
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="my-2 space-y-3">
          <div className="flex items-start gap-3.5 rounded-2xl border border-border/70 bg-muted/40 p-4">
            <Database className="mt-0.5 size-5 shrink-0 text-blue-600 dark:text-blue-400" />
            <div className="text-sm leading-relaxed">
              <p className="font-semibold text-foreground">
                Todos os dados exibidos são 100% fictícios
              </p>
              <p className="text-muted-foreground mt-0.5">
                Campanhas de Google Ads e Meta Ads, métricas de funil, vendas,
                mensagens, usuários e credenciais foram gerados exclusivamente
                para fins de demonstração.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 rounded-2xl border border-border/70 bg-muted/40 p-4">
            <RotateCcw className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="text-sm leading-relaxed">
              <p className="font-semibold text-foreground">
                Alterações ficam apenas na sessão do navegador
              </p>
              <p className="text-muted-foreground mt-0.5">
                Você pode cadastrar, editar e excluir registros livremente, mas
                nenhuma modificação é gravada em servidor — tudo será resetado
                assim que você recarregar a página.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 rounded-2xl border border-border/70 bg-muted/40 p-4">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div className="text-sm leading-relaxed">
              <p className="font-semibold text-foreground">
                Sessão isolada e segura
              </p>
              <p className="text-muted-foreground mt-0.5">
                Suas interações são visíveis apenas na sua aba atual e não
                afetam outros visitantes.
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="mt-2 sm:justify-stretch">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-full h-12 rounded-2xl bg-blue-800 hover:bg-blue-700 text-white font-bold text-sm sm:text-base shadow-xs transition-all active:scale-[0.99] cursor-pointer"
          >
            Entendi, explorar o painel
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
