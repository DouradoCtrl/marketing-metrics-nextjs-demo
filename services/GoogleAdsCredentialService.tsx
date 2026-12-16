import { apiFetch } from "./api";

export interface GoogleAdsCredential {
  id?: number;
  clientId: string;
  clientSecret: string;
  developerToken: string;
  refreshToken: string;
  customerId: string;
  loginCustomerId: string;
  updatedAt?: string;
}

export async function getGoogleAdsCredentials(accessToken: string) {
  const response = await apiFetch("/google-ads/credentials", {
    method: "GET",
    accessToken,
  });

  return {
    credential: response?.data as GoogleAdsCredential,
    message: response?.message,
  };
}

export async function saveGoogleAdsCredentials(
  credentials: Partial<GoogleAdsCredential>,
  accessToken: string
) {
  return await apiFetch("/google-ads/credentials", {
    method: "POST",
    accessToken,
    body: credentials,
  });
}

export async function deleteGoogleAdsCredentials(accessToken: string) {
  return await apiFetch("/google-ads/credentials", {
    method: "DELETE",
    accessToken,
  });
}
