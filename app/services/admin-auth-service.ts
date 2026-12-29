import { adminApi } from "@/lib/admin-api-client";

export type AdminRole = "admin" | "editor";

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
};

export async function loginAdmin(email: string, password: string) {
  const result = await adminApi<{ user: AdminUser; csrfToken: string }>(
    "/auth/login",
    { method: "POST", body: { email, password } },
  );
  return result.data;
}

export async function logoutAdmin() {
  await adminApi<{ loggedOut: boolean }>("/auth/logout", { method: "POST" });
}

export async function getCurrentAdmin() {
  const result = await adminApi<AdminUser>("/auth/me");
  return result.data;
}
