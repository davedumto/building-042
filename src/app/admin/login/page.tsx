import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata = { title: "Admin sign in · Velu", robots: { index: false } };

export default async function AdminLoginPage() {
  if (await isAuthed()) redirect("/admin/inquiries");

  return (
    <main className="container-page section flex flex-1 justify-center">
      <div className="w-full max-w-md">
        <img src="/velu-logo-ink.svg" alt="Velu" className="h-9 w-auto" />
        <h1 className="display mt-10 text-4xl">Admin sign in</h1>
        <p className="mb-8 mt-4 text-lg text-[color:var(--muted)]">
          See inquiry responses and download them.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
