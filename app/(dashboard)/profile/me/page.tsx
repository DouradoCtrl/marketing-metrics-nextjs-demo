"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, User, KeyRound, ShieldAlert } from "lucide-react";

import { Header } from "@/components/header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { updateProfile, updatePassword } from "@/services/ProfileService";
import { ApiError } from "@/services/api";

type InfoFieldErrors = {
  name?: string;
  username?: string;
  email?: string;
};

type PasswordFieldErrors = {
  currentPassword?: string;
  newPassword?: string;
  newPasswordConfirmation?: string;
};

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const accessToken = (session as { accessToken?: string })?.accessToken;

  // Form 1 State: Profile Info
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isSavingInfo, setIsSavingInfo] = useState(false);
  const [infoErrors, setInfoErrors] = useState<InfoFieldErrors>({});

  // Form 2 State: Password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<PasswordFieldErrors>({});

  // Password Visibility States
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Sync session data with form inputs on load or session change
  useEffect(() => {
    if (session?.user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUsername(session.user.username || "");
      setName(session.user.name || "");
      setEmail(session.user.email || "");
    }
  }, [session]);

  const handleInfoInputChange = (setter: (value: string) => void, field: keyof InfoFieldErrors) => (e: ChangeEvent<HTMLInputElement>) => {
    setter(e.target.value);
    if (infoErrors[field]) {
      setInfoErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handlePasswordInputChange = (setter: (value: string) => void, field: keyof PasswordFieldErrors) => (e: ChangeEvent<HTMLInputElement>) => {
    setter(e.target.value);
    if (passwordErrors[field]) {
      setPasswordErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) {
      toast.error("Sessão expirada. Por favor, faça login novamente.");
      return;
    }

    setIsSavingInfo(true);
    setInfoErrors({});

    try {
      const response = await updateProfile({ username, name, email }, accessToken);
      toast.success(response.message || "Perfil atualizado com sucesso!");
      
      // Update NextAuth Session locally so components like sidebar reflect the changes
      if (response.data) {
        await update({
          user: {
            name: response.data.name,
            username: response.data.username,
            email: response.data.email,
          }
        });
      }
    } catch (error) {
      if (error instanceof ApiError) {
        const { response } = error;
        if (response.fieldErrors) {
          setInfoErrors(response.fieldErrors);
        }
        toast.error(response.message || "Erro de validação nos campos.");
      } else {
        toast.error("Ocorreu um erro inesperado ao atualizar o perfil.");
        console.error("Erro no updateProfile:", error);
      }
    } finally {
      setIsSavingInfo(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) {
      toast.error("Sessão expirada. Por favor, faça login novamente.");
      return;
    }

    setIsSavingPassword(true);
    setPasswordErrors({});

    try {
      const response = await updatePassword(
        { currentPassword, newPassword, newPasswordConfirmation },
        accessToken
      );
      toast.success(response.message || "Senha atualizada com sucesso!");
      
      // Clear password inputs on success
      setCurrentPassword("");
      setNewPassword("");
      setNewPasswordConfirmation("");
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    } catch (error) {
      if (error instanceof ApiError) {
        const { response } = error;
        if (response.fieldErrors) {
          setPasswordErrors(response.fieldErrors);
        }
        toast.error(response.message || "Erro de validação nos campos.");
      } else {
        toast.error("Ocorreu um erro inesperado ao atualizar a senha.");
        console.error("Erro no updatePassword:", error);
      }
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <Header />
      <main className="flex-1 p-4 lg:p-6 space-y-6 max-w-3xl mx-auto w-full">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">Meu Perfil</h1>
          <p className="text-muted-foreground text-sm">
            Gerencie suas informações cadastrais e configurações de segurança da conta.
          </p>
        </div>

        <Separator />

        <Tabs defaultValue="info" className="w-full space-y-6">
          {/* Menu de Abas Horizontal */}
          <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
            <TabsTrigger value="info" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span>Dados do Usuário</span>
            </TabsTrigger>
            <TabsTrigger value="password" className="flex items-center gap-2">
              <KeyRound className="h-4 w-4" />
              <span>Alterar Senha</span>
            </TabsTrigger>
          </TabsList>

          {/* Conteúdo de Dados do Usuário */}
          <TabsContent value="info" className="mt-0 outline-hidden">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  <CardTitle>Dados Pessoais</CardTitle>
                </div>
                <CardDescription>
                  Atualize suas informações básicas de cadastro.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleSaveInfo}>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="username">Username</Label>
                      <Input
                        id="username"
                        placeholder="Ex: john.doe"
                        value={username}
                        onChange={handleInfoInputChange(setUsername, "username")}
                        className={infoErrors.username ? "border-destructive focus-visible:ring-destructive" : ""}
                      />
                      {infoErrors.username && (
                        <p className="text-xs text-destructive flex items-center gap-1.5 mt-1">
                          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                          {infoErrors.username}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="name">Nome</Label>
                      <Input
                        id="name"
                        placeholder="Ex: John Doe"
                        value={name}
                        onChange={handleInfoInputChange(setName, "name")}
                        className={infoErrors.name ? "border-destructive focus-visible:ring-destructive" : ""}
                      />
                      {infoErrors.name && (
                        <p className="text-xs text-destructive flex items-center gap-1.5 mt-1">
                          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                          {infoErrors.name}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Ex: john.doe@example.com"
                      value={email}
                      onChange={handleInfoInputChange(setEmail, "email")}
                      className={infoErrors.email ? "border-destructive focus-visible:ring-destructive" : ""}
                    />
                    {infoErrors.email && (
                      <p className="text-xs text-destructive flex items-center gap-1.5 mt-1">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                        {infoErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button type="submit" disabled={isSavingInfo}>
                      {isSavingInfo && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Salvar Alterações
                    </Button>
                  </div>
                </CardContent>
              </form>
            </Card>
          </TabsContent>

          {/* Conteúdo de Redefinição de Senha */}
          <TabsContent value="password" className="mt-0 outline-hidden">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-primary" />
                  <CardTitle>Alterar Senha</CardTitle>
                </div>
                <CardDescription>
                  Garanta a segurança da sua conta definindo uma nova senha.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleSavePassword}>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="currentPassword">Senha Atual</Label>
                    <div className="relative">
                      <Input
                        id="currentPassword"
                        type={showCurrentPassword ? "text" : "password"}
                        placeholder="Digite sua senha atual"
                        value={currentPassword}
                        onChange={handlePasswordInputChange(setCurrentPassword, "currentPassword")}
                        className={`pr-10 ${
                          passwordErrors.currentPassword ? "border-destructive focus-visible:ring-destructive" : ""
                        }`}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full w-9 px-0 py-2 hover:bg-transparent text-muted-foreground"
                        onClick={() => setShowCurrentPassword((prev) => !prev)}
                      >
                        {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                    {passwordErrors.currentPassword && (
                      <p className="text-xs text-destructive flex items-center gap-1.5 mt-1">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                        {passwordErrors.currentPassword}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="newPassword">Nova Senha</Label>
                      <div className="relative">
                        <Input
                          id="newPassword"
                          type={showNewPassword ? "text" : "password"}
                          placeholder="Mínimo 6 caracteres"
                          value={newPassword}
                          onChange={handlePasswordInputChange(setNewPassword, "newPassword")}
                          className={`pr-10 ${
                            passwordErrors.newPassword ? "border-destructive focus-visible:ring-destructive" : ""
                          }`}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-0 top-0 h-full w-9 px-0 py-2 hover:bg-transparent text-muted-foreground"
                          onClick={() => setShowNewPassword((prev) => !prev)}
                        >
                          {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                      {passwordErrors.newPassword && (
                        <p className="text-xs text-destructive flex items-center gap-1.5 mt-1">
                          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                          {passwordErrors.newPassword}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="newPasswordConfirmation">Confirmar Nova Senha</Label>
                      <div className="relative">
                        <Input
                          id="newPasswordConfirmation"
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Confirme a nova senha"
                          value={newPasswordConfirmation}
                          onChange={handlePasswordInputChange(setNewPasswordConfirmation, "newPasswordConfirmation")}
                          className={`pr-10 ${
                            passwordErrors.newPasswordConfirmation ? "border-destructive focus-visible:ring-destructive" : ""
                          }`}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-0 top-0 h-full w-9 px-0 py-2 hover:bg-transparent text-muted-foreground"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                        >
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                      {passwordErrors.newPasswordConfirmation && (
                        <p className="text-xs text-destructive flex items-center gap-1.5 mt-1">
                          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                          {passwordErrors.newPasswordConfirmation}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button type="submit" disabled={isSavingPassword}>
                      {isSavingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Atualizar Senha
                    </Button>
                  </div>
                </CardContent>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
