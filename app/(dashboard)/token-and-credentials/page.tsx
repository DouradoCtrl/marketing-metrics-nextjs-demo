"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import {
  getGoogleAdsCredentials,
  saveGoogleAdsCredentials,
  deleteGoogleAdsCredentials,
  GoogleAdsCredential,
} from "@/services/GoogleAdsCredentialService";
import {
  getMetaAdsCredentials,
  saveMetaAdsCredentials,
  deleteMetaAdsCredentials,
  MetaAdsCredential,
} from "@/services/MetaAdsCredentialService";
import { ApiError } from "@/services/api";
import { Header } from "@/components/header";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

import { Eye, EyeOff, Loader2, PieChartIcon, ChartColumnBig } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

const initialGoogleAdsState: Partial<GoogleAdsCredential> = {
  clientId: "",
  clientSecret: "",
  developerToken: "",
  refreshToken: "",
  customerId: "",
  loginCustomerId: "",
};

const initialMetaAdsState: Partial<MetaAdsCredential> = {
  clientId: "",
  clientSecret: "",
  accessToken: "",
  actId: "",
};

export default function TokenAndCredentialsPage() {
  const { data: session } = useSession();

  // Google Ads States
  const [googleAdsForm, setGoogleAdsForm] = useState(initialGoogleAdsState);
  const [originalGoogleAdsState, setOriginalGoogleAdsState] = useState(initialGoogleAdsState);
  const [isSavingGoogle, setIsSavingGoogle] = useState(false);
  const [isDeletingGoogle, setIsDeletingGoogle] = useState(false);
  const [googleFieldErrors, setGoogleFieldErrors] = useState<{ [key: string]: string }>({});

  // Meta Ads States
  const [metaAdsForm, setMetaAdsForm] = useState(initialMetaAdsState);
  const [originalMetaAdsState, setOriginalMetaAdsState] = useState(initialMetaAdsState);
  const [isSavingMeta, setIsSavingMeta] = useState(false);
  const [isDeletingMeta, setIsDeletingMeta] = useState(false);
  const [metaFieldErrors, setMetaFieldErrors] = useState<{ [key: string]: string }>({});
  
  const loadedRef = useRef(false);

  // Estados para modais de confirmação
  const [isSaveGoogleAlertOpen, setIsSaveGoogleAlertOpen] = useState(false);
  const [isDeleteGoogleAlertOpen, setIsDeleteGoogleAlertOpen] = useState(false);
  const [isSaveMetaAlertOpen, setIsSaveMetaAlertOpen] = useState(false);
  const [isDeleteMetaAlertOpen, setIsDeleteMetaAlertOpen] = useState(false);

  // Estados para visibilidade das senhas Google
  const [showClientSecret, setShowClientSecret] = useState(false);
  const [showDeveloperToken, setShowDeveloperToken] = useState(false);
  const [showRefreshToken, setShowRefreshToken] = useState(false);

  // Estados para visibilidade das senhas Meta
  const [showMetaClientSecret, setShowMetaClientSecret] = useState(false);
  const [showMetaAccessToken, setShowMetaAccessToken] = useState(false);

  const isGoogleConfigured = !!(originalGoogleAdsState.id || originalGoogleAdsState.clientId);
  const isMetaConfigured = !!(originalMetaAdsState.id || originalMetaAdsState.clientId);

  const accessToken = (session as { accessToken?: string })?.accessToken;

  const loadCredentials = useCallback(async () => {
    if (!accessToken) return;

    try {
      const results = await Promise.allSettled([
        getGoogleAdsCredentials(accessToken),
        getMetaAdsCredentials(accessToken),
      ]);

      const googleResult = results[0];
      const metaResult = results[1];

      // Handle Google Ads Result
      if (googleResult.status === "fulfilled") {
        const data = googleResult.value;
        if (data.credential) {
          setGoogleAdsForm(data.credential);
          setOriginalGoogleAdsState(data.credential);
        }
      } else {
        const error = googleResult.reason;
        if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
           console.warn(`Acesso negado ou credenciais Google Ads não encontradas (${error.status}).`);
        } else {
           console.error("Erro ao carregar credenciais Google Ads:", error);
           toast.error("Falha ao carregar credenciais do Google Ads.");
        }
      }

      // Handle Meta Ads Result
      if (metaResult.status === "fulfilled") {
        const data = metaResult.value;
        if (data.credential) {
          setMetaAdsForm(data.credential);
          setOriginalMetaAdsState(data.credential);
        }
      } else {
        const error = metaResult.reason;
        if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
           console.warn(`Acesso negado ou credenciais Meta Ads não encontradas (${error.status}).`);
        } else {
           console.error("Erro ao carregar credenciais Meta Ads:", error);
           toast.error("Falha ao carregar credenciais do Meta Ads.");
        }
      }

    } catch (error) {
       console.error("Erro inesperado durante o carregamento das credenciais:", error);
    }

  }, [accessToken]);

  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;

    loadCredentials();
  }, [loadCredentials]);

  // --- GOOGLE ADS HANDLERS ---
  const handleGoogleAdsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setGoogleAdsForm((prevState) => ({ ...prevState, [id]: value }));
    if (googleFieldErrors[id]) {
      setGoogleFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[id];
        return newErrors;
      });
    }
  };

  const executeGoogleDelete = async () => {
    if (!accessToken) return;
    
    setIsDeletingGoogle(true);
    try {
      const response = await deleteGoogleAdsCredentials(accessToken);
      toast.success(response.message || "Credenciais excluídas com sucesso!");
      setGoogleAdsForm(initialGoogleAdsState);
      setOriginalGoogleAdsState(initialGoogleAdsState);
      setGoogleFieldErrors({});
      setIsDeleteGoogleAlertOpen(false);
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.response.message || "Erro ao excluir credenciais.");
      } else {
        console.error("Error deleting Google Ads credentials:", error);
        toast.error("Ocorreu um erro inesperado ao excluir as credenciais.");
      }
      setIsDeleteGoogleAlertOpen(false);
    } finally {
      setIsDeletingGoogle(false);
    }
  };
  
  const executeGoogleSave = async () => {
    if (!accessToken) return;
    
    setIsSavingGoogle(true);
    setGoogleFieldErrors({});
    try {
      const response = await saveGoogleAdsCredentials(googleAdsForm, accessToken);
      if (response?.status === "success" || response?.data) {
        toast.success(response?.message || "Credenciais do Google Ads salvas com sucesso!");
        if (response.data) {
             setOriginalGoogleAdsState(response.data);
             setGoogleAdsForm(response.data);
        } else {
             setOriginalGoogleAdsState(googleAdsForm);
        }
        setIsSaveGoogleAlertOpen(false);
      } else {
        toast.error(response?.message || "Erro ao salvar credenciais.");
      }
    } catch (error) {
      if (error instanceof ApiError) {
        const { response } = error;
        if (response.fieldErrors) {
          setGoogleFieldErrors(response.fieldErrors);
          toast.error(response.message || "Erro de validação nos campos.");
        } else {
          toast.error(response.message || "Erro ao salvar credenciais.");
        }
      } else {
        console.error("Error saving Google Ads credentials:", error);
        toast.error("Ocorreu um erro ao salvar as credenciais.");
      }
      setIsSaveGoogleAlertOpen(false);
    } finally {
      setIsSavingGoogle(false);
    }
  };

  // --- META ADS HANDLERS ---
  const handleMetaAdsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    // Removing the 'meta' prefix from the id to map to the state correctly if needed,
    // but the inputs will use the exact state key as their id.
    setMetaAdsForm((prevState) => ({ ...prevState, [id]: value }));
    if (metaFieldErrors[id]) {
      setMetaFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[id];
        return newErrors;
      });
    }
  };

  const executeMetaDelete = async () => {
    if (!accessToken) return;

    setIsDeletingMeta(true);
    try {
      const response = await deleteMetaAdsCredentials(accessToken);
      toast.success(response.message || "Credenciais do Meta Ads excluídas com sucesso!");
      setMetaAdsForm(initialMetaAdsState);
      setOriginalMetaAdsState(initialMetaAdsState);
      setMetaFieldErrors({});
      setIsDeleteMetaAlertOpen(false);
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.response.message || "Erro ao excluir credenciais do Meta Ads.");
      } else {
        console.error("Error deleting Meta Ads credentials:", error);
        toast.error("Ocorreu um erro inesperado ao excluir as credenciais do Meta Ads.");
      }
      setIsDeleteMetaAlertOpen(false);
    } finally {
      setIsDeletingMeta(false);
    }
  };

  const executeMetaSave = async () => {
    if (!accessToken) return;

    setIsSavingMeta(true);
    setMetaFieldErrors({});
    try {
      const response = await saveMetaAdsCredentials(metaAdsForm, accessToken);
      if (response?.status === "success" || response?.data) {
        toast.success(response?.message || "Credenciais do Meta Ads salvas com sucesso!");
        if (response.data) {
             setOriginalMetaAdsState(response.data);
             setMetaAdsForm(response.data);
        } else {
             setOriginalMetaAdsState(metaAdsForm);
        }
        setIsSaveMetaAlertOpen(false);
      } else {
        toast.error(response?.message || "Erro ao salvar credenciais do Meta Ads.");
      }
    } catch (error) {
      if (error instanceof ApiError) {
        const { response } = error;
        if (response.fieldErrors) {
          setMetaFieldErrors(response.fieldErrors);
          toast.error(response.message || "Erro de validação nos campos do Meta Ads.");
        } else {
          toast.error(response.message || "Erro ao salvar credenciais do Meta Ads.");
        }
      } else {
        console.error("Error saving Meta Ads credentials:", error);
        toast.error("Ocorreu um erro ao salvar as credenciais do Meta Ads.");
      }
      setIsSaveMetaAlertOpen(false);
    } finally {
      setIsSavingMeta(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <Header />
      <main className="flex-1 p-4 lg:p-6 space-y-6 max-w-3xl mx-auto w-full">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">Tokens e Credenciais</h1>
          <p className="text-muted-foreground text-sm">
            Configure as credenciais de autenticação das plataformas de anúncios para sincronizar seus dados.
          </p>
        </div>

        <Tabs defaultValue="google-ads" className="w-full space-y-4">
          <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
            <TabsTrigger value="google-ads" className="flex items-center gap-2">
              <PieChartIcon className="h-4 w-4 shrink-0" />
              <span>Google Ads</span>
              {isGoogleConfigured ? (
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/10 border-emerald-500/20 text-[10px] px-1.5 py-0">
                  Conectado
                </Badge>
              ) : (
                <Badge variant="outline" className="text-muted-foreground text-[10px] px-1.5 py-0">
                  Pendente
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="meta-ads" className="flex items-center gap-2">
              <ChartColumnBig className="h-4 w-4 shrink-0" />
              <span>Meta Ads</span>
              {isMetaConfigured ? (
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/10 border-emerald-500/20 text-[10px] px-1.5 py-0">
                  Conectado
                </Badge>
              ) : (
                <Badge variant="outline" className="text-muted-foreground text-[10px] px-1.5 py-0">
                  Pendente
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="google-ads" className="space-y-4 outline-none">
            {/* --- GOOGLE ADS CARD --- */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <PieChartIcon className="h-5 w-5 text-blue-500" />
                  <CardTitle>Credenciais do Google Ads</CardTitle>
                </div>
                <CardDescription>
                  Insira e gerencie as informações de autenticação para a integração com o Google Ads.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="clientId">Client ID</Label>
                    <Input 
                      id="clientId" 
                      value={googleAdsForm.clientId || ""} 
                      onChange={handleGoogleAdsChange} 
                      placeholder="Insira o Client ID"
                      className={googleFieldErrors.clientId ? "border-red-500" : ""}
                    />
                    {googleFieldErrors.clientId && <p className="text-sm text-red-500">{googleFieldErrors.clientId}</p>}
                  </div>
                  <div className="space-y-2 relative">
                    <Label htmlFor="clientSecret">Client Secret</Label>
                    <div className="relative">
                      <Input 
                        id="clientSecret" 
                        type={showClientSecret ? "text" : "password"} 
                        value={googleAdsForm.clientSecret || ""} 
                        onChange={handleGoogleAdsChange} 
                        placeholder="Insira o Client Secret"
                        className={`pr-10 ${googleFieldErrors.clientSecret ? "border-red-500" : ""}`}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full w-9 px-0 py-2 hover:bg-transparent"
                        onClick={() => setShowClientSecret(!showClientSecret)}
                      >
                        {showClientSecret ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                      </Button>
                    </div>
                    {googleFieldErrors.clientSecret && <p className="text-sm text-red-500">{googleFieldErrors.clientSecret}</p>}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="developerToken">Developer Token</Label>
                  <div className="relative">
                    <Input 
                      id="developerToken" 
                      type={showDeveloperToken ? "text" : "password"} 
                      value={googleAdsForm.developerToken || ""} 
                      onChange={handleGoogleAdsChange} 
                      placeholder="Insira o Developer Token"
                      className={`pr-10 ${googleFieldErrors.developerToken ? "border-red-500" : ""}`}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full w-9 px-0 py-2 hover:bg-transparent"
                      onClick={() => setShowDeveloperToken(!showDeveloperToken)}
                    >
                      {showDeveloperToken ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                    </Button>
                  </div>
                  {googleFieldErrors.developerToken && <p className="text-sm text-red-500">{googleFieldErrors.developerToken}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="refreshToken">Refresh Token</Label>
                  <div className="relative">
                    <Input 
                      id="refreshToken" 
                      type={showRefreshToken ? "text" : "password"} 
                      value={googleAdsForm.refreshToken || ""} 
                      onChange={handleGoogleAdsChange} 
                      placeholder="Insira o Refresh Token"
                      className={`pr-10 ${googleFieldErrors.refreshToken ? "border-red-500" : ""}`}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full w-9 px-0 py-2 hover:bg-transparent"
                      onClick={() => setShowRefreshToken(!showRefreshToken)}
                    >
                      {showRefreshToken ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                    </Button>
                  </div>
                  {googleFieldErrors.refreshToken && <p className="text-sm text-red-500">{googleFieldErrors.refreshToken}</p>}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="customerId">Customer ID</Label>
                    <Input 
                      id="customerId" 
                      value={googleAdsForm.customerId || ""} 
                      onChange={handleGoogleAdsChange} 
                      placeholder="Insira o Customer ID"
                      className={googleFieldErrors.customerId ? "border-red-500" : ""}
                    />
                    {googleFieldErrors.customerId && <p className="text-sm text-red-500">{googleFieldErrors.customerId}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="loginCustomerId">Login Customer ID</Label>
                    <Input 
                      id="loginCustomerId" 
                      value={googleAdsForm.loginCustomerId || ""} 
                      onChange={handleGoogleAdsChange} 
                      placeholder="Insira o Login Customer ID (opcional)"
                      className={googleFieldErrors.loginCustomerId ? "border-red-500" : ""}
                    />
                    {googleFieldErrors.loginCustomerId && <p className="text-sm text-red-500">{googleFieldErrors.loginCustomerId}</p>}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="gap-2 justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => setIsDeleteGoogleAlertOpen(true)} 
                  disabled={isSavingGoogle || isDeletingGoogle || !isGoogleConfigured}
                >
                  Excluir Credenciais
                </Button>
                <Button onClick={() => setIsSaveGoogleAlertOpen(true)} disabled={isSavingGoogle || isDeletingGoogle}>
                  {isSavingGoogle && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Salvar
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="meta-ads" className="space-y-4 outline-none">
            {/* --- META ADS CARD --- */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ChartColumnBig className="h-5 w-5 text-blue-600" />
                  <CardTitle>Credenciais do Meta Ads</CardTitle>
                </div>
                <CardDescription>
                  Insira e gerencie as informações de autenticação para a integração com o Meta Ads.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="clientId">Client ID</Label>
                      <Input 
                        id="clientId"
                        value={metaAdsForm.clientId || ""}
                        onChange={handleMetaAdsChange}
                        placeholder="Insira o Client ID"
                        className={metaFieldErrors.clientId ? "border-red-500" : ""}
                      />
                      {metaFieldErrors.clientId && <p className="text-sm text-red-500">{metaFieldErrors.clientId}</p>}
                    </div>
                    <div className="space-y-2 relative">
                      <Label htmlFor="clientSecret">Client Secret</Label>
                      <div className="relative">
                        <Input
                          id="clientSecret"
                          type={showMetaClientSecret ? "text" : "password"}
                          value={metaAdsForm.clientSecret || ""}
                          onChange={handleMetaAdsChange}
                          placeholder="Insira o Client Secret"
                          className={`pr-10 ${metaFieldErrors.clientSecret ? "border-red-500" : ""}`}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-0 top-0 h-full w-9 px-0 py-2 hover:bg-transparent"
                          onClick={() => setShowMetaClientSecret(!showMetaClientSecret)}
                        >
                          {showMetaClientSecret ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                        </Button>
                      </div>
                      {metaFieldErrors.clientSecret && <p className="text-sm text-red-500">{metaFieldErrors.clientSecret}</p>}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="accessToken">Access Token</Label>
                    <div className="relative">
                      <Input 
                        id="accessToken"
                        type={showMetaAccessToken ? "text" : "password"} 
                        value={metaAdsForm.accessToken || ""}
                        onChange={handleMetaAdsChange}
                        placeholder="Insira o Access Token"
                        className={`pr-10 ${metaFieldErrors.accessToken ? "border-red-500" : ""}`}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full w-9 px-0 py-2 hover:bg-transparent"
                        onClick={() => setShowMetaAccessToken(!showMetaAccessToken)}
                      >
                        {showMetaAccessToken ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                      </Button>
                    </div>
                    {metaFieldErrors.accessToken && <p className="text-sm text-red-500">{metaFieldErrors.accessToken}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="actId">ID da Conta de Anúncios (actId)</Label>
                    <Input
                      id="actId"
                      value={metaAdsForm.actId || ""}
                      onChange={handleMetaAdsChange}
                      placeholder="Insira o ID da Conta de Anúncios (act_...)"
                      className={metaFieldErrors.actId ? "border-red-500" : ""}
                    />
                    {metaFieldErrors.actId && <p className="text-sm text-red-500">{metaFieldErrors.actId}</p>}
                  </div>
              </CardContent>
              <CardFooter className="gap-2 justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => setIsDeleteMetaAlertOpen(true)} 
                  disabled={isSavingMeta || isDeletingMeta || !isMetaConfigured}
                >
                  Excluir Credenciais
                </Button>
                <Button onClick={() => setIsSaveMetaAlertOpen(true)} disabled={isSavingMeta || isDeletingMeta}>
                  {isSavingMeta && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Salvar
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* --- GOOGLE ADS MODALS --- */}
      <Dialog open={isSaveGoogleAlertOpen} onOpenChange={setIsSaveGoogleAlertOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Salvar Credenciais do Google Ads</DialogTitle>
            <DialogDescription className="pt-2">
              Tem certeza que deseja salvar estas credenciais do Google Ads? As informações existentes serão substituídas.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setIsSaveGoogleAlertOpen(false)} disabled={isSavingGoogle}>
              Cancelar
            </Button>
            <Button onClick={executeGoogleSave} disabled={isSavingGoogle}>
              {isSavingGoogle && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirmar e Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteGoogleAlertOpen} onOpenChange={setIsDeleteGoogleAlertOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Excluir Credenciais do Google Ads</DialogTitle>
            <DialogDescription className="pt-2">
              Tem certeza que deseja <span className="font-semibold text-destructive">excluir permanentemente</span> as credenciais do Google Ads? Esta ação não pode ser desfeita e interromperá a integração.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setIsDeleteGoogleAlertOpen(false)} disabled={isDeletingGoogle}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={executeGoogleDelete} disabled={isDeletingGoogle}>
              {isDeletingGoogle && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- META ADS MODALS --- */}
      <Dialog open={isSaveMetaAlertOpen} onOpenChange={setIsSaveMetaAlertOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Salvar Credenciais do Meta Ads</DialogTitle>
            <DialogDescription className="pt-2">
              Tem certeza que deseja salvar estas credenciais do Meta Ads? As informações existentes serão substituídas.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setIsSaveMetaAlertOpen(false)} disabled={isSavingMeta}>
              Cancelar
            </Button>
            <Button onClick={executeMetaSave} disabled={isSavingMeta}>
              {isSavingMeta && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirmar e Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteMetaAlertOpen} onOpenChange={setIsDeleteMetaAlertOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Excluir Credenciais do Meta Ads</DialogTitle>
            <DialogDescription className="pt-2">
              Tem certeza que deseja <span className="font-semibold text-destructive">excluir permanentemente</span> as credenciais do Meta Ads? Esta ação não pode ser desfeita e interromperá a integração.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setIsDeleteMetaAlertOpen(false)} disabled={isDeletingMeta}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={executeMetaDelete} disabled={isDeletingMeta}>
              {isDeletingMeta && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
