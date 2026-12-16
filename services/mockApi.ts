import type { ApiResponse } from "./api";

const DEMO_LATENCY_MS = 180;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// ============================================================================
// BASE MOCK DATA (Fictional ISP / SaaS Company: Nexa Fibra)
// ============================================================================

interface MockUser {
  id: string;
  username: string;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
  enabled: boolean;
}

interface MockPeriodRecord {
  id: number;
  startDate: string;
  endDate: string;
  quantity: number;
}

let mockUsers: MockUser[] = [
  {
    id: "usr-001",
    username: "samuel.demo",
    name: "Samuel Dourado",
    email: "demo@marketingmetrics.dev",
    role: "ADMIN",
    enabled: true,
  },
  {
    id: "usr-002",
    username: "ana.gestora",
    name: "Ana Paula Mendes",
    email: "ana.mendes@nexafibra.demo",
    role: "ADMIN",
    enabled: true,
  },
  {
    id: "usr-003",
    username: "carlos.trafego",
    name: "Carlos Eduardo Lima",
    email: "carlos.lima@nexafibra.demo",
    role: "USER",
    enabled: true,
  },
  {
    id: "usr-004",
    username: "juliana.bi",
    name: "Juliana Ferreira",
    email: "juliana.ferreira@nexafibra.demo",
    role: "USER",
    enabled: false,
  },
];

let mockSales: MockPeriodRecord[] = [
  { id: 1, startDate: "2025-07-01", endDate: "2025-07-31", quantity: 142 },
  { id: 2, startDate: "2025-08-01", endDate: "2025-08-31", quantity: 168 },
  { id: 3, startDate: "2025-09-01", endDate: "2025-09-30", quantity: 185 },
  { id: 4, startDate: "2025-10-01", endDate: "2025-10-31", quantity: 210 },
  { id: 5, startDate: "2025-11-01", endDate: "2025-11-30", quantity: 264 },
  { id: 6, startDate: "2025-12-01", endDate: "2025-12-31", quantity: 295 },
  { id: 7, startDate: "2026-01-01", endDate: "2026-01-31", quantity: 238 },
  { id: 8, startDate: "2026-02-01", endDate: "2026-02-28", quantity: 254 },
  { id: 9, startDate: "2026-03-01", endDate: "2026-03-31", quantity: 289 },
  { id: 10, startDate: "2026-04-01", endDate: "2026-04-30", quantity: 312 },
  { id: 11, startDate: "2026-05-01", endDate: "2026-05-31", quantity: 328 },
  { id: 12, startDate: "2026-06-01", endDate: "2026-06-30", quantity: 345 },
];

let mockMessages: MockPeriodRecord[] = [
  { id: 1, startDate: "2025-07-01", endDate: "2025-07-31", quantity: 1120 },
  { id: 2, startDate: "2025-08-01", endDate: "2025-08-31", quantity: 1290 },
  { id: 3, startDate: "2025-09-01", endDate: "2025-09-30", quantity: 1410 },
  { id: 4, startDate: "2025-10-01", endDate: "2025-10-31", quantity: 1580 },
  { id: 5, startDate: "2025-11-01", endDate: "2025-11-30", quantity: 1960 },
  { id: 6, startDate: "2025-12-01", endDate: "2025-12-31", quantity: 2140 },
  { id: 7, startDate: "2026-01-01", endDate: "2026-01-31", quantity: 1750 },
  { id: 8, startDate: "2026-02-01", endDate: "2026-02-28", quantity: 1890 },
  { id: 9, startDate: "2026-03-01", endDate: "2026-03-31", quantity: 2080 },
  { id: 10, startDate: "2026-04-01", endDate: "2026-04-30", quantity: 2260 },
  { id: 11, startDate: "2026-05-01", endDate: "2026-05-31", quantity: 2390 },
  { id: 12, startDate: "2026-06-01", endDate: "2026-06-30", quantity: 2510 },
];

let mockGoogleCredential: Record<string, any> | null = {
  id: 1,
  clientId: "demo-google-client-id-849201.apps.googleusercontent.com",
  clientSecret: "GOCSPX-demo-secret-masked-value",
  developerToken: "DEV-TOKEN-DEMO-992817",
  refreshToken: "1//04demo-refresh-token-value",
  customerId: "482-910-3341",
  loginCustomerId: "719-204-8820",
  updatedAt: "2026-06-01T14:30:00Z",
};

let mockMetaCredential: Record<string, any> | null = {
  id: 1,
  clientId: "109482736451920",
  clientSecret: "demo-meta-app-secret-masked",
  accessToken: "EAAGm0PX4ZCpsBA-DEMO-TOKEN-VALUE",
  actId: "act_38472910485",
  expiresAt: "2026-12-31T23:59:59Z",
  updatedAt: "2026-06-01T14:35:00Z",
};

const GOOGLE_CAMPAIGNS = [
  {
    id: "2104891201",
    name: "[SEARCH] Fibra Óptica Residencial — Alta Conversão",
    status: "ENABLED",
    baseClicks: 6840,
    baseImpressions: 118500,
    baseCostBrl: 4820.5,
  },
  {
    id: "2104891202",
    name: "[PMAX] Planos 600MB + Wi-Fi 6 — Regional",
    status: "ENABLED",
    baseClicks: 5420,
    baseImpressions: 164200,
    baseCostBrl: 3690.0,
  },
  {
    id: "2104891203",
    name: "[SEARCH] Internet Empresarial Link Dedicado B2B",
    status: "ENABLED",
    baseClicks: 2190,
    baseImpressions: 42800,
    baseCostBrl: 2940.75,
  },
  {
    id: "2104891204",
    name: "[DISPLAY] Remarketing Visitantes Checkout",
    status: "ENABLED",
    baseClicks: 3150,
    baseImpressions: 215400,
    baseCostBrl: 1480.2,
  },
  {
    id: "2104891205",
    name: "[SEARCH] Campanha Sazonal Black Friday",
    status: "PAUSED",
    baseClicks: 4210,
    baseImpressions: 89300,
    baseCostBrl: 2150.0,
  },
  {
    id: "2104891206",
    name: "[YOUTUBE] Institucional Velocidade Real",
    status: "PAUSED",
    baseClicks: 1380,
    baseImpressions: 132000,
    baseCostBrl: 1120.4,
  },
];

const META_CAMPAIGNS = [
  {
    id: "120214890101",
    name: "[WPP] Captação Leads WhatsApp — Planos 500MB",
    effective_status: "ACTIVE",
    baseClicks: 14820,
    baseLinkClicks: 11240,
    baseImpressions: 428900,
    baseSpend: 6840.5,
    baseMessages: 3120,
  },
  {
    id: "120214890102",
    name: "[CONV] Oferta Instalação Grátis — Feed & Reels",
    effective_status: "ACTIVE",
    baseClicks: 11390,
    baseLinkClicks: 8910,
    baseImpressions: 365400,
    baseSpend: 5420.0,
    baseMessages: 2480,
  },
  {
    id: "120214890103",
    name: "[WPP] Bairros Novos — Expansão Rede FTTH",
    effective_status: "ACTIVE",
    baseClicks: 8940,
    baseLinkClicks: 6780,
    baseImpressions: 284100,
    baseSpend: 4190.8,
    baseMessages: 1940,
  },
  {
    id: "120214890104",
    name: "[RMKT] Engajamento Instagram 30D + Oferta Relâmpago",
    effective_status: "ACTIVE",
    baseClicks: 6250,
    baseLinkClicks: 4820,
    baseImpressions: 198600,
    baseSpend: 2650.25,
    baseMessages: 1310,
  },
  {
    id: "120214890105",
    name: "[B2B] Internet Corporativa & IP Fixo",
    effective_status: "ACTIVE",
    baseClicks: 3410,
    baseLinkClicks: 2640,
    baseImpressions: 112300,
    baseSpend: 2180.0,
    baseMessages: 620,
  },
  {
    id: "120214890106",
    name: "[ALCANCE] Branding Regional — Vídeo 15s",
    effective_status: "PAUSED",
    baseClicks: 4920,
    baseLinkClicks: 3100,
    baseImpressions: 310500,
    baseSpend: 1840.9,
    baseMessages: 410,
  },
  {
    id: "120214890107",
    name: "[WPP] Promoção Dia do Consumidor",
    effective_status: "PAUSED",
    baseClicks: 5830,
    baseLinkClicks: 4410,
    baseImpressions: 176200,
    baseSpend: 2390.4,
    baseMessages: 1180,
  },
];

// ============================================================================
// DATE & SCALING HELPERS
// ============================================================================

function getDateScaleFactor(startStr?: string | null, endStr?: string | null): number {
  if (!startStr || !endStr) return 1;
  const start = new Date(startStr);
  const end = new Date(endStr);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return 1;
  const diffDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  // Base dataset represents ~365 days; scale smoothly between 0.08 and 1.35
  return Math.max(0.08, Math.min(1.35, diffDays / 365));
}

function generateMonthKeys(startStr?: string | null, endStr?: string | null): string[] {
  const end = endStr ? new Date(endStr) : new Date("2026-06-30");
  const start = startStr ? new Date(startStr) : new Date("2025-07-01");

  const safeStart = isNaN(start.getTime()) ? new Date("2025-07-01") : start;
  const safeEnd = isNaN(end.getTime()) ? new Date("2026-06-30") : end;

  const months: string[] = [];
  const cursor = new Date(safeStart.getFullYear(), safeStart.getMonth(), 1);
  const endMonth = new Date(safeEnd.getFullYear(), safeEnd.getMonth(), 1);

  let guard = 0;
  while (cursor <= endMonth && guard < 24) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, "0");
    months.push(`${y}-${m}-01`);
    cursor.setMonth(cursor.getMonth() + 1);
    guard++;
  }

  // Keep at most the latest 12 months so charts stay super legible
  return months.slice(-12);
}

function seededWave(index: number, seed: number): number {
  const raw = Math.sin((index + 1) * 0.85 + seed) * 0.18 + 1 + index * 0.025;
  return Math.max(0.65, raw);
}

function filterRecordsByPeriod(records: MockPeriodRecord[], startDate?: string | null, endDate?: string | null) {
  if (!startDate || !endDate) return records;
  return records.filter((r) => r.endDate >= startDate && r.startDate <= endDate);
}

function buildMonthlyStats(records: MockPeriodRecord[], startDate?: string | null, endDate?: string | null) {
  const filtered = filterRecordsByPeriod(records, startDate, endDate);
  const grouped = new Map<string, number>();

  for (const r of filtered) {
    const key = r.startDate.substring(0, 7);
    grouped.set(key, (grouped.get(key) || 0) + r.quantity);
  }

  return Array.from(grouped.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, quantity]) => ({ month, quantity }));
}

// ============================================================================
// MAIN MOCK ROUTER
// ============================================================================

export async function handleMockApiFetch(
  endpoint: string,
  options: { method?: string; body?: any } = {}
): Promise<ApiResponse<any>> {
  await delay(DEMO_LATENCY_MS);

  const method = (options.method || "GET").toUpperCase();
  const [rawPath, queryString] = endpoint.split("?");
  const path = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  const params = new URLSearchParams(queryString || "");
  const body = options.body || {};

  // ---- AUTH ----
  if (path === "/auth/login" && method === "POST") {
    const requestedEmail = String(body.email || "").trim().toLowerCase();
    const foundUser =
      mockUsers.find((u) => u.email.toLowerCase() === requestedEmail) || mockUsers[0];

    return {
      status: "success",
      message: "Login realizado com sucesso (Modo Demonstração).",
      data: {
        token: "demo-jwt-token-marketing-metrics-2026",
        user: foundUser,
      },
    };
  }

  if (path === "/auth/register" && method === "POST") {
    const newUser: MockUser = {
      id: `usr-${Date.now()}`,
      username: body.username || `user.${mockUsers.length + 1}`,
      name: body.name || "Novo Usuário Demo",
      email: body.email || `usuario${mockUsers.length + 1}@nexafibra.demo`,
      role: body.role === "ADMIN" ? "ADMIN" : "USER",
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : true,
    };
    mockUsers = [...mockUsers, newUser];
    return {
      status: "success",
      message: "Usuário criado com sucesso (Modo Demo).",
      data: newUser,
    };
  }

  // ---- DASHBOARD OVERVIEW ----
  if (path === "/dashboard/resume" && method === "GET") {
    const scale = getDateScaleFactor(params.get("startDate"), params.get("endDate"));
    const metaImpressions = Math.round(1876000 * scale);
    const metaConversations = Math.round(11060 * scale);
    const googleImpressions = Math.round(762200 * scale);
    const googleConversions = Math.round(2840 * scale);
    const allConversations = Math.round(13900 * scale);
    const salesCompleted = Math.round(2480 * scale);
    const conversionRate =
      allConversations > 0 ? Number(((salesCompleted / allConversations) * 100).toFixed(2)) : 0;

    return {
      status: "success",
      message: "Resumo consolidado carregado.",
      data: {
        metaImpressions,
        metaConversations,
        googleImpressions,
        googleConversions,
        allConversations,
        salesCompleted,
        conversionRate,
      },
    };
  }

  if (path === "/dashboard/spend" && method === "GET") {
    const scale = getDateScaleFactor(params.get("startDate"), params.get("endDate"));
    const googleAdsSpend = Number((16201.85 * scale).toFixed(2));
    const metaAdsSpend = Number((25512.85 * scale).toFixed(2));
    const totalSpend = Number((googleAdsSpend + metaAdsSpend).toFixed(2));

    return {
      status: "success",
      message: "Resumo de investimento carregado.",
      data: {
        googleAdsSpend,
        metaAdsSpend,
        totalSpend,
      },
    };
  }

  // ---- GOOGLE ADS ----
  if (path === "/google-ads/campaigns" && method === "GET") {
    const scale = getDateScaleFactor(params.get("startDate"), params.get("endDate"));
    const results = GOOGLE_CAMPAIGNS.map((c) => {
      const clicks = Math.round(c.baseClicks * scale);
      const impressions = Math.round(c.baseImpressions * scale);
      const costMicros = Math.round(c.baseCostBrl * scale * 1_000_000);
      const averageCpc = clicks > 0 ? Math.round(costMicros / clicks) : 0;
      return {
        campaign: {
          resourceName: `customers/4829103341/campaigns/${c.id}`,
          id: c.id,
          name: c.name,
          status: c.status,
        },
        metrics: {
          clicks,
          impressions,
          costMicros,
          averageCpc,
        },
      };
    });

    return {
      status: "success",
      message: "Campanhas Google Ads carregadas.",
      data: { results },
    };
  }

  if (path === "/google-ads/metrics/general" && method === "GET") {
    const scale = getDateScaleFactor(params.get("startDate"), params.get("endDate"));
    const totalClicks = Math.round(
      GOOGLE_CAMPAIGNS.reduce((acc, c) => acc + c.baseClicks, 0) * scale
    );
    const totalImpressions = Math.round(
      GOOGLE_CAMPAIGNS.reduce((acc, c) => acc + c.baseImpressions, 0) * scale
    );
    const totalCostMicros = Math.round(
      GOOGLE_CAMPAIGNS.reduce((acc, c) => acc + c.baseCostBrl, 0) * scale * 1_000_000
    );
    const averageCpc = totalClicks > 0 ? Math.round(totalCostMicros / totalClicks) : 0;

    return {
      status: "success",
      message: "Métricas gerais Google Ads carregadas.",
      data: {
        results: [
          {
            metrics: {
              clicks: totalClicks,
              impressions: totalImpressions,
              costMicros: totalCostMicros,
              averageCpc,
            },
          },
        ],
      },
    };
  }

  if (path === "/google-ads/metrics/monthly" && method === "GET") {
    const months = generateMonthKeys(params.get("startDate"), params.get("endDate"));
    const results = months.map((month, idx) => {
      const wave = seededWave(idx, 1.3);
      const clicks = Math.round(1920 * wave);
      const impressions = Math.round(63500 * wave);
      const costMicros = Math.round(1350 * wave * 1_000_000);
      const averageCpc = Math.round(costMicros / clicks);
      return {
        segments: { month },
        metrics: { clicks, impressions, costMicros, averageCpc },
      };
    });

    return {
      status: "success",
      message: "Métricas mensais Google Ads carregadas.",
      data: { results },
    };
  }

  const googleCampaignMetricsMatch = path.match(/^\/google-ads\/campaigns\/([^/]+)\/metrics\/combined$/);
  if (googleCampaignMetricsMatch && method === "GET") {
    const campaignId = googleCampaignMetricsMatch[1];
    const campaignIdx = Math.max(0, GOOGLE_CAMPAIGNS.findIndex((c) => c.id === campaignId));
    const campaign = GOOGLE_CAMPAIGNS[campaignIdx] || GOOGLE_CAMPAIGNS[0];
    const months = generateMonthKeys(params.get("startDate"), params.get("endDate"));

    const results = months.map((month, idx) => {
      const wave = seededWave(idx, campaignIdx + 0.7);
      const clicks = Math.round((campaign.baseClicks / 12) * wave);
      const impressions = Math.round((campaign.baseImpressions / 12) * wave);
      const costMicros = Math.round((campaign.baseCostBrl / 12) * wave * 1_000_000);
      return {
        segments: { month },
        metrics: { clicks, impressions, costMicros },
      };
    });

    return {
      status: "success",
      message: "Métricas combinadas da campanha carregadas.",
      data: { results },
    };
  }

  const googleCampaignInfoMatch = path.match(/^\/google-ads\/campaigns\/([^/]+)$/);
  if (googleCampaignInfoMatch && method === "GET") {
    const campaignId = googleCampaignInfoMatch[1];
    const found = GOOGLE_CAMPAIGNS.find((c) => c.id === campaignId) || GOOGLE_CAMPAIGNS[0];

    return {
      status: "success",
      message: "Detalhes da campanha carregados.",
      data: {
        results: [
          {
            campaign: {
              resourceName: `customers/4829103341/campaigns/${found.id}`,
              id: found.id,
              name: found.name,
              status: found.status,
            },
          },
        ],
      },
    };
  }

  // ---- META ADS ----
  if (path === "/meta-ads/dashboard" && method === "POST") {
    const timeIncrement = params.get("timeIncrement");
    const dateStart = body.date_start || "2025-07-01";
    const dateStop = body.date_stop || "2026-06-30";

    if (timeIncrement === "monthly") {
      const months = generateMonthKeys(dateStart, dateStop);
      const data = months.map((month, idx) => {
        const wave = seededWave(idx, 2.4);
        const clicks = Math.round(4620 * wave);
        const linkClick = Math.round(clicks * 0.76);
        const impressions = Math.round(156000 * wave);
        const spend = Number((2120 * wave).toFixed(2));
        const cpc = Number((spend / clicks).toFixed(2));
        const ctr = Number(((clicks / impressions) * 100).toFixed(2));
        const cpm = Number(((spend / impressions) * 1000).toFixed(2));
        const messagingConversationStarted7d = Math.round(920 * wave);
        return {
          clicks,
          linkClick,
          impressions,
          spend,
          cpc,
          ctr,
          cpm,
          messagingConversationStarted7d,
          date_start: month,
          date_stop: month,
        };
      });
      return {
        status: "success",
        message: "Insights mensais Meta Ads carregados.",
        data: { data },
      };
    }

    const scale = getDateScaleFactor(dateStart, dateStop);
    const clicks = Math.round(META_CAMPAIGNS.reduce((a, c) => a + c.baseClicks, 0) * scale);
    const linkClick = Math.round(META_CAMPAIGNS.reduce((a, c) => a + c.baseLinkClicks, 0) * scale);
    const impressions = Math.round(META_CAMPAIGNS.reduce((a, c) => a + c.baseImpressions, 0) * scale);
    const spend = Number((META_CAMPAIGNS.reduce((a, c) => a + c.baseSpend, 0) * scale).toFixed(2));
    const messagingConversationStarted7d = Math.round(
      META_CAMPAIGNS.reduce((a, c) => a + c.baseMessages, 0) * scale
    );

    return {
      status: "success",
      message: "Insights gerais Meta Ads carregados.",
      data: {
        data: [
          {
            clicks,
            linkClick,
            impressions,
            spend,
            cpc: clicks > 0 ? Number((spend / clicks).toFixed(2)) : 0,
            ctr: impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0,
            cpm: impressions > 0 ? Number(((spend / impressions) * 1000).toFixed(2)) : 0,
            messagingConversationStarted7d,
            date_start: dateStart,
            date_stop: dateStop,
          },
        ],
      },
    };
  }

  if (path === "/meta-ads/dashboard/campaign" && method === "POST") {
    const scale = getDateScaleFactor(body.date_start, body.date_stop);
    const limit = Number(params.get("limit") || 25);

    const data = META_CAMPAIGNS.slice(0, limit).map((c) => {
      const clicks = Math.round(c.baseClicks * scale);
      const linkClick = Math.round(c.baseLinkClicks * scale);
      const impressions = Math.round(c.baseImpressions * scale);
      const spend = Number((c.baseSpend * scale).toFixed(2));
      const messagingConversationStarted7d = Math.round(c.baseMessages * scale);

      return {
        id: c.id,
        name: c.name,
        effective_status: c.effective_status,
        insights: {
          data: [
            {
              clicks,
              linkClick,
              impressions,
              spend,
              cpc: clicks > 0 ? Number((spend / clicks).toFixed(2)) : 0,
              ctr: impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0,
              cpm: impressions > 0 ? Number(((spend / impressions) * 1000).toFixed(2)) : 0,
              messagingConversationStarted7d,
              date_start: body.date_start || "2025-07-01",
              date_stop: body.date_stop || "2026-06-30",
            },
          ],
        },
      };
    });

    return {
      status: "success",
      message: "Campanhas Meta Ads carregadas.",
      data: { data, paging: {} },
    };
  }

  const metaKpiMatch = path.match(/^\/meta-ads\/dashboard\/campaign\/([^/]+)\/kpi$/);
  if (metaKpiMatch && method === "POST") {
    const campaignId = metaKpiMatch[1];
    const found = META_CAMPAIGNS.find((c) => c.id === campaignId) || META_CAMPAIGNS[0];
    const scale = getDateScaleFactor(body.date_start, body.date_stop);
    const clicks = Math.round(found.baseClicks * scale);
    const linkClick = Math.round(found.baseLinkClicks * scale);
    const impressions = Math.round(found.baseImpressions * scale);
    const spend = Number((found.baseSpend * scale).toFixed(2));

    return {
      status: "success",
      message: "KPIs da campanha Meta Ads carregados.",
      data: {
        data: [
          {
            clicks,
            linkClick,
            impressions,
            spend,
            cpc: clicks > 0 ? Number((spend / clicks).toFixed(2)) : 0,
            ctr: impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0,
            cpm: impressions > 0 ? Number(((spend / impressions) * 1000).toFixed(2)) : 0,
            messagingConversationStarted7d: Math.round(found.baseMessages * scale),
            date_start: body.date_start || "2025-07-01",
            date_stop: body.date_stop || "2026-06-30",
          },
        ],
      },
    };
  }

  const metaCampaignDetailMatch = path.match(/^\/meta-ads\/dashboard\/campaign\/([^/]+)$/);
  if (metaCampaignDetailMatch && method === "POST") {
    const campaignId = metaCampaignDetailMatch[1];
    const campaignIdx = Math.max(0, META_CAMPAIGNS.findIndex((c) => c.id === campaignId));
    const found = META_CAMPAIGNS[campaignIdx] || META_CAMPAIGNS[0];
    const months = generateMonthKeys(body.date_start, body.date_stop);

    const data = months.map((month, idx) => {
      const wave = seededWave(idx, campaignIdx + 1.1);
      const clicks = Math.round((found.baseClicks / 12) * wave);
      const linkClick = Math.round((found.baseLinkClicks / 12) * wave);
      const impressions = Math.round((found.baseImpressions / 12) * wave);
      const spend = Number(((found.baseSpend / 12) * wave).toFixed(2));
      return {
        clicks,
        linkClick,
        impressions,
        spend,
        cpc: clicks > 0 ? Number((spend / clicks).toFixed(2)) : 0,
        ctr: impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0,
        cpm: impressions > 0 ? Number(((spend / impressions) * 1000).toFixed(2)) : 0,
        messagingConversationStarted7d: Math.round((found.baseMessages / 12) * wave),
        date_start: month,
        date_stop: month,
      };
    });

    return {
      status: "success",
      message: "Insights mensais da campanha Meta Ads carregados.",
      data: { data, paging: {} },
    };
  }

  // ---- SALES ----
  if (path === "/sales" && method === "GET") {
    return { status: "success", message: "Vendas carregadas.", data: mockSales };
  }
  if (path === "/sales/filter" && method === "GET") {
    const filtered = filterRecordsByPeriod(mockSales, params.get("startDate"), params.get("endDate"));
    return { status: "success", message: "Vendas filtradas.", data: filtered };
  }
  if (path === "/sales/monthly-stats" && method === "GET") {
    const stats = buildMonthlyStats(mockSales, params.get("startDate"), params.get("endDate"));
    return { status: "success", message: "Estatísticas mensais de vendas.", data: stats };
  }
  if (path === "/sales" && method === "POST") {
    const nextId = mockSales.reduce((max, s) => Math.max(max, s.id), 0) + 1;
    const created: MockPeriodRecord = {
      id: nextId,
      startDate: body.startDate,
      endDate: body.endDate,
      quantity: Number(body.quantity || 0),
    };
    mockSales = [created, ...mockSales];
    return { status: "success", message: "Registro de venda criado (Modo Demo).", data: created };
  }
  const saleIdMatch = path.match(/^\/sales\/(\d+)$/);
  if (saleIdMatch) {
    const id = Number(saleIdMatch[1]);
    if (method === "GET") {
      const found = mockSales.find((s) => s.id === id) || null;
      return { status: "success", message: "Venda encontrada.", data: found };
    }
    if (method === "PUT") {
      mockSales = mockSales.map((s) => (s.id === id ? { ...s, ...body, id } : s));
      return { status: "success", message: "Registro de venda atualizado (Modo Demo).", data: mockSales.find((s) => s.id === id) };
    }
    if (method === "DELETE") {
      mockSales = mockSales.filter((s) => s.id !== id);
      return { status: "success", message: "Registro de venda removido (Modo Demo)." };
    }
  }

  // ---- MESSAGES ----
  if (path === "/messages" && method === "GET") {
    return { status: "success", message: "Mensagens carregadas.", data: mockMessages };
  }
  if (path === "/messages/filter" && method === "GET") {
    const filtered = filterRecordsByPeriod(mockMessages, params.get("startDate"), params.get("endDate"));
    return { status: "success", message: "Mensagens filtradas.", data: filtered };
  }
  if (path === "/messages/monthly-stats" && method === "GET") {
    const stats = buildMonthlyStats(mockMessages, params.get("startDate"), params.get("endDate"));
    return { status: "success", message: "Estatísticas mensais de mensagens.", data: stats };
  }
  if (path === "/messages" && method === "POST") {
    const nextId = mockMessages.reduce((max, m) => Math.max(max, m.id), 0) + 1;
    const created: MockPeriodRecord = {
      id: nextId,
      startDate: body.startDate,
      endDate: body.endDate,
      quantity: Number(body.quantity || 0),
    };
    mockMessages = [created, ...mockMessages];
    return { status: "success", message: "Registro de mensagem criado (Modo Demo).", data: created };
  }
  const messageIdMatch = path.match(/^\/messages\/(\d+)$/);
  if (messageIdMatch) {
    const id = Number(messageIdMatch[1]);
    if (method === "GET") {
      const found = mockMessages.find((m) => m.id === id) || null;
      return { status: "success", message: "Mensagem encontrada.", data: found };
    }
    if (method === "PUT") {
      mockMessages = mockMessages.map((m) => (m.id === id ? { ...m, ...body, id } : m));
      return { status: "success", message: "Registro de mensagem atualizado (Modo Demo).", data: mockMessages.find((m) => m.id === id) };
    }
    if (method === "DELETE") {
      mockMessages = mockMessages.filter((m) => m.id !== id);
      return { status: "success", message: "Registro de mensagem removido (Modo Demo)." };
    }
  }

  // ---- CREDENTIALS ----
  if (path === "/google-ads/credentials") {
    if (method === "GET") {
      return { status: "success", message: "Credenciais Google Ads carregadas.", data: mockGoogleCredential };
    }
    if (method === "POST") {
      mockGoogleCredential = {
        ...(mockGoogleCredential || { id: 1 }),
        ...body,
        updatedAt: new Date().toISOString(),
      };
      return { status: "success", message: "Credenciais Google Ads salvas (Modo Demo).", data: mockGoogleCredential };
    }
    if (method === "DELETE") {
      mockGoogleCredential = null;
      return { status: "success", message: "Credenciais Google Ads removidas (Modo Demo)." };
    }
  }

  if (path === "/meta-ads/credentials") {
    if (method === "GET") {
      return { status: "success", message: "Credenciais Meta Ads carregadas.", data: mockMetaCredential };
    }
    if (method === "POST") {
      mockMetaCredential = {
        ...(mockMetaCredential || { id: 1 }),
        ...body,
        updatedAt: new Date().toISOString(),
      };
      return { status: "success", message: "Credenciais Meta Ads salvas (Modo Demo).", data: mockMetaCredential };
    }
    if (method === "DELETE") {
      mockMetaCredential = null;
      return { status: "success", message: "Credenciais Meta Ads removidas (Modo Demo)." };
    }
  }

  // ---- USERS & PROFILE ----
  if (path === "/users/all" && method === "GET") {
    return { status: "success", message: "Usuários carregados.", data: mockUsers };
  }
  if (path === "/users/me" && method === "PUT") {
    mockUsers[0] = { ...mockUsers[0], ...body };
    return { status: "success", message: "Perfil atualizado com sucesso (Modo Demo).", data: mockUsers[0] };
  }
  if (path === "/users/me/password" && method === "PUT") {
    return { status: "success", message: "Senha atualizada com sucesso (Modo Demo)." };
  }
  const userIdMatch = path.match(/^\/users\/([^/]+)$/);
  if (userIdMatch) {
    const id = userIdMatch[1];
    if (method === "PUT") {
      mockUsers = mockUsers.map((u) => (u.id === id ? { ...u, ...body, id } : u));
      return { status: "success", message: "Usuário atualizado (Modo Demo).", data: mockUsers.find((u) => u.id === id) };
    }
    if (method === "DELETE") {
      mockUsers = mockUsers.filter((u) => u.id !== id);
      return { status: "success", message: "Usuário removido (Modo Demo)." };
    }
  }

  return {
    status: "success",
    message: `Mock fallback para ${method} ${path}`,
    data: null,
  };
}
