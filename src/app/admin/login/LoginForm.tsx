"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/actions";

const initial: LoginState = {};

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initial);

  return (
    <form action={formAction} className="card space-y-6 p-8">
      <div>
        <label htmlFor="password" className="eyebrow">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          className="field mt-3"
          autoFocus
          autoComplete="current-password"
        />
      </div>
      {state.error && (
        <p role="alert" className="text-coral">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn btn-primary w-full disabled:opacity-60" disabled={pending}>
        {pending ? "Checking…" : "Sign in →"}
      </button>
    </form>
  );
}
