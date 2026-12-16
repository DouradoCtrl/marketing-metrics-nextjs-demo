"use client";

import { useState } from "react";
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
      <DialogContent className="sm:max-w-lg rounded-2xl p-6 sm:p-8 gap-6 border-border bg-card">
        <DialogHeader className="space-y-2 text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-700 dark:text-blue-400">
            Modo Demonstração
          </p>
          <DialogTitle className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Todos os dados são fictícios
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground pt-1">
            Este painel roda sem back-end externo, simulando a API em Spring
            Boot com dados de exemplo para fins de portfólio.
          </DialogDescription>
        </DialogHeader>

        <div className="border-t border-border pt-5 space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>
            <strong className="font-semibold text-foreground">
              Alterações locais:
            </strong>{" "}
            você pode criar, editar e excluir vendas, mensagens, usuários e
            credenciais livremente durante a navegação.
          </p>
          <p>
            <strong className="font-semibold text-foreground">
              Reset ao recarregar:
            </strong>{" "}
            tudo fica salvo apenas na sessão atual do navegador e será perdido
            assim que a página for recarregada.
          </p>
        </div>

        <DialogFooter className="pt-1 sm:justify-end">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-full sm:w-auto h-11 px-6 rounded-xl bg-blue-800 hover:bg-blue-700 text-white font-semibold text-sm shadow-xs transition-all active:scale-[0.99] cursor-pointer"
          >
            Continuar para o painel
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
