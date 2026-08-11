"use client";

import { FormEvent, useState } from "react";

export default function ChangePasswordForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    setMessage("");
    setError("");
    setLoading(true);

    const currentPassword = String(formData.get("currentPassword") || "");
    const newPassword = String(formData.get("newPassword") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      setLoading(false);
      return;
    }

    const response = await fetch("/api/account/password", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        currentPassword,
        newPassword,
      }),
    });

    const data = await response.json();

    setLoading(false);

    if (!response.ok) {
      setError(data.error || "Password could not be updated.");
      return;
    }

    form.reset();
    setMessage("Password updated successfully.");
  }

  return (
    <div className="mt-8 rounded-lg border border-slate-800 bg-slate-900 p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold">Password</h2>
          <p className="mt-1 text-sm text-slate-400">
            Update the password for this account.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsOpen((current) => !current);
            setMessage("");
            setError("");
          }}
          className="rounded border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 hover:border-red-600 hover:text-white"
        >
          {isOpen ? "Cancel" : "Change Password"}
        </button>
      </div>

      {isOpen && (
        <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
          {message && (
            <p className="rounded border border-green-800 bg-green-950 p-3 text-sm text-green-300">
              {message}
            </p>
          )}

          {error && (
            <p className="rounded border border-red-800 bg-red-950 p-3 text-sm text-red-300">
              {error}
            </p>
          )}

          <label className="grid gap-2">
            <span className="text-sm font-semibold">Current Password</span>
            <input
              name="currentPassword"
              type="password"
              required
              className="rounded bg-slate-950 p-3 text-white"
            />
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-semibold">New Password</span>
            <input
              name="newPassword"
              type="password"
              required
              minLength={8}
              className="rounded bg-slate-950 p-3 text-white"
            />
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-semibold">Confirm New Password</span>
            <input
              name="confirmPassword"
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
            {loading ? "Updating Password..." : "Update Password"}
          </button>
        </form>
      )}
    </div>
  );
}