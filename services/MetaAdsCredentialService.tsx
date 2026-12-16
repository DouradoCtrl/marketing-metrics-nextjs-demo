import { apiFetch } from "./api";

export interface MetaAdsCredential {
  id?: number;
  clientId: string;
  clientSecret: string;
  accessToken: string;
  actId: string;
  expiresAt?: string;
  updatedAt?: string;
}

export async function getMetaAdsCredentials(accessToken: string) {
  const response = await apiFetch("/meta-ads/credentials", {
    method: "GET",
    accessToken,
  });

  return {
    credential: response?.data as MetaAdsCredential,
    message: response?.message,
  };
}

export async function saveMetaAdsCredentials(
  credentials: Partial<MetaAdsCredential>,
  accessToken: string
) {
  return await apiFetch("/meta-ads/credentials", {
    method: "POST",
    accessToken,
    body: credentials,
  });
}

export async function deleteMetaAdsCredentials(accessToken: string) {
  return await apiFetch("/meta-ads/credentials", {
    method: "DELETE",
    accessToken,
  });
}
