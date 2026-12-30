import { useCallback, useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  type GroupInvite,
  listGroupInvites,
  resendGroupInvite,
  revokeGroupInvite,
  sendGroupInvite,
} from '@/services/backendService';
import { Loader2, Mail, RotateCw, X } from 'lucide-react';

interface InviteToGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  groupName: string;
}

const messageOf = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

const daysLeft = (expiresAt: string) => {
  const days = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86_400_000);
  return days <= 1 ? 'expires in less than a day' : `expires in ${days} days`;
};

export const InviteToGroupModal = ({ open, onOpenChange, groupId, groupName }: InviteToGroupModalProps) => {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [invites, setInvites] = useState<GroupInvite[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  // The id of the invitation a row action is running on.
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      setInvites(await listGroupInvites(groupId));
    } catch (error) {
      setLoadError(messageOf(error, 'Failed to load invitations'));
    }
  }, [groupId]);

  useEffect(() => {
    if (open) {
      setEmail('');
      setInvites(null);
      void load();
    }
  }, [open, load]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const address = email.trim();
    if (!address) return;
    setSending(true);
    try {
      await sendGroupInvite(groupId, address);
      toast({ title: 'Invitation sent', description: `We emailed an invitation to ${address}.` });
      setEmail('');
      await load();
    } catch (error) {
      toast({
        title: 'Invitation not sent',
        description: messageOf(error, 'Failed to send the invitation'),
        variant: 'destructive',
      });
    } finally {
      setSending(false);
    }
  };

  const handleResend = async (invite: GroupInvite) => {
    setBusyId(invite.id);
    try {
      await resendGroupInvite(groupId, invite.id);
      toast({ title: 'Invitation sent again', description: `${invite.email} has a new link; the old one no longer works.` });
      await load();
    } catch (error) {
      toast({
        title: 'Invitation not sent',
        description: messageOf(error, 'Failed to send the invitation again'),
        variant: 'destructive',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleRevoke = async (invite: GroupInvite) => {
    setBusyId(invite.id);
    try {
      await revokeGroupInvite(groupId, invite.id);
      toast({ title: 'Invitation cancelled', description: `The link sent to ${invite.email} no longer works.` });
      await load();
    } catch (error) {
      toast({
        title: 'Could not cancel',
        description: messageOf(error, 'Failed to cancel the invitation'),
        variant: 'destructive',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* One column that may shrink: without it the widest row sets the width
          and the dialog's content runs off a phone screen. */}
      <DialogContent className="max-w-[calc(100vw-2rem)] grid-cols-[minmax(0,1fr)] sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Invite to {groupName}</DialogTitle>
          <DialogDescription>
            We email a link that is good for 7 days. The person joins after signing in, or creating
            an account, with that same address.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-2">
          <Label htmlFor="invite-email">Email address</Label>
          <div className="flex gap-2">
            <Input
              id="invite-email"
              className="min-w-0"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="friend@example.com"
              disabled={sending}
              autoComplete="off"
              maxLength={254}
              autoFocus
              required
            />
            <Button
              type="submit"
              disabled={sending || !email.trim()}
              className="bg-movie-blue text-movie-blue-foreground hover:bg-movie-blue/90"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
              {sending ? '' : 'Send'}
            </Button>
          </div>
        </form>

        <div className="space-y-2 pt-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Waiting for an answer</p>
          {loadError ? (
            <div className="flex items-center justify-between gap-2 text-sm text-destructive">
              <span>{loadError}</span>
              <Button variant="outline" size="sm" onClick={() => void load()}>Try again</Button>
            </div>
          ) : invites === null ? (
            <div className="flex justify-center py-4" role="status" aria-label="Loading invitations">
              <Loader2 className="h-5 w-5 animate-spin text-movie-blue" />
            </div>
          ) : invites.length === 0 ? (
            <p className="text-sm text-muted-foreground">No open invitations.</p>
          ) : (
            <ul className="max-h-56 space-y-2 overflow-y-auto">
              {invites.map((invite) => (
                <li
                  key={invite.id}
                  className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-md border border-border/60 px-3 py-2"
                >
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="truncate text-sm text-foreground" title={invite.email}>{invite.email}</p>
                    <p className={`text-xs ${invite.expired ? 'text-destructive' : 'text-muted-foreground'}`}>
                      {invite.expired ? 'Expired' : daysLeft(invite.expiresAt)}
                    </p>
                  </div>
                  <div className="flex flex-shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void handleResend(invite)}
                      disabled={busyId !== null}
                      aria-label={`Send the invitation to ${invite.email} again`}
                    >
                      <RotateCw className="mr-1 h-3 w-3" />
                      Resend
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void handleRevoke(invite)}
                      disabled={busyId !== null}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      aria-label={`Cancel the invitation to ${invite.email}`}
                    >
                      <X className="mr-1 h-3 w-3" />
                      Cancel
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
