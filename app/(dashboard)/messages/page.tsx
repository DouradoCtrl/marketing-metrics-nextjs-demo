"use client";

import { Header } from "@/components/header";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { 
  Plus, Edit, Trash2, Loader2, CalendarIcon, AlertTriangle, ShieldAlert,
  MessageSquare, Sparkles, TrendingUp
} from "lucide-react";
import { toast } from "sonner";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { QuickFilters } from "@/components/quick-filters";
import { AdvancedFilters } from "@/components/advanced-filters";
import { MonthlyStatsChart } from "@/components/monthly-stats-chart";

import {
  getMessagesByPeriod,
  createMessage,
  updateMessage,
  deleteMessage,
  getMonthlyMessageStats,
  MonthlyStats,
  Message
} from "@/services/MessageService";
import { ApiError } from "@/services/api";

type FieldErrors = {
  startDate?: string;
  endDate?: string;
  quantity?: string;
};

export default function MessagesPage() {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [chartData, setChartData] = useState<MonthlyStats[]>([]);
  const [loading, setLoading] = useState(true);

  // Date filters
  const getDefaultStartDate = () => {
    return new Date("2025-01-01T00:00:00");
  };
  const getDefaultEndDate = () => new Date();

  const [startDate, setStartDate] = useState<Date | null>(getDefaultStartDate());
  const [endDate, setEndDate] = useState<Date | null>(getDefaultEndDate());

  // Modals state
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  // Form state
  const [formStartDate, setFormStartDate] = useState<Date | undefined>(undefined);
  const [formEndDate, setFormEndDate] = useState<Date | undefined>(undefined);
  const [formQuantity, setFormQuantity] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const loadMessages = async () => {
    const accessToken = session?.accessToken;
    if (!accessToken) return;
    
    setLoading(true);
    try {
      const formattedStart = format(startDate || getDefaultStartDate(), "yyyy-MM-dd");
      const formattedEnd = format(endDate || getDefaultEndDate(), "yyyy-MM-dd");
      
      const response = await getMessagesByPeriod(formattedStart, formattedEnd, accessToken);
      
      // Sort by start date desc
      const sortedMessages = (response.messages || []).sort(
        (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
      );
      setMessages(sortedMessages);

      const statsResponse = await getMonthlyMessageStats(formattedStart, formattedEnd, accessToken);
      setChartData(statsResponse.stats || []);
    } catch (error) {
      console.error("Erro ao carregar mensagens:", error);
      toast.error("Não foi possível carregar a lista de mensagens.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadMessages();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, startDate, endDate]);

  const handleDateChange = (start: Date | null, end: Date | null) => {
    setStartDate(start || getDefaultStartDate());
    setEndDate(end || getDefaultEndDate());
  };

  const handleAdvancedFilterApply = (start: Date, end: Date) => {
    setStartDate(start || getDefaultStartDate());
    setEndDate(end || getDefaultEndDate());
  };

  const handleOpenAdd = () => {
    setSelectedMessage(null);
    setFormStartDate(undefined);
    setFormEndDate(undefined);
    setFormQuantity("");
    setErrors({});
    setIsAddEditOpen(true);
  };

  const handleOpenEdit = (message: Message) => {
    setSelectedMessage(message);
    setFormStartDate(message.startDate ? parseISO(message.startDate) : undefined);
    setFormEndDate(message.endDate ? parseISO(message.endDate) : undefined);
    setFormQuantity(String(message.quantity));
    setErrors({});
    setIsAddEditOpen(true);
  };

  const handleOpenDelete = (message: Message) => {
    setSelectedMessage(message);
    setIsDeleteOpen(true);
  };

  const handleQuantityChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormQuantity(e.target.value);
    if (errors.quantity) {
      setErrors((prev) => ({ ...prev, quantity: undefined }));
    }
  };

  const handleSave = async () => {
    const accessToken = session?.accessToken;
    if (!accessToken) {
      toast.error("Sessão expirada. Por favor, faça login novamente.");
      return;
    }

    setIsSaving(true);
    setErrors({});

    try {
      const messagePayload = {
        startDate: formStartDate ? format(formStartDate, "yyyy-MM-dd") : null,
        endDate: formEndDate ? format(formEndDate, "yyyy-MM-dd") : null,
        quantity: formQuantity === "" ? null : parseInt(formQuantity, 10),
      };

      if (selectedMessage && selectedMessage.id) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const response = await updateMessage(selectedMessage.id, messagePayload as any, accessToken);
        toast.success(response.message || "Mensagem atualizada com sucesso!");
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const response = await createMessage(messagePayload as any, accessToken);
        toast.success(response.message || "Mensagem registrada com sucesso!");
      }

      setIsAddEditOpen(false);
      loadMessages();
    } catch (error) {
      if (error instanceof ApiError) {
        const { response } = error;
        if (response.fieldErrors) {
          setErrors(response.fieldErrors);
        }
        toast.error(response.message || "Erro de validação nos campos.");
      } else {
        toast.error("Ocorreu um erro inesperado. Tente novamente.");
        console.error("Falha ao salvar mensagem:", error);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    const accessToken = session?.accessToken;
    if (!selectedMessage || !selectedMessage.id || !accessToken) return;

    setIsDeleting(true);
    try {
      const response = await deleteMessage(selectedMessage.id, accessToken);
      toast.success(response.message || "Mensagem excluída com sucesso!");
      setIsDeleteOpen(false);
      loadMessages();
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.response.message || "Ocorreu um erro ao excluir a mensagem.");
      } else {
        toast.error("Ocorreu um erro inesperado. Tente novamente.");
        console.error("Falha ao excluir mensagem:", error);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const getMonthsWithMessagesCount = () => {
    if (!messages || messages.length === 0) return 1;
    const uniqueMonths = new Set<string>();
    messages.forEach((m) => {
      if (m.startDate) {
        uniqueMonths.add(m.startDate.substring(0, 7));
      }
    });
    return Math.max(1, uniqueMonths.size);
  };

  const formatPeriodDisplay = (message: Message) => {
    try {
      const start = parseISO(message.startDate);
      const end = parseISO(message.endDate);
      if (format(start, "dd/MM/yyyy") === format(end, "dd/MM/yyyy")) {
        return format(start, "dd/MM/yyyy");
      }
      return `${format(start, "dd/MM/yyyy")} até ${format(end, "dd/MM/yyyy")}`;
    } catch {
      return `${message.startDate} até ${message.endDate}`;
    }
  };

  const formatDateLabel = (message: Message) => {
    try {
      const start = parseISO(message.startDate);
      const end = parseISO(message.endDate);
      if (format(start, "dd/MM/yyyy") === format(end, "dd/MM/yyyy")) {
         return format(start, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
      }
      return `${format(start, "dd 'de' MMMM", { locale: ptBR })} até ${format(end, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}`;
    } catch {
      return `${message.startDate} até ${message.endDate}`;
    }
  };

  const totalMessages = messages.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex flex-1 flex-col min-w-0">
      <Header>
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-1 max-w-full no-scrollbar">
          <div className="ml-2 text-xs font-medium text-muted-foreground flex items-center bg-muted/50 px-3 py-1.5 rounded-md border whitespace-nowrap shrink-0">
            {startDate && endDate ? `${format(startDate, "dd/MM/yyyy")} a ${format(endDate, "dd/MM/yyyy")}` : "Todo o Período"}
          </div>
          <QuickFilters onDateChange={handleDateChange} />
          <AdvancedFilters 
            initialStartDate={startDate || undefined} 
            initialEndDate={endDate || undefined} 
            onApply={handleAdvancedFilterApply} 
          />
        </div>
      </Header>

      <div className="flex flex-1 flex-col p-4 md:p-6 lg:p-8 gap-6 min-w-0">
        
        {/* Resumos Consolidados */}
        <div className="grid auto-rows-min gap-4 grid-cols-1 sm:grid-cols-2 max-w-4xl">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Mensagens Consolidadas
              </CardDescription>
              <CardTitle className="text-3xl">
                {loading ? <Skeleton className="h-8 w-24" /> : totalMessages}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                Média de Mensagens/Mês
              </CardDescription>
              <CardTitle className="text-3xl">
                {loading ? (
                  <Skeleton className="h-8 w-20" />
                ) : messages.length > 0 ? (
                  (totalMessages / getMonthsWithMessagesCount()).toFixed(1)
                ) : (
                  "0.0"
                )}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Toolbar de Controle */}
        <div className="flex items-center justify-between gap-4 bg-muted/30 p-4 rounded-xl border">
          <div>
            <h3 className="text-lg font-bold tracking-tight">Mensagens Unificadas</h3>
            <p className="text-xs text-muted-foreground hidden sm:block">Gerenciamento centralizado de conversas e mensagens geradas no tráfego pago.</p>
          </div>

          <div className="shrink-0">
            <Button onClick={handleOpenAdd} className="h-9 gap-2 shadow-sm font-semibold">
              <Plus className="h-4 w-4" />
              <span>Registrar Mensagem</span>
            </Button>
          </div>
        </div>

        {/* Seção da Tabela */}
        <div>
          <div className="mb-4">
            <h3 className="text-xl font-bold tracking-tight">Registro Consolidado de Mensagens</h3>
            <p className="text-xs text-muted-foreground">
              Histórico unificado de conversas iniciadas a partir das campanhas integradas.
            </p>
          </div>

          <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-center w-24">ID</TableHead>
                  <TableHead>Período da Mensagem</TableHead>
                  <TableHead className="text-right">Quantidade de Mensagens</TableHead>
                  <TableHead className="text-center w-36">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      <div className="flex flex-col items-center justify-center space-y-2 py-4">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Carregando registros unificados de mensagens...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : messages.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center py-6">
                        <CalendarIcon className="h-10 w-10 text-muted-foreground/50 mb-2" />
                        <p className="font-semibold text-base">Nenhuma mensagem registrada neste período</p>
                        <p className="text-xs">Cadastre novos registros unificados clicando no botão &quot;Registrar Mensagem&quot;.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  messages.map((message) => (
                    <TableRow key={message.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="text-center font-mono font-medium text-muted-foreground">
                        #{message.id}
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatPeriodDisplay(message)}
                      </TableCell>
                      <TableCell className="text-right font-black text-indigo-600 dark:text-indigo-400 pr-8 text-base">
                        {message.quantity}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-center items-center gap-2">
                          <Button
                             size="icon"
                             variant="outline"
                             className="h-8 w-8 text-muted-foreground hover:text-foreground"
                             onClick={() => handleOpenEdit(message)}
                             title="Editar registro"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                             size="icon"
                             variant="outline"
                             className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                             onClick={() => handleOpenDelete(message)}
                             title="Excluir registro"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Gráfico Mensal */}
        <div className="mt-4">
          <MonthlyStatsChart 
            data={chartData} 
            title="Evolução Mensal de Mensagens" 
            description="Acompanhamento do volume de mensagens geradas ao longo dos meses."
            loading={loading}
            color="#4f46e5"
            dataLabel="Mensagens"
          />
        </div>

        {/* Dialog de Adicionar / Editar */}
        <Dialog open={isAddEditOpen} onOpenChange={setIsAddEditOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <span>{selectedMessage ? "Editar Registro de Mensagem" : "Registrar Nova Mensagem"}</span>
              </DialogTitle>
              <DialogDescription>
                {selectedMessage
                  ? "Altere os dados do registro de mensagem consolidada abaixo e clique em Salvar."
                  : "Insira os dados de data e quantidade de mensagens iniciadas."}
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="start-date">Data Inicial</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        id="start-date"
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal text-sm",
                          !formStartDate && "text-muted-foreground",
                          errors.startDate && "border-destructive focus-visible:ring-destructive"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                        <span>{formStartDate ? format(formStartDate, "dd/MM/yyyy") : "Selecionar"}</span>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formStartDate}
                        onSelect={(date) => {
                          setFormStartDate(date);
                          if (errors.startDate) {
                            setErrors((prev) => ({ ...prev, startDate: undefined }));
                          }
                        }}
                        locale={ptBR}
                      />
                    </PopoverContent>
                  </Popover>
                  {errors.startDate && (
                    <p className="text-xs text-destructive flex items-center gap-1.5 mt-1 font-medium">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                      {errors.startDate}
                    </p>
                  )}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="end-date">Data Final</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        id="end-date"
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal text-sm",
                          !formEndDate && "text-muted-foreground",
                          errors.endDate && "border-destructive focus-visible:ring-destructive"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                        <span>{formEndDate ? format(formEndDate, "dd/MM/yyyy") : "Selecionar"}</span>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formEndDate}
                        onSelect={(date) => {
                          setFormEndDate(date);
                          if (errors.endDate) {
                            setErrors((prev) => ({ ...prev, endDate: undefined }));
                          }
                        }}
                        locale={ptBR}
                      />
                    </PopoverContent>
                  </Popover>
                  {errors.endDate && (
                    <p className="text-xs text-destructive flex items-center gap-1.5 mt-1 font-medium">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                      {errors.endDate}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="message-quantity">Quantidade de Mensagens</Label>
                <Input
                  id="message-quantity"
                  type="number"
                  min="0"
                  placeholder="Ex: 10"
                  value={formQuantity}
                  onChange={handleQuantityChange}
                  className={errors.quantity ? "border-destructive focus-visible:ring-destructive text-sm" : "text-sm"}
                />
                {errors.quantity && (
                  <p className="text-xs text-destructive flex items-center gap-1.5 mt-1 font-medium">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                    {errors.quantity}
                  </p>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsAddEditOpen(false)}
                disabled={isSaving}
              >
                Cancelar
              </Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog de Confirmação de Exclusão */}
        <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <div className="flex items-center gap-2 text-destructive mb-1">
                <AlertTriangle className="h-5 w-5 animate-bounce" />
                <DialogTitle>Excluir Registro de Mensagem</DialogTitle>
              </div>
              <DialogDescription className="pt-2 text-sm">
                Você está prestes a excluir permanentemente o registro de mensagem consolidada de{" "}
                <span className="font-semibold text-foreground">
                  {selectedMessage?.startDate ? formatDateLabel(selectedMessage) : ""}
                </span>{" "}
                com o total de{" "}
                <span className="font-semibold text-foreground">
                  {selectedMessage?.quantity} mensagens
                </span>
                .
              </DialogDescription>
              <p className="text-[11px] text-muted-foreground pt-1.5 font-semibold">
                Esta ação é irreversível e removerá permanentemente os registros do banco de dados.
              </p>
            </DialogHeader>
            <DialogFooter className="pt-4">
              <Button
                variant="outline"
                onClick={() => setIsDeleteOpen(false)}
                disabled={isDeleting}
              >
                Cancelar
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
              >
                {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Excluir Registro
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
