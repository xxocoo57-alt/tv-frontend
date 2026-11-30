// "use client";

// import { useEffect, useState } from "react";
// import { STATUSES } from "../lib/showUtils";

// const API_URL = (
//   process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
// ).replace(/\/$/, "");
// const inputClass =
//   "w-full min-w-0 rounded-[10px] border border-[#262b36] bg-[#1a1e27] px-3 py-2.5 text-[15px] text-[#eef0f4] outline-none focus:border-[#e9b44c]";
// const labelClass =
//   "flex min-w-0 flex-col gap-1 text-xs uppercase tracking-wider text-[#8b93a3]";

// export function ShowForm({ profiles = [], activeProfileId, onShowAdded }) {
//   const [title, setTitle] = useState("");
//   const [profileId, setProfileId] = useState(
//     activeProfileId ? String(activeProfileId) : "",
//   );
//   const [status, setStatus] = useState(STATUSES[0]?.value || "watching");
//   const [episode, setEpisode] = useState("0");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     setProfileId(activeProfileId ? String(activeProfileId) : "");
//   }, [activeProfileId]);

//   async function handleSubmit(event) {
//     event.preventDefault();
//     setError("");
//     if (!title.trim()) return setError("Киноны нэрээ оруулна уу.");
//     if (!profileId) return setError("Профайл сонгоно уу.");

//     try {
//       setLoading(true);
//       const response = await fetch(`${API_URL}/movies`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           title: title.trim(),
//           profileId: Number(profileId),
//           status,
//           episode: Math.max(0, Math.floor(Number(episode) || 0)),
//         }),
//       });
//       const result = await response.json().catch(() => ({}));
//       if (!response.ok)
//         throw new Error(
//           result.error || `Кино нэмэхэд алдаа гарлаа (${response.status})`,
//         );
//       onShowAdded?.(result);
//       setTitle("");
//       setEpisode("0");
//       setStatus(STATUSES[0]?.value || "watching");
//     } catch (err) {
//       setError(err.message || "Кино нэмэхэд алдаа гарлаа.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <form
//       onSubmit={handleSubmit}
//       autoComplete="off"
//       className="flex flex-wrap items-end gap-3 rounded-[18px] border border-[#262b36] bg-[#13161d] p-4"
//     >
//       <label className={`${labelClass} flex-[1_1_210px]`}>
//         <span>Title</span>
//         <input
//           className={inputClass}
//           value={title}
//           onChange={(e) => setTitle(e.target.value)}
//           maxLength={120}
//           placeholder="What are you watching?"
//           required
//         />
//       </label>
//       <label className={`${labelClass} flex-[0_1_10rem]`}>
//         <span>Profile</span>
//         <select
//           className={inputClass}
//           value={profileId}
//           onChange={(e) => setProfileId(e.target.value)}
//           required
//         >
//           <option value="" disabled>
//             Select profile
//           </option>
//           {profiles.map((profile) => (
//             <option key={profile.id} value={profile.id}>
//               {profile.name || profile.displayName}
//             </option>
//           ))}
//         </select>
//       </label>
//       <label className={`${labelClass} flex-[0_1_10rem]`}>
//         <span>Status</span>
//         <select
//           className={inputClass}
//           value={status}
//           onChange={(e) => setStatus(e.target.value)}
//         >
//           {STATUSES.map((item) => (
//             <option key={item.value} value={item.value}>
//               {item.label}
//             </option>
//           ))}
//         </select>
//       </label>
//       <label className={`${labelClass} w-[5.5rem]`}>
//         <span>Episode</span>
//         <input
//           className={inputClass}
//           type="number"
//           min="0"
//           step="1"
//           value={episode}
//           onChange={(e) => setEpisode(e.target.value)}
//         />
//       </label>
//       <button
//         type="submit"
//         disabled={loading || profiles.length === 0}
//         className="rounded-[10px] bg-[#e9b44c] px-5 py-2.5 font-bold text-[#1a1305] disabled:cursor-not-allowed disabled:opacity-50"
//       >
//         {loading ? "Adding..." : "Add show"}
//       </button>
//       {error && (
//         <p role="alert" className="w-full text-sm text-rose-400">
//           {error}
//         </p>
//       )}
//     </form>
//   );
// }
"use client";
import { useEffect, useState } from "react";
import { STATUSES } from "../lib/showUtils";
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
).replace(/\/$/, "");
const inputClass =
  "w-full min-w-0 rounded-[10px] border border-[#262b36] bg-[#1a1e27] px-3 py-2.5 text-[15px] text-[#eef0f4] outline-none focus:border-[#e9b44c]";
const labelClass =
  "flex min-w-0 flex-col gap-1 text-xs uppercase tracking-wider text-[#8b93a3]";
export function ShowForm({ profiles = [], activeProfileId, onShowAdded }) {
  const [title, setTitle] = useState("");
  const [profileId, setProfileId] = useState(
    activeProfileId ? String(activeProfileId) : "",
  );
  const [status, setStatus] = useState("watching");
  const [episode, setEpisode] = useState("0");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(
    () => setProfileId(activeProfileId ? String(activeProfileId) : ""),
    [activeProfileId],
  );
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!title.trim()) return setError("Киноны нэрээ оруулна уу.");
    if (!profileId) return setError("Профайл сонгоно уу.");
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/movies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          profileId: Number(profileId),
          status,
          episode: Math.max(0, Math.floor(Number(episode) || 0)),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(
          result.error || `Кино нэмэхэд алдаа гарлаа (${response.status})`,
        );
      onShowAdded?.(result);
      setTitle("");
      setEpisode("0");
      setStatus("watching");
    } catch (err) {
      setError(err.message || "Кино нэмэхэд алдаа гарлаа.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <form
      onSubmit={handleSubmit}
      autoComplete="off"
      className="flex flex-wrap items-end gap-3 rounded-[18px] border border-[#262b36] bg-[#13161d] p-4"
    >
      <label className={`${labelClass} flex-[1_1_210px]`}>
        <span>Title</span>
        <input
          className={inputClass}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          placeholder="What are you watching?"
          required
        />
      </label>
      <label className={`${labelClass} flex-[0_1_10rem]`}>
        <span>Profile</span>
        <select
          className={inputClass}
          value={profileId}
          onChange={(e) => setProfileId(e.target.value)}
          required
        >
          <option value="" disabled>
            Select profile
          </option>
          {profiles.map((profile) => (
            <option key={profile.id} value={profile.id}>
              {profile.name || profile.displayName}
            </option>
          ))}
        </select>
      </label>
      <label className={`${labelClass} flex-[0_1_10rem]`}>
        <span>Status</span>
        <select
          className={inputClass}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {STATUSES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label className={`${labelClass} w-[5.5rem]`}>
        <span>Episode</span>
        <input
          className={inputClass}
          type="number"
          min="0"
          step="1"
          value={episode}
          onChange={(e) => setEpisode(e.target.value)}
        />
      </label>
      <button
        type="submit"
        disabled={loading || profiles.length === 0}
        className="rounded-[10px] bg-[#e9b44c] px-5 py-2.5 font-bold text-[#1a1305] disabled:opacity-50"
      >
        {loading ? "Adding..." : "Add show"}
      </button>
      {error && (
        <p role="alert" className="w-full text-sm text-rose-400">
          {error}
        </p>
      )}
    </form>
  );
}
