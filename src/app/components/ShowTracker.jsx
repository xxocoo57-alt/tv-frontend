"use client";

import { useEffect, useState, useCallback } from "react";
import { ShowForm } from "./ShowForm";
import { useAuth } from "@clerk/nextjs";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function ShowTracker({ activeProfileId = "" }) {
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const { getToken } = useAuth();

  // Засварлаж (edit) буй киноны ID болон түр утгууд
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editStatus, setEditStatus] = useState("watching");
  const [editEpisode, setEditEpisode] = useState(0);

  // 1. GET: Сонгогдсон профайлын (эсвэл бүх) кино/цувралын жагсаалт татах
  const fetchShows = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = activeProfileId
        ? `?profileId=${encodeURIComponent(activeProfileId)}`
        : "";
      const res = await fetch(`${API_BASE_URL}/movies${query}`);

      if (!res.ok) {
        throw new Error(`Киноны жагсаалт татахад алдаа гарлаа (${res.status})`);
      }

      const data = await res.json();
      const list = Array.isArray(data) ? data : (data.movies ?? []);
      setShows(list);
    } catch (err) {
      setError(err.message || "Сүлжээний алдаа гарлаа.");
    } finally {
      setLoading(false);
    }
  }, [activeProfileId]);

  useEffect(async () => {
    fetchShows();
  }, [fetchShows]);

  // 2. POST-ийн дараа ShowForm-оос үүссэн киног жагсаалтад нэмэх
  function handleShowAdded(createdShow) {
    setActionError("");
    const normalized = createdShow?.movie ?? createdShow;
    if (!normalized) return;

    if (
      activeProfileId &&
      normalized.profileId != null &&
      String(normalized.profileId) !== String(activeProfileId)
    ) {
      fetchShows();
      return;
    }

    setShows((prev) => [normalized, ...prev]);
  }

  // 3. PATCH: Анги болон төлөв шинэчлэх
  async function handleUpdateShow(id, updates) {
    setActionError("");
    setBusyId(id);
    try {
      const res = await fetch(`${API_BASE_URL}/movies/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (!res.ok) {
        throw new Error(`Шоу шинэчлэхэд алдаа гарлаа (${res.status})`);
      }

      const updatedRaw = await res.json();
      const updatedShow = updatedRaw?.movie ?? updatedRaw;

      setShows((prev) =>
        prev.map((show) =>
          (show.id ?? show._id) === id
            ? { ...show, ...updatedShow, ...updates }
            : show,
        ),
      );
    } catch (err) {
      setActionError(err.message || "Шинэчлэхэд алдаа гарлаа.");
    } finally {
      setBusyId(null);
    }
  }

  // Анги нэмэх (+1) ба хасах (-1)
  function handleEpisodeStep(show, delta) {
    const id = show.id ?? show._id;
    const currentEp = Number(show.episode ?? 0);
    const nextEp = Math.max(0, currentEp + delta);
    handleUpdateShow(id, { episode: nextEp });
  }

  // Edit горим нээх
  function startEditing(show) {
    const id = show.id ?? show._id;
    setEditingId(id);
    setEditTitle(show.title ?? "");
    setEditStatus(show.status ?? "watching");
    setEditEpisode(Number(show.episode ?? 0));
    setActionError("");
  }

  // Edit горим цуцлах
  function cancelEditing() {
    setEditingId(null);
    setEditTitle("");
    setEditStatus("watching");
    setEditEpisode(0);
  }

  // Edit өөрчлөлтийг хадгалах
  async function saveEditing(id) {
    const trimmed = editTitle.trim();
    if (!trimmed) {
      setActionError("Киноны нэр хоосон байж болохгүй.");
      return;
    }

    await handleUpdateShow(id, {
      title: trimmed,
      status: editStatus,
      episode: Math.max(0, Number(editEpisode) || 0),
    });

    setEditingId(null);
  }

  // 4. DELETE: Кино устгах
  async function handleDeleteShow(id) {
    setActionError("");
    setBusyId(id);
    try {
      const res = await fetch(`${API_BASE_URL}/movies/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error(`Шоу устгахад алдаа гарлаа (${res.status})`);
      }

      setShows((prev) => prev.filter((show) => (show.id ?? show._id) !== id));
      if (editingId === id) {
        cancelEditing();
      }
    } catch (err) {
      setActionError(err.message || "Устгахад алдаа гарлаа.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-6">
      <ShowForm onShowAdded={handleShowAdded} />

      {actionError && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-sm text-rose-300">
          {actionError}
        </div>
      )}

      {loading && <p className="text-sm text-zinc-400">Ачааллаж байна...</p>}

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="grid gap-3">
          {shows.length === 0 ? (
            <p className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 text-sm text-zinc-400">
              Энэ профайл дээр одоогоор кино эсвэл цуврал алга байна.
            </p>
          ) : (
            shows.map((show) => {
              const id = show.id ?? show._id;
              const isEditing = editingId === id;
              const isBusy = busyId === id;
              const currentEp = Number(show.episode ?? 0);

              return (
                <div
                  key={id}
                  className="rounded-xl border border-zinc-800 bg-zinc-900/90 p-4"
                >
                  {isEditing ? (
                    <div className="flex flex-wrap items-end gap-3">
                      <label className="flex min-w-[180px] flex-1 flex-col gap-1 text-xs text-zinc-400">
                        <span>Title</span>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-amber-400"
                        />
                      </label>

                      <label className="flex flex-col gap-1 text-xs text-zinc-400">
                        <span>Status</span>
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-amber-400"
                        >
                          <option value="watching">Watching</option>
                          <option value="completed">Completed</option>
                          <option value="planned">Plan to Watch</option>
                        </select>
                      </label>

                      <label className="flex w-24 flex-col gap-1 text-xs text-zinc-400">
                        <span>Episode</span>
                        <input
                          type="number"
                          min="0"
                          value={editEpisode}
                          onChange={(e) => setEditEpisode(e.target.value)}
                          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-amber-400"
                        />
                      </label>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => saveEditing(id)}
                          className="cursor-pointer rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:brightness-110 disabled:opacity-50"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={cancelEditing}
                          className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-800 px-3.5 py-2 text-xs text-zinc-200 hover:bg-zinc-700 disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-zinc-100">
                          {show.title}
                        </p>
                        <p className="text-xs text-zinc-400">
                          Episode {currentEp} · {show.status}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy || currentEp <= 0}
                          onClick={() => handleEpisodeStep(show, -1)}
                          className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
                          title="Анги хасах"
                        >
                          -1 Ep
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleEpisodeStep(show, 1)}
                          className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
                          title="Анги нэмэх"
                        >
                          +1 Ep
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => startEditing(show)}
                          className="cursor-pointer rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20 disabled:opacity-40"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteShow(id)}
                          className="cursor-pointer rounded-lg border border-rose-500/30 bg-rose-950/60 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-900/70 disabled:opacity-40"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </section>
  );
}
