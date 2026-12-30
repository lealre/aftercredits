import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { getUserId, getToken, getGroupId } from "@/services/authService";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useGroups } from "@/hooks/useGroups";

const UserAccount = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const userId = getUserId();
  const token = getToken();
  const { data: userData, isLoading: loading } = useCurrentUser();
  const { groups, loading: loadingGroups } = useGroups();
  const activeGroupId = getGroupId();

  useEffect(() => {
    if (!token || !userId) {
      toast({
        title: "Login required",
        description: "Please sign in to view your account.",
        variant: "destructive",
      });
      navigate("/login", { replace: true });
    }
  }, [navigate, toast, token, userId]);

  const formattedLastLogin = formatDateTime(userData?.lastLoginAt);

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Header />
      <main className="container mx-auto px-4 py-10">
        <div className="bg-movie-surface/60 border border-border/60 rounded-lg shadow-xl p-6 sm:p-8 space-y-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">Your account</h2>
            <p className="text-sm text-muted-foreground">How you appear to the people in your groups.</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-12 h-12 animate-spin text-movie-blue" />
                <p className="text-lg font-medium text-foreground">Loading account details...</p>
              </div>
            </div>
          ) : userData ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <InfoItem label="Name" value={userData.name || "—"} />
                <InfoItem label="Username" value={userData.username ?? "—"} />
                <InfoItem label="Email" value={userData.email || "—"} />
                <InfoItem label="Member since" value={formatDate(userData.createdAt) || "—"} />
                <InfoItem label="Last sign-in" value={formattedLastLogin || "—"} />
              </div>

              <div className="space-y-2 border-t border-border/60 pt-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Groups</p>
                {loadingGroups ? (
                  <p className="text-sm text-muted-foreground">Loading groups...</p>
                ) : groups.length ? (
                  <div className="flex flex-wrap gap-2">
                    {groups.map((group) => (
                      <span
                        key={group.id}
                        className={`max-w-full truncate rounded-full border px-3 py-1 text-xs ${
                          group.id === activeGroupId
                            ? "border-movie-blue/60 bg-movie-blue/15 text-foreground"
                            : "border-border/60 text-muted-foreground"
                        }`}
                        title={group.id === activeGroupId ? `${group.name} (active)` : group.name}
                      >
                        {group.name}
                        {group.id === activeGroupId ? " · active" : ""}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">You are not in a group yet.</p>
                )}
                <Link to="/groups" className="inline-block text-sm text-movie-blue hover:underline">
                  Manage groups
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Failed to load user data. Please try again.
            </p>
          )}
        </div>
      </main>
    </div>
  );
};

export default UserAccount;

interface InfoItemProps {
  label: string;
  value: string;
}

const InfoItem = ({ label, value }: InfoItemProps) => (
  <div className="min-w-0 space-y-1">
    <p className="text-xs uppercase tracking-wide text-muted-foreground">
      {label}
    </p>
    <p className="break-words text-sm text-foreground">{value}</p>
  </div>
);

const formatDate = (value?: string | null) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });
};
