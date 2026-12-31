import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  type AuthProvider,
  clearToken,
  getAuthProvider,
  getPendingInvite,
  getToken,
  landingAfterSignIn,
  login,
  providerLoginUrl,
  saveLoginData,
  saveGroupId,
} from "@/services/authService";

const Login = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // null until the server has said which sign-in it uses; rendering neither
  // form until then avoids flashing a password form that does not apply.
  const [provider, setProvider] = useState<AuthProvider | null>(null);
  const hasInvite = getPendingInvite() !== null;

  useEffect(() => {
    let cancelled = false;
    getAuthProvider().then((value) => {
      if (!cancelled) setProvider(value);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const token = getToken();
    if (token) {
      navigate(getPendingInvite() ? "/invite" : "/account", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    // Map a known reason code to a fixed, app-authored message. Anything not in
    // this table is ignored, so a crafted /login?reason=... (or the old
    // ?error=...) URL cannot put attacker text into this toast.
    const reasonMessages: Record<string, string> = {
      required: "Please log in to continue.",
      expired: "Your session expired. Please log in again.",
      failed: "The sign-in did not complete. Please try again.",
      unverified: "Confirm your email address first, then sign in again.",
      disabled: "This account is disabled.",
      conflict:
        "This email already has an After Credits account. Sign in the way you first did: with Google, or with your password (\"Forgot password\" sets a new one).",
    };
    const reason = searchParams.get("reason") ?? "";
    const message = reasonMessages[reason];
    if (message) {
      toast({
        title: reason === "conflict" ? "You already have an account" : "Login required",
        description: message,
        variant: "destructive",
        // Instructions to follow need longer on screen than a notice does.
        duration: reason === "conflict" ? 20000 : undefined,
      });
    }
  }, [searchParams, toast]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!usernameOrEmail.trim()) {
      toast({
        title: "Username or email is required",
        variant: "destructive",
      });
      return;
    }
    if (!password) {
      toast({
        title: "Password is required",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const isEmail = usernameOrEmail.includes("@");
      const data = await login({
        username: isEmail ? undefined : usernameOrEmail.trim(),
        email: isEmail ? usernameOrEmail.trim() : undefined,
        password,
      });
      saveLoginData(data);
      // Drop any cached data from a previous session so this account never sees
      // the prior user's cached identity/groups/movies.
      queryClient.clear();
      const firstGroup = data.groups?.[0];
      if (firstGroup) {
        // Auto-select the first group
        saveGroupId(firstGroup);
      }
      toast({ title: "Signed in", description: "Welcome back." });
      // The watchlist (it shows a no-groups message if needed), unless an
      // invitation was opened before signing in.
      navigate(landingAfterSignIn(), { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Login failed";
      toast({
        title: "Login failed",
        description: message,
        variant: "destructive",
      });
      clearToken();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Header />
      <main className="container mx-auto px-4 py-10 flex items-center justify-center">
        <div className="w-full max-w-lg space-y-6">
          <div className="space-y-2 text-center">
            <p className="text-sm font-medium uppercase tracking-widest text-movie-gold">A shared watchlist</p>
            <p className="font-display text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Decide what to watch. Argue about it after.
            </p>
            <p className="text-sm text-muted-foreground">
              Keep one list with your group, then rate and comment on everything you watch together.
            </p>
          </div>
          <div className="panel p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-foreground">Welcome back</h2>
              <p className="text-sm text-muted-foreground">
                {provider === "oidc"
                  ? "Sign in to your shared watchlist."
                  : "Use your username or email to sign in."}
              </p>
            </div>

            {hasInvite && (
              <p className="rounded-md border border-movie-blue/40 bg-movie-blue/10 px-3 py-2 text-sm text-foreground">
                You have an invitation waiting. Sign in{provider === "oidc" ? " or create an account" : ""} with
                the email address it was sent to, and you will be taken back to it.
              </p>
            )}

            {provider === "oidc" && (
              <div className="space-y-3">
                <Button asChild className="w-full bg-movie-blue text-white hover:bg-movie-blue/90">
                  <a href={providerLoginUrl()}>Sign in</a>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <a href={providerLoginUrl(true)}>Create an account</a>
                </Button>
              </div>
            )}

            {provider === "password" && (
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Username or Email
                  </label>
                  <Input
                    value={usernameOrEmail}
                    onChange={(e) => setUsernameOrEmail(e.target.value)}
                    placeholder="yourname or you@example.com"
                    disabled={submitting}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Password
                  </label>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    disabled={submitting}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-movie-blue text-movie-blue-foreground hover:bg-movie-blue/90"
                  disabled={submitting}
                >
                  {submitting ? "Signing in..." : "Sign in"}
                </Button>
              </form>
            )}

          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;

