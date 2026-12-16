import { apiFetch } from "./api";

export interface Message {
  id?: number;
  startDate: string;
  endDate: string;
  quantity: number;
}

export interface MonthlyStats {
  month: string;
  quantity: number;
}

export async function getAllMessages(accessToken: string) {
  const response = await apiFetch("/messages", {
    method: "GET",
    accessToken,
  });

  return {
    messages: (response?.data as Message[]) || [],
    message: response?.message,
  };
}

export async function getMessagesByPeriod(
  startDate: string,
  endDate: string,
  accessToken: string
) {
  const response = await apiFetch(
    `/messages/filter?startDate=${startDate}&endDate=${endDate}`,
    {
      method: "GET",
      accessToken,
    }
  );

  return {
    messages: (response?.data as Message[]) || [],
    message: response?.message,
  };
}

export async function getMessageById(id: number, accessToken: string) {
  const response = await apiFetch(`/messages/${id}`, {
    method: "GET",
    accessToken,
  });

  return {
    messageData: response?.data as Message,
    message: response?.message,
  };
}

export async function createMessage(
  message: Partial<Message>,
  accessToken: string
) {
  return await apiFetch("/messages", {
    method: "POST",
    accessToken,
    body: message,
  });
}

export async function updateMessage(
  id: number,
  message: Partial<Message>,
  accessToken: string
) {
  return await apiFetch(`/messages/${id}`, {
    method: "PUT",
    accessToken,
    body: message,
  });
}

export async function deleteMessage(id: number, accessToken: string) {
  return await apiFetch(`/messages/${id}`, {
    method: "DELETE",
    accessToken,
  });
}

export async function getMonthlyMessageStats(
  startDate: string,
  endDate: string,
  accessToken: string
) {
  const response = await apiFetch(
    `/messages/monthly-stats?startDate=${startDate}&endDate=${endDate}`,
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
