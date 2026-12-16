"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteUser } from "@/services/UsersManagementService";
import { ApiError } from "@/services/api";

interface UserDeleteModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onUserDeleted: () => void;
  userId: string | null;
  userName: string;
  userUsername: string;
}

export function UserDeleteModal({
  isOpen,
  onOpenChange,
  onUserDeleted,
  userId,
  userName,
  userUsername,
}: UserDeleteModalProps) {
  const { data: session } = useSession();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!userId) return;

    const accessToken = (session as { accessToken?: string })?.accessToken;
    if (!accessToken) {
      console.error("Token de acesso não encontrado.");
      return;
    }

    setIsDeleting(true);
    try {
      const response = await deleteUser(userId, accessToken);
      toast.success(response.message);
      onUserDeleted();
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError) {
        const { response } = error;

        // Se há erros de campo, exibe a mensagem
        if (response.fieldErrors) {
          toast.error(response.message);
        } else {
          // Erro geral, exibe no toast
          toast.error(response.message);
        }
      } else {
        toast.error("Ocorreu um erro inesperado. Tente novamente.");
        console.error("Falha ao deletar usuário:", error);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Excluir Usuário</DialogTitle>
          <DialogDescription className="pt-2">
            Tem certeza de que deseja excluir o usuário{" "}
            <span className="font-semibold text-foreground">{userName}</span> (
            <span className="font-semibold text-foreground">{userUsername}</span>)?
            Esta ação não pode ser desfeita.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="pt-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
          >
            Cancelar
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting || !userId}
          >
            {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Excluir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
