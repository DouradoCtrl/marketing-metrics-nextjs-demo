"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { register } from "@/services/AuthService";
import { ApiError } from "@/services/api";

interface UserAddModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onUserAdded: () => void;
}

type FieldErrors = {
  name?: string;
  username?: string;
  email?: string;
  password?: string;
};

export function UserAddModal({ isOpen, onOpenChange, onUserAdded }: UserAddModalProps) {
  const { data: session } = useSession();
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  // Form state
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"ADMIN" | "USER">("USER");
  const [enabled, setEnabled] = useState(true);

  const resetForm = () => {
    setUsername("");
    setName("");
    setEmail("");
    setPassword("");
    setRole("USER");
    setEnabled(true);
    setShowPassword(false);
    setErrors({});
  };

  const handleInputChange = (setter: (value: string) => void, field: keyof FieldErrors) => (e: ChangeEvent<HTMLInputElement>) => {
    setter(e.target.value);
    // Limpa o erro do campo ao digitar
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSave = async () => {
    const accessToken = (session as { accessToken?: string })?.accessToken;
    if (!accessToken) {
      toast.error("Sessão expirada. Por favor, faça login novamente.");
      return;
    }

    setIsSaving(true);
    setErrors({}); // Limpa erros antigos antes de salvar

    try {
      // payload matches UserAuthRegisterDTO
      const response = await register(
        { username, name, email, password, role, enabled },
        accessToken
      );
      toast.success(response.message);
      onUserAdded();
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError) {
        const { response } = error;

        // Se há erros de campo, exibe abaixo dos inputs
        if (response.fieldErrors) {
          setErrors(response.fieldErrors);
          toast.error(response.message);
        } else {
          // Erro geral, exibe no toast
          toast.error(response.message);
        }
      } else {
        toast.error("Ocorreu um erro inesperado. Tente novamente.");
        console.error("Falha ao registrar usuário:", error);
      }
    } finally {
      setIsSaving(false);
    }
  };
  
  useEffect(() => {
    if (!isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      resetForm();
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Usuário</DialogTitle>
          <DialogDescription>
            Preencha as informações abaixo para criar um novo usuário.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 py-4">
          <div className="space-y-1">
            <Label htmlFor="username">Usuário</Label>
            <Input
              id="username"
              placeholder="Ex: john.doe"
              value={username}
              onChange={handleInputChange(setUsername, 'username')}
            />
            {errors.username && <p className="text-sm text-destructive">{errors.username}</p>}
          </div>
          <div className="space-y-1">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              placeholder="Ex: John Doe"
              value={name}
              onChange={handleInputChange(setName, 'name')}
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
          </div>
          <div className="space-y-1">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="Ex: john.doe@example.com"
              value={email}
              onChange={handleInputChange(setEmail, 'email')}
            />
            {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
          </div>
          <div className="space-y-1">
            <Label htmlFor="password">Senha</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Digite a senha"
                value={password}
                onChange={handleInputChange(setPassword, 'password')}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
            {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
          </div>
          <div className="space-y-1">
            <Label htmlFor="role">Nível de Acesso</Label>
            <Select onValueChange={(val: "ADMIN" | "USER") => setRole(val)} value={role}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o nível de acesso" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ADMIN">Administrador</SelectItem>
                <SelectItem value="USER">Usuário</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col justify-center space-y-2 pt-2">
            <Label htmlFor="enabled">Status</Label>
            <div className="flex items-center space-x-2 pt-2">
              <Switch
                id="enabled"
                checked={enabled}
                onCheckedChange={setEnabled}
              />
              <Label htmlFor="enabled">Ativo</Label>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSaving}
          >
            Cancelar
          </Button>
          <Button type="submit" onClick={handleSave} disabled={isSaving}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
