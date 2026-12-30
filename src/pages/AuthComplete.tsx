import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { exchangeLoginCode, landingAfterSignIn, saveLoginData } from "@/services/authService";

/**
 * Where the server sends the browser after a sign-in at the identity provider.
 * The URL fragment carries a single-use code; this page trades it for the
 * session and moves on.
 */
const AuthComplete = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // The code works once. React runs effects twice in development, and the
  // second exchange would be refused and bounce a successful sign-in back to
  // the login page.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const code = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("code");
    // Take the code out of the address bar and the history entry straight away.
    window.history.replaceState(null, "", window.location.pathname);

    if (!code) {
      navigate("/login?reason=failed", { replace: true });
      return;
    }
    exchangeLoginCode(code)
      .then((data) => {
        saveLoginData(data);
        // Never show a previous account's cached data to this one.
        queryClient.clear();
        // An invitation opened before signing in is where this sign-in was headed.
        navigate(landingAfterSignIn(), { replace: true });
      })
      .catch(() => navigate("/login?reason=failed", { replace: true }));
  }, [navigate, queryClient]);

  return (
    <div className="flex items-center justify-center min-h-screen" role="status" aria-label="Signing you in">
      <Loader2 className="w-10 h-10 animate-spin text-movie-blue" />
    </div>
  );
};

export default AuthComplete;
