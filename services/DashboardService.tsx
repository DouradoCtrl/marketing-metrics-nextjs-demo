import { apiFetch, ApiResponse } from "./api";

export interface DashboardResume {
    metaImpressions: number;
    metaConversations: number;
    googleImpressions: number;
    googleConversions: number;
    allConversations: number;
    salesCompleted: number;
    conversionRate: number;
}

export interface AdSpendResume {
    googleAdsSpend: number;
    metaAdsSpend: number;
    totalSpend: number;
}

export const DashboardService = {
    getDashboardResume: async (
        accessToken: string,
        startDate?: string,
        endDate?: string
    ): Promise<ApiResponse<DashboardResume>> => {
        let endpoint = `/dashboard/resume`;
        if (startDate && endDate) {
            endpoint += `?startDate=${startDate}&endDate=${endDate}`;
        }
        return apiFetch(endpoint, {
            method: "GET",
            accessToken,
        });
    },

    getAdSpend: async (
        accessToken: string,
        startDate?: string,
        endDate?: string
    ): Promise<ApiResponse<AdSpendResume>> => {
        let endpoint = `/dashboard/spend`;
        if (startDate && endDate) {
            endpoint += `?startDate=${startDate}&endDate=${endDate}`;
        }
        return apiFetch(endpoint, {
            method: "GET",
            accessToken,
        });
    },
};
