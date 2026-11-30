import "./globals.css";

import {
  ClerkProvider,
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";

import { Suspense } from "react";

export const metadata = {
  title: "Show Tracker",
  description: "A simple tracker for the shows you watch.",
};

export const instant = false;

export default function RootLayout({ children }) {
  return (
    <html lang="mn">
      <body className="min-h-screen bg-[#0f1014] text-white antialiased">
        <ClerkProvider>
          <Show when="signed-in">
            <header className="flex h-16 items-center justify-between border-b border-white/10 px-6">
              <h1 className="text-xl font-bold">
                <span className="text-purple-500">Show</span> Tracker
              </h1>

              <UserButton />
            </header>

            {children}
          </Show>

          <Show when="signed-out">
            <Suspense fallback={<div className="min-h-screen bg-[#0f1014]" />}>
              <main className="flex min-h-screen items-center justify-center px-5">
                <div className="w-full max-w-lg text-center">
                  <div className="mb-6 text-6xl">🎬</div>

                  <h1 className="mb-4 text-4xl font-bold sm:text-5xl">
                    Welcome to{" "}
                    <span className="text-purple-500">Show Tracker</span>
                  </h1>

                  <p className="mb-10 text-gray-400">
                    Өөрийн үзсэн кино, цувралаа бүртгэж, ангиудын явцаа
                    хянаарай.
                  </p>

                  <div className="flex flex-col justify-center gap-4 sm:flex-row">
                    <SignInButton mode="modal">
                      <button className="rounded-xl bg-purple-600 px-8 py-3 font-semibold transition hover:bg-purple-700">
                        Sign In
                      </button>
                    </SignInButton>

                    <SignUpButton mode="modal">
                      <button className="rounded-xl border border-white/20 bg-white/5 px-8 py-3 font-semibold transition hover:bg-white/10">
                        Create Account
                      </button>
                    </SignUpButton>
                  </div>

                  <p className="mt-8 text-sm text-gray-500">
                    Manage your movies. Track your episodes.
                  </p>
                </div>
              </main>
            </Suspense>
          </Show>
        </ClerkProvider>
      </body>
    </html>
  );
}
