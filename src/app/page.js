"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import ProfileSelector from "./components/ProfileSelector";
import { ShowForm } from "./components/ShowForm";
import { ShowCard, EmptyState } from "./components/ShowCard";
import { ShowHeader } from "./components/ShowHeader";
import { StatusFilters } from "./components/StatusFilters";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
).replace(/\/$/, "");

const PROFILE_COLORS = [
  "from-amber-400 to-orange-500",
  "from-purple-500 to-indigo-600",
  "from-blue-500 to-cyan-500",
  "from-emerald-500 to-teal-600",
];

function normalizeShow(rawShow) {
  const item = rawShow?.movie ?? rawShow;
  if (!item) return null;

  return {
    ...item,
    id: item.id ?? item._id,
    title: item.title ?? "Untitled",
    status: item.status ?? "watching",
    episode: Math.max(0, Number(item.episode ?? 0)),
    profileId: item.profileId ?? item.profile_id ?? null,
  };
}

export default function HomePage() {
  const [profiles, setProfiles] = useState([]);
  const [activeProfile, setActiveProfile] = useState(null);
  const [shows, setShows] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");

  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [loadingShows, setLoadingShows] = useState(false);
  const [error, setError] = useState("");

  // Профайлуудыг backend-ээс татах
  useEffect(() => {
    const controller = new AbortController();

    async function loadProfiles() {
      try {
        setLoadingProfiles(true);
        setError("");

        const response = await fetch(`${API_URL}/profiles`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Профайл татахад алдаа гарлаа (${response.status})`);
        }

        const data = await response.json();
        const rawProfiles = Array.isArray(data) ? data : (data.profiles ?? []);

        if (!Array.isArray(rawProfiles)) {
          throw new Error("Профайлын жагсаалт буруу байна.");
        }

        setProfiles(
          rawProfiles.map((profile, index) => {
            const name =
              profile.displayName ||
              profile.display_name ||
              `Profile ${profile.id}`;
            const rawId = profile.id;
            const normalizedId = /^\d+$/.test(String(rawId))
              ? Number(rawId)
              : rawId;

            return {
              ...profile,
              id: normalizedId,
              name,
              initial: name.trim().charAt(0).toUpperCase() || "P",
              color: PROFILE_COLORS[index % PROFILE_COLORS.length],
            };
          }),
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Backend-тэй холбогдож чадсангүй.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingProfiles(false);
        }
      }
    }

    loadProfiles();

    return () => controller.abort();
  }, []);

  // Сонгосон профайлын кинонуудыг татах
  const fetchShows = useCallback(async (profileId, signal) => {
    if (profileId === undefined || profileId === null || profileId === "") {
      setShows([]);
      return;
    }

    try {
      setLoadingShows(true);
      setError("");

      const response = await fetch(
        `${API_URL}/movies?profileId=${encodeURIComponent(profileId)}`,
        { signal },
      );

      if (!response.ok) {
        throw new Error(`Кино татахад алдаа гарлаа (${response.status})`);
      }

      const data = await response.json();
      const rawList = Array.isArray(data) ? data : (data.movies ?? []);
      const normalizedList = rawList.map(normalizeShow).filter(Boolean);

      setShows(normalizedList);
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message || "Кино татахад алдаа гарлаа.");
      }
    } finally {
      if (!signal?.aborted) {
        setLoadingShows(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!activeProfile) return;

    const controller = new AbortController();
    fetchShows(activeProfile.id, controller.signal);

    return () => controller.abort();
  }, [activeProfile, fetchShows]);

  // Төлөвөөр шүүх
  const visibleShows = useMemo(
    () =>
      activeFilter === "all"
        ? shows
        : shows.filter((show) => show.status === activeFilter),
    [shows, activeFilter],
  );

  // Backend рүү PATCH / DELETE хүсэлт илгээх
  async function requestMovie(id, method, body) {
    const response = await fetch(`${API_URL}/movies/${id}`, {
      method,
      ...(body !== undefined
        ? {
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
          }
        : {}),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.error ||
          result.message ||
          `Үйлдэл амжилтгүй (${response.status})`,
      );
    }

    return result;
  }

  // Кино засах болон анги шинэчлэх
  async function handleUpdateShow(id, updates) {
    try {
      const rawUpdated = await requestMovie(id, "PATCH", updates);
      const updatedShow = normalizeShow(rawUpdated);

      setShows((current) =>
        current.map((show) => {
          if (String(show.id) !== String(id)) return show;
          return updatedShow
            ? { ...show, ...updatedShow, ...updates }
            : { ...show, ...updates };
        }),
      );

      setError("");
    } catch (err) {
      setError(err.message || "Кино шинэчлэхэд алдаа гарлаа.");
      throw err;
    }
  }

  // Кино устгах
  async function handleDeleteShow(id) {
    try {
      await requestMovie(id, "DELETE");

      setShows((current) =>
        current.filter((show) => String(show.id) !== String(id)),
      );

      setError("");
    } catch (err) {
      setError(err.message || "Кино устгахад алдаа гарлаа.");
      throw err;
    }
  }

  // Профайл ачаалж байх үед
  if (loadingProfiles) {
    return (
      <main className="min-h-screen bg-[#0f1014] p-8 text-center text-zinc-300">
        Профайлуудыг ачааллаж байна...
      </main>
    );
  }

  // Профайл сонгоогүй үед
  if (!activeProfile) {
    return (
      <ProfileSelector
        profiles={profiles}
        error={error}
        onSelectProfile={(profile) => {
          setError("");
          setActiveProfile(profile);
          setActiveFilter("all");
        }}
      />
    );
  }

  // Үндсэн нүүр хуудас
  return (
    <main className="min-h-screen bg-[#0f1014] px-4 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-4xl">
        {/* Сонгосон профайл */}
        <div className="mb-8 flex items-center justify-between border-b border-gray-800 pb-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${activeProfile.color} font-bold`}
            >
              {activeProfile.initial}
            </div>

            <div>
              <p className="text-xs text-gray-400">Watching as</p>
              <p className="font-semibold">{activeProfile.name}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveProfile(null);
              setShows([]);
              setError("");
            }}
            className="cursor-pointer rounded-lg border border-gray-700 px-3 py-2 text-sm text-amber-400 hover:bg-white/5"
          >
            Switch profile
          </button>
        </div>

        <div className="space-y-6">
          {/* Статистик */}
          <ShowHeader shows={shows} />

          {/* Алдаа */}
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-rose-800 bg-rose-950/50 p-3 text-sm text-rose-300"
            >
              {error}
            </p>
          )}

          {/* Кино нэмэх */}
          <ShowForm
            profiles={profiles}
            activeProfileId={activeProfile.id}
            onShowAdded={(created) => {
              const normalized = normalizeShow(created);
              if (!normalized) return;

              if (
                normalized.profileId != null &&
                String(normalized.profileId) !== String(activeProfile.id)
              ) {
                fetchShows(activeProfile.id);
                return;
              }

              setShows((current) => [normalized, ...current]);
              setError("");
            }}
          />

          {/* Төлөв шүүлтүүр */}
          <StatusFilters
            shows={shows}
            active={activeFilter}
            onChange={setActiveFilter}
          />

          {/* Киноны жагсаалт */}
          {loadingShows ? (
            <p className="py-8 text-center text-sm text-zinc-400">
              Кинонуудыг ачааллаж байна...
            </p>
          ) : (
            <ul className="grid list-none gap-3 p-0">
              {visibleShows.length === 0 ? (
                <EmptyState>
                  {activeFilter === "all"
                    ? "Энэ профайлд одоогоор кино алга байна."
                    : "Энэ төлөвт кино алга байна."}
                </EmptyState>
              ) : (
                visibleShows.map((show) => (
                  <ShowCard
                    key={show.id}
                    show={show}
                    onEpisodeChange={async (id, amount) => {
                      const current = shows.find(
                        (item) => String(item.id) === String(id),
                      );
                      if (!current) return;

                      const nextEpisode = Math.max(
                        0,
                        Number(current.episode || 0) + Number(amount || 0),
                      );

                      await handleUpdateShow(id, { episode: nextEpisode });
                    }}
                    onSave={(id, title, status, episode) =>
                      handleUpdateShow(id, {
                        title,
                        status,
                        episode: Math.max(0, Number(episode) || 0),
                      })
                    }
                    onDelete={handleDeleteShow}
                    onError={(message) => setError(message)}
                  />
                ))
              )}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
