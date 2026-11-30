// "use client";

// export default function ProfileSelector({
//   profiles = [],
//   onSelectProfile,
//   error = "",
// }) {
//   return (
//     <main className="flex min-h-screen flex-col items-center justify-center bg-[#0f1014] px-4 text-white">
//       <h1 className="mb-10 text-center text-3xl font-semibold tracking-tight sm:text-5xl">
//         Who's watching?
//       </h1>
//       {error && (
//         <p
//           role="alert"
//           className="mb-6 rounded-lg border border-rose-800 bg-rose-950/50 px-4 py-3 text-sm text-rose-300"
//         >
//           {error}
//         </p>
//       )}
//       {profiles.length === 0 ? (
//         <p className="text-sm text-gray-400">
//           Профайл олдсонгүй. Backend болон database-аа шалгана уу.
//         </p>
//       ) : (
//         <div className="flex flex-wrap justify-center gap-6 sm:gap-10">
//           {profiles.map((profile) => (
//             <button
//               key={profile.id}
//               type="button"
//               onClick={() => onSelectProfile?.(profile)}
//               className="group flex cursor-pointer flex-col items-center gap-3"
//             >
//               <span
//                 className={`flex h-28 w-28 items-center justify-center rounded-xl border-2 border-transparent bg-gradient-to-br ${profile.color} text-4xl font-bold shadow-lg transition group-hover:scale-105 group-hover:border-white sm:h-36 sm:w-36 sm:text-5xl`}
//               >
//                 {profile.initial ||
//                   profile.name?.charAt(0)?.toUpperCase() ||
//                   "?"}
//               </span>
//               <span className="text-base font-medium text-gray-400 transition group-hover:text-white sm:text-lg">
//                 {profile.name || profile.displayName}
//               </span>
//             </button>
//           ))}
//         </div>
//       )}
//     </main>
//   );
// }
"use client";
export default function ProfileSelector({
  profiles = [],
  onSelectProfile,
  error,
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0f1014] px-4 py-10 text-white">
      <section className="w-full max-w-xl">
        <p className="mb-2 text-xs uppercase tracking-[.2em] text-amber-400">
          Welcome back
        </p>
        <h1 className="mb-2 text-4xl font-bold">Who is watching?</h1>
        <p className="mb-7 text-sm text-zinc-400">
          Профайлаа сонгоод үргэлжлүүлээрэй.
        </p>
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-rose-800 bg-rose-950/50 p-3 text-sm text-rose-300"
          >
            {error}
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {profiles.map((profile) => (
            <button
              key={profile.id}
              onClick={() => onSelectProfile(profile)}
              className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-5 text-left transition hover:border-amber-400"
            >
              <span
                className={`grid size-12 place-items-center rounded-xl bg-gradient-to-br ${profile.color} text-lg font-bold`}
              >
                {profile.initial}
              </span>
              <span className="font-semibold">{profile.name}</span>
            </button>
          ))}
        </div>
        {profiles.length === 0 && (
          <p className="text-sm text-zinc-400">
            Профайл олдсонгүй. Backend болон database-аа шалгана уу.
          </p>
        )}
      </section>
    </main>
  );
}
