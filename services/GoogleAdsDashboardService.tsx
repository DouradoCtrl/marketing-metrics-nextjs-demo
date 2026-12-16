import { format } from "date-fns";
import { apiFetch } from "./api";

export async function fetchCampaignInfo(id: string, accessToken: string) {
    const data = await apiFetch(`/google-ads/campaigns/${id}`, {
        method: 'GET',
        accessToken
    });

    return data?.data?.results?.[0]?.campaign || null;
}

export interface GoogleAdsRow {
    segments: { month: string };
    metrics: { impressions?: number; clicks?: number; costMicros?: number; averageCpc?: number };
}

export async function fetchCombinedMetrics(id: string, startDate: Date | null, endDate: Date | null, accessToken: string) {
    const startStr = startDate ? format(startDate, "yyyy-MM-dd") : "2010-01-01";
    const endStr = endDate ? format(endDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd");

    const adsData = await apiFetch(`/google-ads/campaigns/${id}/metrics/combined?startDate=${startStr}&endDate=${endStr}`, {
        method: 'GET',
        accessToken
    });

    const googleResults = adsData?.data?.results || [];

    // Fazendo o mapeamento omitindo o dia do Google Ads
    return googleResults.map((adItem: GoogleAdsRow) => {
        // Transforma "2025-05-01" em "2025-05"
        const monthKey = adItem.segments.month.substring(0, 7);

        return {
            month: monthKey, // Agora exposto apenas como YYYY-MM
            impressions: Number(adItem.metrics.impressions || 0),
            clicks: Number(adItem.metrics.clicks || 0),
            costMicros: Number(adItem.metrics.costMicros || 0)
        };
    });
}

export async function fetchMonthlyChartMetrics(accessToken: string, startDate: Date, endDate: Date) {
    const startStr = format(startDate, "yyyy-MM-dd");
    const endStr = format(endDate, "yyyy-MM-dd");

    const json = await apiFetch(`/google-ads/metrics/monthly?startDate=${startStr}&endDate=${endStr}`, {
        method: "GET",
        accessToken
    });

    return json?.data?.results || [];
}

export async function fetchCampaignsWithMetrics(accessToken: string, startDate: Date | null, endDate: Date | null) {
    let url = '/google-ads/campaigns';
    if (startDate && endDate) {
        const startStr = format(startDate, "yyyy-MM-dd");
        const endStr = format(endDate, "yyyy-MM-dd");
        url += `?startDate=${startStr}&endDate=${endStr}`;
    }

    const data = await apiFetch(url, {
        method: 'GET',
        accessToken
    });

    return data?.data?.results || [];
}

export async function fetchGeneralMetrics(accessToken: string, startDate: Date | null, endDate: Date | null) {
    let url = '/google-ads/metrics/general';
    if (startDate && endDate) {
        const startStr = format(startDate, "yyyy-MM-dd");
        const endStr = format(endDate, "yyyy-MM-dd");
        url += `?startDate=${startStr}&endDate=${endStr}`;
    }

    const data = await apiFetch(url, {
        method: 'GET',
        accessToken
    });

    return data?.data?.results?.[0]?.metrics || null;
}

