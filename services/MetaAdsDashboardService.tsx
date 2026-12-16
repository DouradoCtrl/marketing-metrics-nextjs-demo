import { apiFetch } from "./api";
import { format } from "date-fns";

export interface DateRangeRequest {
  date_start?: string;
  date_stop?: string;
}

export interface Cursors {
  before?: string;
  after?: string;
}

export interface Paging {
  cursors?: Cursors;
  next?: string;
  previous?: string;
}

export interface Insight {
  clicks?: number;
  impressions?: number;
  cpc?: number;
  spend?: number;
  ctr?: number;
  cpm?: number;
  messagingConversationStarted7d?: number;
  linkClick?: number;
  date_start?: string;
  date_stop?: string;
}

export interface CampaignInsightsWrapper {
  data: Insight[];
  paging?: Paging;
}

export interface Campaign {
  id: string;
  name: string;
  effective_status: string;
  insights?: CampaignInsightsWrapper;
}

export interface AccountInsightsResponse {
  data: Insight[];
  paging?: Paging;
}

export interface CampaignListResponse {
  data: Campaign[];
  paging?: Paging;
}

export async function fetchAccountInsights(
  dateRange: DateRangeRequest,
  accessToken: string,
  timeIncrement?: string
): Promise<AccountInsightsResponse> {
  let query = "";
  if (timeIncrement) {
    query = `?timeIncrement=${timeIncrement}`;
  }
  const response = await apiFetch(`/meta-ads/dashboard${query}`, {
    method: "POST",
    accessToken,
    body: dateRange,
  });
  return response?.data || { data: [] };
}

export async function fetchMetaCampaigns(
  dateRange: DateRangeRequest,
  accessToken: string,
  params?: { limit?: number; after?: string; before?: string }
): Promise<CampaignListResponse> {
  let query = "";
  if (params) {
    const searchParams = new URLSearchParams();
    if (params.limit !== undefined) searchParams.append("limit", String(params.limit));
    if (params.after) searchParams.append("after", params.after);
    if (params.before) searchParams.append("before", params.before);
    const queryString = searchParams.toString();
    if (queryString) query = `?${queryString}`;
  }

  const response = await apiFetch(`/meta-ads/dashboard/campaign${query}`, {
    method: "POST",
    accessToken,
    body: dateRange,
  });
  return response?.data || { data: [] };
}

export async function fetchMetaCampaignInsights(
  campaignId: string,
  dateRange: DateRangeRequest,
  accessToken: string,
  params?: { limit?: number; after?: string; before?: string }
): Promise<CampaignInsightsWrapper> {
  let query = "";
  if (params) {
    const searchParams = new URLSearchParams();
    if (params.limit !== undefined) searchParams.append("limit", String(params.limit));
    if (params.after) searchParams.append("after", params.after);
    if (params.before) searchParams.append("before", params.before);
    const queryString = searchParams.toString();
    if (queryString) query = `?${queryString}`;
  }

  const response = await apiFetch(`/meta-ads/dashboard/campaign/${campaignId}${query}`, {
    method: "POST",
    accessToken,
    body: dateRange,
  });
  return response?.data || { data: [] };
}

export async function fetchMetaCampaignKpi(
  campaignId: string,
  dateRange: DateRangeRequest,
  accessToken: string
): Promise<CampaignInsightsWrapper> {
  const response = await apiFetch(`/meta-ads/dashboard/campaign/${campaignId}/kpi`, {
    method: "POST",
    accessToken,
    body: dateRange,
  });
  return response?.data || { data: [] };
}

export async function fetchMetaCampaignInfo(id: string, accessToken: string): Promise<Campaign | null> {
  try {
    const dateRange = {
      date_start: "2023-04-28",
      date_stop: format(new Date(), "yyyy-MM-dd")
    };
    const response = await fetchMetaCampaigns(dateRange, accessToken, { limit: 150 });
    const campaign = response.data?.find(c => c.id === id);
    return campaign || null;
  } catch (error) {
    console.error("Erro ao buscar informações da campanha Meta Ads:", error);
    return null;
  }
}

export async function fetchMetaCombinedMetrics(
  id: string,
  startDate: Date | null,
  endDate: Date | null,
  accessToken: string,
  params?: { limit?: number; after?: string; before?: string }
): Promise<{ data: Record<string, unknown>[]; paging?: Paging }> {
  const startStr = startDate ? format(startDate, "yyyy-MM-dd") : "2023-04-28";
  const endStr = endDate ? format(endDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd");

  const dateRange = {
    date_start: startStr,
    date_stop: endStr
  };

  let metaInsights: CampaignInsightsWrapper = { data: [] };

  try {
    metaInsights = await fetchMetaCampaignInsights(id, dateRange, accessToken, params);
  } catch (error) {
    console.error("Erro ao buscar insights da campanha Meta Ads:", error);
  }

  const insightsList = metaInsights.data || [];

  const combinedData = insightsList.map((insight: Insight) => {
    const monthKey = insight.date_start ? insight.date_start.substring(0, 7) : "";

    return {
      month: monthKey,
      impressions: Number(insight.impressions || 0),
      clicks: Number(insight.clicks || 0),
      costMicros: Number(insight.spend || 0) * 1000000,
      messagingConversationStarted7d: insight.messagingConversationStarted7d !== undefined ? Number(insight.messagingConversationStarted7d) : undefined,
      linkClick: insight.linkClick !== undefined ? Number(insight.linkClick) : undefined
    };
  });

  return {
    data: combinedData,
    paging: metaInsights.paging
  };
}


