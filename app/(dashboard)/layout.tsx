import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider className="bg-sidebar">
        <AppSidebar />
        <SidebarInset className="overflow-hidden md:peer-data-[variant=inset]:min-h-[calc(100svh-1rem)] relative">
            {/* Padrão Dot Matrix para Light Mode */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-[0.3] dark:opacity-0 mix-blend-multiply transition-opacity duration-500"
              style={{ 
                backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)', 
                backgroundSize: '24px 24px' 
              }} 
            />
            
            {/* Padrão Dot Matrix para Dark Mode */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-0 dark:opacity-[0.15] transition-opacity duration-500"
              style={{ 
                backgroundImage: 'radial-gradient(#52525b 1px, transparent 1px)', 
                backgroundSize: '24px 24px' 
              }} 
            />

            {/* Mesh Glows - Gradientes abstratos imersivos de fundo */}
            <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-blue-500/5 dark:hidden blur-[120px] pointer-events-none transition-all duration-500" />
            <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full bg-blue-600/5 dark:hidden blur-[120px] pointer-events-none transition-all duration-500" />
            <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-blue-500/3 dark:hidden blur-[100px] pointer-events-none transition-all duration-500" />

            {/* Main Content Area */}
            <div className="relative z-10 flex flex-col flex-1 w-full">
              <div className="bg-blue-600/10 border-b border-blue-500/20 px-4 py-1.5 text-center text-xs font-medium text-blue-700 dark:text-blue-300">
                Ambiente de Demonstração Interativa — Dados fictícios simulando a API Spring Boot (Meta Ads, Google Ads, Vendas e Mensagens).
              </div>
              {children}
            </div>
        </SidebarInset>
    </SidebarProvider>
  );
}
