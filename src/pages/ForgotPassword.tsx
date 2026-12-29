import { useState } from "react";
import { Link } from "react-router-dom";
import { AuthCard, authButtonClass, authLinkClass } from "@/components/auth/AuthCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { accountErrorMessage, forgotPassword } from "@/services/accountService";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(accountErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const footer = (
    <Link to="/login" className={authLinkClass}>
      Back to sign in
    </Link>
  );

  if (sent) {
    return (
      <AuthCard
        title="Check your email"
        description="If that address has an account, a link to choose a new password is on its way. It expires in 1 hour."
        footer={footer}
      >
        <p className="text-sm text-muted-foreground">Nothing after a few minutes? Check the spam folder.</p>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Reset your password"
      description="Enter the email of your account and we will send a link to choose a new password."
      footer={footer}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label htmlFor="forgot-email" className="text-sm font-medium text-foreground">
            Email
          </label>
          <Input
            id="forgot-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            disabled={submitting}
            required
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className={authButtonClass} disabled={submitting}>
          {submitting ? "Sending..." : "Send the link"}
        </Button>
      </form>
    </AuthCard>
  );
};

export default ForgotPassword;
