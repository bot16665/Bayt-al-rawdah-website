"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageShell } from "@/components/Shell";
import { useAuth } from "@/context/AuthContext";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export default function AuthCallbackPage() {
  const [state, setState] = useState<"loading" | "error">("loading");
  const [message, setMessage] = useState("Completing secure sign-in...");
  const started = useRef(false);
  const { googleSignIn } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // React StrictMode can mount effects twice; a PKCE code is single-use.
    if (started.current) return;
    started.current = true;

    const complete = async () => {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));

        // Supabase normally uses PKCE (?code=...), but older/implicit flows return tokens in #hash.
        const getParam = (name: string) => searchParams.get(name) || hashParams.get(name);

        const oauthError = getParam("error_description") || getParam("error");
        if (oauthError) throw new Error(oauthError);

        const supabase = getSupabaseBrowserClient();
        const code = getParam("code");
        let accessToken: string | undefined;

        if (code) {
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
          accessToken = data.session?.access_token;
        } else {
          // Implicit flow fallback.
          accessToken = getParam("access_token") || undefined;
          const refreshToken = getParam("refresh_token");
          if (accessToken && refreshToken) {
            const { error: sessionError } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            if (!sessionError) {
              const { data: sessionData } = await supabase.auth.getSession();
              accessToken = sessionData.session?.access_token || accessToken;
            }
          }
        }

        if (!accessToken) {
          throw new Error(
            "Supabase returned neither an authorization code nor an access token. " +
            "Check that the Supabase redirect URL is http://localhost:3000/auth/callback and start sign-in from the Google button.",
          );
        }

        await googleSignIn(accessToken);
        window.history.replaceState({}, document.title, window.location.pathname);
        setMessage("Signed in. Taking you to your account...");
        router.replace("/account");
      } catch (err: unknown) {
        setState("error");
        setMessage(err instanceof Error ? err.message : "Google sign-in failed.");
      }
    };

    void complete();
  }, [googleSignIn, router]);

  return (
    <PageShell>
      <div className="flex justify-center px-margin py-space-xl md:py-20">
        <div className="w-full max-w-md bg-surface-container-lowest rounded-xl shadow-md p-space-lg text-center">
          {state === "loading" ? (
            <>
              <span className="material-symbols-outlined text-[40px] text-secondary animate-spin">progress_activity</span>
              <h1 className="font-headline-sm text-headline-sm text-primary mt-4">Verifying your identity</h1>
              <p className="font-body text-body-sm text-on-surface-variant mt-2">{message}</p>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[40px] text-error">error</span>
              <h1 className="font-headline-sm text-headline-sm text-primary mt-4">Sign-in could not be completed</h1>
              <p className="font-body text-body-sm text-on-surface-variant mt-2">{message}</p>
              <Link href="/login" className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 font-label text-label-md uppercase tracking-wider text-on-primary">
                Back to sign in
              </Link>
            </>
          )}
        </div>
      </div>
    </PageShell>
  );
}
