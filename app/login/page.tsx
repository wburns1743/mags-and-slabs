"use client";

import { FormEvent, Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const callbackUrl = searchParams.get("callbackUrl") || "/account";

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);

    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid email or password.");
      setLoading(false);
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md p-8">
      <h1 className="mb-6 text-4xl font-bold">Login</h1>

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-lg border border-slate-800 bg-slate-900 p-6">
        {error && (
          <p className="rounded border border-red-800 bg-red-950 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <label className="grid gap-2">
          <span className="text-sm font-semibold">Email</span>
          <input
            name="email"
            type="email"
            required
            className="rounded bg-slate-950 p-3 text-white"
          />
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-semibold">Password</span>
          <input
            name="password"
            type="password"
            required
            className="rounded bg-slate-950 p-3 text-white"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="rounded bg-red-700 px-6 py-3 font-semibold text-white hover:bg-red-600 disabled:bg-slate-700"
        >
          {loading ? "Logging In..." : "Login"}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading login...</div>}>
      <LoginForm />
    </Suspense>
  );
}