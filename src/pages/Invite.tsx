import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  type AuthProvider,
  clearPendingInvite,
  clearToken,
  getAuthProvider,
  getPendingInvite,
  getToken,
  providerLoginUrl,
  providerLogoutUrl,
  saveGroupId,
  savePendingInvite,
} from "@/services/authService";
import {
  ApiError,
  type InvitePreview,
  acceptInvite,
  lookAtInvite,
  stopInvites,
} from "@/services/backendService";

type View =
  | { kind: "loading" }
  | { kind: "none" }
  | { kind: "invalid" }
  | { kind: "error"; message: string }
  | { kind: "ready"; preview: InvitePreview }
  | { kind: "stopped" };

const closedMessage: Record<Exclude<InvitePreview["status"], "pending">, { title: string; text: string }> = {
  expired: {
    title: "This invitation has expired",
    text: "Invitations are good for 7 days. Ask the person who invited you to send a new one.",
  },
  accepted: {
    title: "This invitation has already been used",
    text: "If it was you, the group is already in your groups.",
  },
  revoked: {
    title: "This invitation was cancelled",
    text: "It can no longer be used. Ask the person who invited you if you think this is a mistake.",
  },
};

/**
 * Where the link in an invitation email leads. It shows what the invitation
 * is and waits for a click: opening the link never joins anything. The secret
 * arrives in the URL fragment and is moved out of the address bar at once; it
 * is remembered locally so it survives the trip through sign-in.
 */
const Invite = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [view, setView] = useState<View>({ kind: "loading" });
  const [provider, setProvider] = useState<AuthProvider | null>(null);
  const [working, setWorking] = useState(false);
  // Set when accepting was refused because of who is signed in.
  const [refusal, setRefusal] = useState<string | null>(null);
  const [wantsStop, setWantsStop] = useState(false);
  const token = useRef<string | null>(null);
  const started = useRef(false);
  const signedIn = Boolean(getToken());

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const fragment = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const fromLink = fragment.get("t");
    if (fromLink) {
      savePendingInvite(fromLink);
      window.history.replaceState(null, "", window.location.pathname);
    }
    setWantsStop(fragment.get("stop") === "1");
    token.current = fromLink ?? getPendingInvite();

    getAuthProvider().then(setProvider);

    if (!token.current) {
      setView({ kind: "none" });
      return;
    }
    lookAtInvite(token.current)
      .then((preview) => setView({ kind: "ready", preview }))
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 404) {
          clearPendingInvite();
          setView({ kind: "invalid" });
        } else {
          setView({ kind: "error", message: "We could not load this invitation. Check your connection and try again." });
        }
      });
  }, []);

  const leave = () => {
    clearPendingInvite();
    navigate(signedIn ? "/groups" : "/login", { replace: true });
  };

  const handleAccept = async () => {
    if (!token.current) return;
    setWorking(true);
    setRefusal(null);
    try {
      const joined = await acceptInvite(token.current);
      clearPendingInvite();
      saveGroupId(joined.groupId);
      // The group list and everything keyed by the active group are now stale.
      queryClient.clear();
      toast({ title: "You joined the group", description: `"${joined.groupName}" is now your active group.` });
      navigate("/watchlist", { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) {
        setRefusal(error.message);
      } else if (error instanceof ApiError && (error.status === 410 || error.status === 404)) {
        clearPendingInvite();
        setView({ kind: "error", message: error.message });
      } else {
        toast({
          title: "Could not accept",
          description: error instanceof Error ? error.message : "Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      setWorking(false);
    }
  };

  const handleStop = async () => {
    if (!token.current) return;
    setWorking(true);
    try {
      await stopInvites(token.current);
      clearPendingInvite();
      setView({ kind: "stopped" });
    } catch {
      toast({ title: "Could not save that", description: "Please try again.", variant: "destructive" });
    } finally {
      setWorking(false);
    }
  };

  // Signing out keeps the remembered invitation, so signing in with the
  // right address leads straight back here.
  const handleSwitchAccount = () => {
    clearToken();
    queryClient.clear();
    if (provider === "oidc") {
      window.location.assign(providerLogoutUrl());
    } else {
      navigate("/login", { replace: true });
    }
  };

  const body = () => {
    switch (view.kind) {
      case "loading":
        return (
          <div className="flex justify-center py-8" role="status" aria-label="Loading the invitation">
            <Loader2 className="h-8 w-8 animate-spin text-movie-blue" />
          </div>
        );
      case "none":
        return (
          <Message title="No invitation here" text="Open the link in your invitation email to see it.">
            <Button variant="outline" onClick={leave}>Continue</Button>
          </Message>
        );
      case "invalid":
        return (
          <Message
            title="This link does not work"
            text="It may have been replaced by a newer invitation: check your inbox for a more recent email, or ask for a new one."
          >
            <Button variant="outline" onClick={leave}>Continue</Button>
          </Message>
        );
      case "error":
        return (
          <Message title="Invitation unavailable" text={view.message}>
            <Button variant="outline" onClick={leave}>Continue</Button>
          </Message>
        );
      case "stopped":
        return (
          <Message
            title="Done"
            text="No more invitations will be sent to this address, and the ones waiting were cancelled."
          />
        );
      case "ready": {
        const { preview } = view;
        if (wantsStop) {
          return (
            <Message
              title="Stop invitations to this address?"
              text={`After Credits will not email invitations to ${preview.email} again. Invitations still waiting for it are cancelled.`}
            >
              <Button onClick={handleStop} disabled={working} variant="destructive">
                {working ? "Saving..." : "Stop invitations"}
              </Button>
              <Button variant="outline" onClick={() => setWantsStop(false)} disabled={working}>
                Go back
              </Button>
            </Message>
          );
        }
        if (preview.status !== "pending") {
          const closed = closedMessage[preview.status];
          return (
            <Message title={closed.title} text={closed.text}>
              <Button variant="outline" onClick={leave}>Continue</Button>
            </Message>
          );
        }
        return (
          <Message
            title={`Join "${preview.groupName}"?`}
            text={`${preview.invitedBy || "Someone"} invited you to this group on After Credits. The invitation was sent to ${preview.email}.`}
          >
            {refusal && (
              <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-foreground" role="alert">
                {refusal}
              </p>
            )}
            {signedIn ? (
              <>
                <Button
                  onClick={handleAccept}
                  disabled={working}
                  className="bg-movie-blue text-movie-blue-foreground hover:bg-movie-blue/90"
                >
                  {working ? "Joining..." : "Accept and join"}
                </Button>
                {refusal && (
                  <Button variant="outline" onClick={handleSwitchAccount} disabled={working}>
                    Sign in with another account
                  </Button>
                )}
              </>
            ) : provider === "oidc" ? (
              <>
                <p className="text-sm text-muted-foreground">
                  Sign in or create an account with that address, and you will come back here to accept.
                </p>
                <Button asChild className="bg-movie-blue text-movie-blue-foreground hover:bg-movie-blue/90">
                  <a href={providerLoginUrl()}>Sign in to accept</a>
                </Button>
                <Button asChild variant="outline">
                  <a href={providerLoginUrl(true)}>Create an account</a>
                </Button>
              </>
            ) : provider === "password" ? (
              <Button
                onClick={() => navigate("/login")}
                className="bg-movie-blue text-movie-blue-foreground hover:bg-movie-blue/90"
              >
                Sign in to accept
              </Button>
            ) : null}
            <Button variant="ghost" onClick={leave} disabled={working}>
              Not now
            </Button>
            <button
              type="button"
              onClick={() => setWantsStop(true)}
              className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
            >
              Do not send me invitations
            </button>
          </Message>
        );
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Header />
      <main className="container mx-auto flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg rounded-lg border border-border/60 bg-movie-surface/60 p-6 shadow-xl sm:p-8">
          {body()}
        </div>
      </main>
    </div>
  );
};

const Message = ({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) => (
  <div className="space-y-4">
    <div className="space-y-2">
      <h2 className="break-words text-2xl font-bold text-foreground">{title}</h2>
      <p className="break-words text-sm text-muted-foreground">{text}</p>
    </div>
    {children && <div className="flex flex-col gap-3">{children}</div>}
  </div>
);

export default Invite;
