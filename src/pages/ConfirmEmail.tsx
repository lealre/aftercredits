import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { AuthCard, authButtonClass, authLinkClass } from "@/components/auth/AuthCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { accountErrorMessage, resendVerification, verifyEmail } from "@/services/accountService";

type State = "checking" | "confirmed" | "failed";

const ConfirmEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [state, setState] = useState<State>(token ? "checking" : "failed");
  const [email, setEmail] = useState("");
  const [resent, setResent] = useState(false);
  const [error, setError] = useState("");
  // The link is single-use. React runs effects twice in development, and the
  // second call would be refused and overwrite the success, so send it once.
  const sent = useRef(false);

  useEffect(() => {
    if (!token || sent.current) return;
    sent.current = true;
    verifyEmail(token)
      .then(() => setState("confirmed"))
      .catch(() => setState("failed"));
  }, [token]);

  const handleResend = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      await resendVerification(email.trim());
      setResent(true);
    } catch (err) {
      setError(accountErrorMessage(err));
    }
  };

  if (state === "checking") {
    return (
      <AuthCard title="Confirming your email">
        <Loader2 className="w-6 h-6 animate-spin text-movie-blue" aria-label="Confirming" />
      </AuthCard>
    );
  }

  if (state === "confirmed") {
    return (
      <AuthCard title="Email confirmed" description="Your account is ready.">
        <Button asChild className={authButtonClass}>
          <Link to="/login">Sign in</Link>
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="This link did not work"
      description="It may have expired, been used already, or been replaced by a newer one. Enter your email and we will send another."
      footer={
        <Link to="/login" className={authLinkClass}>
          Back to sign in
        </Link>
      }
    >
      {resent ? (
        <p className="text-sm text-foreground">
          If that address has an account waiting for confirmation, a new link is on its way.
        </p>
      ) : (
        <form className="space-y-4" onSubmit={handleResend}>
          <div className="space-y-2">
            <label htmlFor="confirm-email" className="text-sm font-medium text-foreground">
              Email
            </label>
            <Input
              id="confirm-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" className={authButtonClass}>
            Send a new link
          </Button>
        </form>
      )}
    </AuthCard>
  );
};

export default ConfirmEmail;
