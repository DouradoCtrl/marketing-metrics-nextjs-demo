import { apiFetch } from "@/services/api";

export interface ProfileUpdateData {
  username: string;
  name: string;
  email: string;
}

export interface PasswordUpdateData {
  currentPassword?: string;
  newPassword?: string;
  newPasswordConfirmation?: string;
}

export async function updateProfile(
  profileData: ProfileUpdateData,
  accessToken: string
) {
  return await apiFetch("/users/me", {
    method: "PUT",
    accessToken,
    body: profileData,
  });
}

export async function updatePassword(
  passwordData: PasswordUpdateData,
  accessToken: string
) {
  return await apiFetch("/users/me/password", {
    method: "PUT",
    accessToken,
    body: passwordData,
  });
}
