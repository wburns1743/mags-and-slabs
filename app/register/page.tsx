"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    setLoading(true);
    setError("");

    const name = String(formData.get("name") || "");
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    const response = await fetch("/api/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Account could not be created.");
      setLoading(false);
      return;
    }

    const loginResult = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (loginResult?.error) {
      router.push("/login");
      return;
    }

    router.push("/account");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md p-8">
      <h1 className="mb-6 text-4xl font-bold">Create Account</h1>

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-lg border border-slate-800 bg-slate-900 p-6">
        {error && (
          <p className="rounded border border-red-800 bg-red-950 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <label className="grid gap-2">
          <span className="text-sm font-semibold">Name</span>
          <input
            name="name"
            required
            className="rounded bg-slate-950 p-3 text-white"
          />
        </label>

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
            minLength={8}
            className="rounded bg-slate-950 p-3 text-white"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="rounded bg-red-700 px-6 py-3 font-semibold text-white hover:bg-red-600 disabled:bg-slate-700"
        >
          {loading ? "Creating Account..." : "Create Account"}
        </button>
      </form>
    </div>
  );
}