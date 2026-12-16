"use client";

import * as React from "react";
import { useSession } from "next-auth/react";

import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import { SidebarHeaderLogo } from "@/components/SidebarHeaderLogo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar";

import {
  PieChartIcon,
  UsersRound,
  LayoutDashboard,
  ChartColumnBig,
  KeyRound,
  Coins,
  MessageSquare,
} from "lucide-react";

const data = {
  dashboards: {
    label: "Dashboards",
    items: [
      {
        title: "Geral",
        url: "/",
        icon: <LayoutDashboard />,
      },
      {
        title: "Google Ads",
        url: "/google-ads",
        icon: <PieChartIcon />,
      },
      {
        title: "Meta Ads",
        url: "/meta-ads",
        icon: <ChartColumnBig />,
      },
      {
        title: "Vendas",
        url: "/sales",
        icon: <Coins />,
      },
      {
        title: "Mensagens",
        url: "/messages",
        icon: <MessageSquare />,
      },
    ],
  },
  management: {
    label: "Administração",
    items: [
      {
        title: "Gerenciamento de Usuários",
        url: "/users-management",
        icon: <UsersRound />,
      },
      {
        title: "Token e Credenciais",
        url: "/token-and-credentials",
        icon: <KeyRound />,
      },
    ],
  },
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <Sidebar collapsible="icon" variant="inset" {...props}>
      <SidebarHeader>
        <SidebarHeaderLogo />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.dashboards.items} label={data.dashboards.label} />
      </SidebarContent>
      <SidebarFooter>
        {isAdmin && (
          <>
            <NavMain
              items={data.management.items}
              label={data.management.label}
            />
            <SidebarSeparator />
          </>
        )}
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
