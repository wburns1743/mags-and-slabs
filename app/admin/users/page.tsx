"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Profile = {
  id: string;
  name: string;
  type?: string;
};

type AdminUser = {
  id: string;
  name: string | null;
  email: string;
  role: string;
  sellerProfile: Profile | null;
  shipperProfile: Profile | null;
};

type EditFormState = {
  name: string;
  email: string;
  role: string;
  sellerProfileId: string;
  shipperProfileId: string;
};

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Admin",
  STAFF: "Staff",
  SELLER: "Seller",
  USER: "Customer/User",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [sellerProfiles, setSellerProfiles] = useState<Profile[]>([]);
  const [shipperProfiles, setShipperProfiles] = useState<Profile[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [savingEditId, setSavingEditId] = useState("");
  const [editingUserId, setEditingUserId] = useState("");
  const [editForm, setEditForm] = useState<EditFormState>({
    name: "",
    email: "",
    role: "USER",
    sellerProfileId: "",
    shipperProfileId: "",
  });
  const [search, setSearch] = useState("");
  const [canAssignAdmin, setCanAssignAdmin] = useState(false);
  const [assignableRoles, setAssignableRoles] = useState<string[]>(["STAFF", "SELLER", "USER"]);
  const [selectedRole, setSelectedRole] = useState("STAFF");

  async function loadUsers() {
    const response = await fetch("/api/admin-users");
    const data = await response.json();

    if (response.ok) {
      const nextUsers = Array.isArray(data) ? data : data.users || [];
      const nextAssignableRoles = Array.isArray(data.assignableRoles)
        ? data.assignableRoles
        : ["STAFF", "SELLER", "USER"];

      setUsers(nextUsers);
      setAssignableRoles(nextAssignableRoles);

      if (!nextAssignableRoles.includes(selectedRole)) {
        setSelectedRole(nextAssignableRoles[0] || "USER");
      }
    }
  }

  async function loadProfiles() {
    const response = await fetch("/api/profiles/fulfillment");
    const data = await response.json();

    if (response.ok) {
      setSellerProfiles(data.sellerProfiles || []);
      setShipperProfiles(data.shipperProfiles || []);
    }
  }

  useEffect(() => {
    loadUsers();
    loadProfiles();
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchText = [
        user.name || "",
        user.email,
        user.role,
        user.sellerProfile?.name || "",
        user.shipperProfile?.name || "",
      ]
        .join(" ")
        .toLowerCase();

      return searchText.includes(search.toLowerCase());
    });
  }, [users, search]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    setLoading(true);
    setMessage("");

    const userData = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
      role: String(formData.get("role") || "USER"),
      sellerProfileId: String(formData.get("sellerProfileId") || ""),
      shipperProfileId: String(formData.get("shipperProfileId") || ""),
    };

    const response = await fetch("/api/admin-users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error || "User could not be created.");
      setLoading(false);
      return;
    }

    form.reset();
    setSelectedRole("ADMIN");
    setMessage("User created successfully.");
    setLoading(false);
    await loadUsers();
  }

  function startEditing(user: AdminUser) {
    setMessage("");
    setEditingUserId(user.id);
    setEditForm({
      name: user.name || "",
      email: user.email,
      role: user.role,
      sellerProfileId: user.sellerProfile?.id || "",
      shipperProfileId: user.shipperProfile?.id || "",
    });
  }

  function cancelEditing() {
    setEditingUserId("");
    setSavingEditId("");
    setEditForm({
      name: "",
      email: "",
      role: "USER",
      sellerProfileId: "",
      shipperProfileId: "",
    });
  }

  async function saveUserEdit(userId: string) {
    setSavingEditId(userId);
    setMessage("");

    const response = await fetch("/api/admin-users/" + userId, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(editForm),
    });

    const data = await response.json();

    setSavingEditId("");

    if (!response.ok) {
      setMessage(data.error || "User could not be updated.");
      return;
    }

    setMessage("User updated.");
    cancelEditing();
    await loadUsers();
  }

  async function deleteUser(id: string) {
    const confirmed = window.confirm(
      "Delete this user? This will remove their access."
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(id);
    setMessage("");

    const response = await fetch("/api/admin-users/" + id, {
      method: "DELETE",
    });

    const data = await response.json();

    setDeletingId("");

    if (!response.ok) {
      setMessage(data.error || "User could not be deleted.");
      return;
    }

    setMessage("User deleted.");
    await loadUsers();
  }

  return (
    <div className="mx-auto max-w-6xl p-8">
      <h1 className="mb-2 text-4xl font-bold">Admin Users</h1>
      <p className="mb-8 text-slate-400">
        Add and manage admin, seller, and customer user accounts.
      </p>

      {message && (
        <div className="mb-6 rounded border border-slate-700 bg-slate-900 p-4 text-slate-200">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mb-10 grid gap-4 rounded-lg border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-2xl font-bold">Create User</h2>

        <div className="grid gap-4 md:grid-cols-3">
          <input
            name="name"
            placeholder="Name"
            required
            className="rounded bg-slate-950 p-3 text-white"
          />

          <input
            name="email"
            type="email"
            placeholder="Email"
            required
            className="rounded bg-slate-950 p-3 text-white"
          />

          <input
            name="password"
            type="password"
            placeholder="Temporary Password"
            required
            className="rounded bg-slate-950 p-3 text-white"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <label className="grid gap-2">
            <span className="text-sm font-semibold text-slate-300">Role</span>
            <select
              name="role"
              value={selectedRole}
              onChange={(event) => setSelectedRole(event.target.value)}
              className="rounded bg-slate-950 p-3 text-white"
            >
              {assignableRoles.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role] || role}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-semibold text-slate-300">Seller Profile</span>
            <select
              name="sellerProfileId"
              disabled={selectedRole !== "SELLER" && selectedRole !== "STAFF"}
              required={selectedRole === "SELLER" || selectedRole === "STAFF"}
              className="rounded bg-slate-950 p-3 text-white disabled:opacity-50"
            >
              <option value="">Select seller profile</option>
              {sellerProfiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.name} {profile.type ? `(${profile.type})` : ""}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-semibold text-slate-300">Shipper Profile</span>
            <select
              name="shipperProfileId"
              disabled={selectedRole !== "SELLER" && selectedRole !== "STAFF"}
              required={selectedRole === "SELLER" || selectedRole === "STAFF"}
              className="rounded bg-slate-950 p-3 text-white disabled:opacity-50"
            >
              <option value="">Select shipper profile</option>
              {shipperProfiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded bg-red-700 px-6 py-3 font-semibold text-white hover:bg-red-600 disabled:bg-slate-700"
        >
          {loading ? "Creating User..." : "Create User"}
        </button>
      </form>

      <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-2xl font-bold">Current Users</h2>
            <p className="mt-1 text-sm text-slate-400">
              {filteredUsers.length} shown from {users.length} users.
            </p>
          </div>

          <button
            onClick={loadUsers}
            className="rounded border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 hover:border-red-600 hover:text-white"
          >
            Refresh
          </button>
        </div>

        <label className="mb-6 grid gap-2">
          <span className="text-sm font-semibold text-slate-300">
            Search Users
          </span>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, email, role, seller, or shipper..."
            className="rounded bg-slate-950 p-3 text-white placeholder:text-slate-500"
          />
        </label>

        {filteredUsers.length === 0 ? (
          <p className="rounded border border-slate-800 bg-slate-950 p-6 text-center text-slate-400">
            No users found.
          </p>
        ) : (
          <div className="space-y-3">
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className="rounded border border-slate-800 bg-slate-950 p-4"
              >
                {editingUserId === user.id ? (
                  <div className="grid gap-4">
                    <div className="grid gap-3 md:grid-cols-2">
                      <input
                        value={editForm.name}
                        onChange={(event) =>
                          setEditForm((current) => ({
                            ...current,
                            name: event.target.value,
                          }))
                        }
                        placeholder="Name"
                        className="rounded bg-slate-900 p-3 text-white"
                      />

                      <input
                        value={editForm.email}
                        onChange={(event) =>
                          setEditForm((current) => ({
                            ...current,
                            email: event.target.value,
                          }))
                        }
                        placeholder="Email"
                        type="email"
                        className="rounded bg-slate-900 p-3 text-white"
                      />
                    </div>

                    <div className="grid gap-3 md:grid-cols-3">
                      <select
                        value={editForm.role}
                        onChange={(event) =>
                          setEditForm((current) => ({
                            ...current,
                            role: event.target.value,
                            sellerProfileId:
                              event.target.value === "SELLER" || event.target.value === "STAFF"
                                ? current.sellerProfileId
                                : "",
                            shipperProfileId:
                              event.target.value === "SELLER" || event.target.value === "STAFF"
                                ? current.shipperProfileId
                                : "",
                          }))
                        }
                        className="rounded bg-slate-900 p-3 text-white"
                      >
                        {assignableRoles.map((role) => (
                          <option key={role} value={role}>
                            {ROLE_LABELS[role] || role}
                          </option>
                        ))}
                      </select>

                      <select
                        value={editForm.sellerProfileId}
                        onChange={(event) =>
                          setEditForm((current) => ({
                            ...current,
                            sellerProfileId: event.target.value,
                          }))
                        }
                        disabled={editForm.role !== "SELLER" && editForm.role !== "STAFF"}
                        className="rounded bg-slate-900 p-3 text-white disabled:opacity-50"
                      >
                        <option value="">Select seller profile</option>
                        {sellerProfiles.map((profile) => (
                          <option key={profile.id} value={profile.id}>
                            {profile.name} {profile.type ? `(${profile.type})` : ""}
                          </option>
                        ))}
                      </select>

                      <select
                        value={editForm.shipperProfileId}
                        onChange={(event) =>
                          setEditForm((current) => ({
                            ...current,
                            shipperProfileId: event.target.value,
                          }))
                        }
                        disabled={editForm.role !== "SELLER" && editForm.role !== "STAFF"}
                        className="rounded bg-slate-900 p-3 text-white disabled:opacity-50"
                      >
                        <option value="">Select shipper profile</option>
                        {shipperProfiles.map((profile) => (
                          <option key={profile.id} value={profile.id}>
                            {profile.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => saveUserEdit(user.id)}
                        disabled={savingEditId === user.id}
                        className="rounded bg-green-800 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:bg-slate-700"
                      >
                        {savingEditId === user.id ? "Saving..." : "Save Changes"}
                      </button>

                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="rounded border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 hover:border-red-600 hover:text-white"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-3 md:grid-cols-[1fr_1fr_150px_1fr_190px] md:items-center">
                    <div>
                      <p className="font-bold">{user.name || "Unnamed User"}</p>
                      <p className="break-all text-sm text-slate-500">{user.id}</p>
                    </div>

                    <p className="break-all text-slate-400">{user.email}</p>

                    <p className="rounded bg-red-950 px-3 py-2 text-center text-sm font-bold text-red-300">
                      {user.role}
                    </p>

                    <div className="text-sm text-slate-400">
                      <p>
                        Seller:{" "}
                        <span className="text-slate-200">
                          {user.sellerProfile?.name || "None"}
                        </span>
                      </p>

                      <p>
                        Shipper:{" "}
                        <span className="text-slate-200">
                          {user.shipperProfile?.name || "None"}
                        </span>
                      </p>
                    </div>

                    <div className="flex gap-2">
                      {assignableRoles.includes(user.role) ? (
                        <>
                          <button
                            type="button"
                            onClick={() => startEditing(user)}
                            className="rounded bg-slate-800 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => deleteUser(user.id)}
                            disabled={deletingId === user.id}
                            className="rounded bg-slate-800 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:bg-slate-700"
                          >
                            {deletingId === user.id ? "Deleting..." : "Delete"}
                          </button>
                        </>
                      ) : (
                        <p className="rounded bg-slate-900 px-4 py-3 text-sm text-slate-500">
                          Protected
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}