import { useState } from "react";
import { Link } from "react-router-dom";
import { AuthCard, authButtonClass, authLinkClass } from "@/components/auth/AuthCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  accountErrorMessage,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  resendVerification,
  signUp,
} from "@/services/accountService";

const Signup = () => {
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [resent, setResent] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Use a password of at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    setSubmitting(true);
    try {
      await signUp({
        username: username.trim(),
        name: name.trim() || undefined,
        email: email.trim(),
        password,
      });
      setSentTo(email.trim());
    } catch (err) {
      setError(accountErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError("");
    try {
      await resendVerification(sentTo);
      setResent(true);
    } catch (err) {
      setError(accountErrorMessage(err));
    }
  };

  if (sentTo) {
    return (
      <AuthCard
        title="Check your email"
        description={
          <>
            We sent a confirmation link to <span className="text-foreground">{sentTo}</span>. Open it to
            finish creating your account. The link expires in 24 hours.
          </>
        }
        footer={
          <Link to="/login" className={authLinkClass}>
            Back to sign in
          </Link>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Nothing after a few minutes? Check the spam folder. If you already have an account with this
            address, no email is sent: sign in or reset your password instead.
          </p>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="button" variant="outline" onClick={handleResend} disabled={resent}>
            {resent ? "Sent again" : "Send the link again"}
          </Button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Create your account"
      description="Keep a watchlist with the people you watch with."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className={authLinkClass}>
            Sign in
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label htmlFor="signup-username" className="text-sm font-medium text-foreground">
            Username
          </label>
          <Input
            id="signup-username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="yourname"
            autoComplete="username"
            minLength={3}
            maxLength={32}
            pattern="[a-zA-Z0-9_\-]+"
            title="Letters, numbers, - and _"
            disabled={submitting}
            required
          />
          <p className="text-xs text-muted-foreground">
            3 to 32 letters, numbers, - or _. The people in your groups see it.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="signup-name" className="text-sm font-medium text-foreground">
            Name <span className="text-muted-foreground font-normal">(optional)</span>
          </label>
          <Input
            id="signup-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            maxLength={64}
            disabled={submitting}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="signup-email" className="text-sm font-medium text-foreground">
            Email
          </label>
          <Input
            id="signup-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            maxLength={254}
            disabled={submitting}
            required
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="signup-password" className="text-sm font-medium text-foreground">
            Password
          </label>
          <Input
            id="signup-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={MAX_PASSWORD_LENGTH}
            disabled={submitting}
            required
          />
          <p className="text-xs text-muted-foreground">At least {MIN_PASSWORD_LENGTH} characters.</p>
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" className={authButtonClass} disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
};

export default Signup;
