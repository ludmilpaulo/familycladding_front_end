"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void;
          renderButton: (el: HTMLElement, config: Record<string, unknown>) => void;
          prompt: () => void;
        };
      };
    };
  }
}

type Props = {
  onCredential: (idToken: string) => void | Promise<void>;
  disabled?: boolean;
};

const GoogleSignInButton: React.FC<Props> = ({ onCredential, disabled }) => {
  const btnRef = useRef<HTMLDivElement | null>(null);
  const onCredentialRef = useRef(onCredential);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Web Client ID is public by design. Prefer env when it matches the Family
  // Cladding OAuth client; ignore stale Vercel values from older projects.
  const FALLBACK_GOOGLE_CLIENT_ID =
    "913838823138-kbibo823pr1vvjlitphh34rgam8mjo1s.apps.googleusercontent.com";
  const fromEnv = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
  const clientId = fromEnv.startsWith("913838823138-")
    ? fromEnv
    : FALLBACK_GOOGLE_CLIENT_ID;

  useEffect(() => {
    onCredentialRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!clientId) {
      setError("Google sign-in is not configured yet.");
      return;
    }

    const existing = document.getElementById("google-gsi");
    const init = () => {
      if (!window.google?.accounts?.id || !btnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response: { credential?: string }) => {
          if (response.credential) await onCredentialRef.current(response.credential);
        },
      });
      btnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(btnRef.current, {
        theme: "outline",
        size: "large",
        width: btnRef.current.offsetWidth || 320,
        text: "continue_with",
        shape: "rectangular",
      });
      setReady(true);
    };

    if (existing) {
      init();
      return;
    }

    const script = document.createElement("script");
    script.id = "google-gsi";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = init;
    script.onerror = () => setError("Could not load Google sign-in.");
    document.body.appendChild(script);
  }, [clientId]);

  if (!clientId) {
    return (
      <p className="text-xs text-[var(--text-secondary)] text-center">
        Google sign-in will appear here once <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> is set.
      </p>
    );
  }

  return (
    <div className={disabled ? "opacity-60 pointer-events-none" : ""}>
      <div ref={btnRef} className="flex justify-center min-h-[44px]" />
      {!ready && !error && (
        <p className="text-xs text-center text-[var(--text-secondary)] mt-2">Loading Google…</p>
      )}
      {error && <p className="text-xs text-center text-rose-700 mt-2">{error}</p>}
    </div>
  );
};

export default GoogleSignInButton;
