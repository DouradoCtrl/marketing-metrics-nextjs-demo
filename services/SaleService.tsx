import { apiFetch } from "./api";

export interface Sale {
  id?: number;
  startDate: string;
  endDate: string;
  quantity: number;
}

export interface MonthlyStats {
  month: string;
  quantity: number;
}

export async function getAllSales(accessToken: string) {
  const response = await apiFetch("/sales", {
    method: "GET",
    accessToken,
  });

  return {
    sales: (response?.data as Sale[]) || [],
    message: response?.message,
  };
}

export async function getSalesByPeriod(
  startDate: string,
  endDate: string,
  accessToken: string
) {
  const response = await apiFetch(
    `/sales/filter?startDate=${startDate}&endDate=${endDate}`,
    {
      method: "GET",
      accessToken,
    }
  );

  return {
    sales: (response?.data as Sale[]) || [],
    message: response?.message,
  };
}

export async function getSaleById(id: number, accessToken: string) {
  const response = await apiFetch(`/sales/${id}`, {
    method: "GET",
    accessToken,
  });

  return {
    sale: response?.data as Sale,
    message: response?.message,
  };
}

export async function createSale(
  sale: Partial<Sale>,
  accessToken: string
) {
  return await apiFetch("/sales", {
    method: "POST",
    accessToken,
    body: sale,
  });
}

export async function updateSale(
  id: number,
  sale: Partial<Sale>,
  accessToken: string
) {
  return await apiFetch(`/sales/${id}`, {
    method: "PUT",
    accessToken,
    body: sale,
  });
}

export async function deleteSale(id: number, accessToken: string) {
  return await apiFetch(`/sales/${id}`, {
    method: "DELETE",
    accessToken,
  });
}

export async function getMonthlySalesStats(
  startDate: string,
  endDate: string,
  accessToken: string
) {
  const response = await apiFetch(
    `/sales/monthly-stats?startDate=${startDate}&endDate=${endDate}`,
    {
      method: "GET",
      accessToken,
    }
  );

  return {
    stats: (response?.data as MonthlyStats[]) || [],
    message: response?.message,
  };
}
