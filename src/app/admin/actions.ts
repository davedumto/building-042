"use server";

import { redirect } from "next/navigation";
import { checkPassword, createSession, destroySession } from "@/lib/auth";

export interface LoginState {
  error?: string;
}

// Login form action. On success, sets the session cookie and redirects.
export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    return { error: "Wrong password." };
  }
  await createSession();
  redirect("/admin/inquiries");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}
