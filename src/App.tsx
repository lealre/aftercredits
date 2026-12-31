import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Loader2 } from "lucide-react";

const Index = lazy(() => import("./pages/Index"));
const Landing = lazy(() => import("./pages/Landing"));
const Login = lazy(() => import("./pages/Login"));
const AuthComplete = lazy(() => import("./pages/AuthComplete"));
const Invite = lazy(() => import("./pages/Invite"));
const UserAccount = lazy(() => import("./pages/UserAccount"));
const Groups = lazy(() => import("./pages/Groups"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen">
    <Loader2 className="w-10 h-10 animate-spin text-movie-blue" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            {/* No sign-up page here: where a deployment allows sign-up, the
                identity provider shows it. /auth/complete is where the server
                sends the browser back after a sign-in there. */}
            <Route path="/auth/complete" element={<AuthComplete />} />
            {/* Where an emailed group invitation leads. Works signed out. */}
            <Route path="/invite" element={<Invite />} />
            <Route path="/account" element={<UserAccount />} />
            <Route path="/groups" element={<Groups />} />
            <Route path="/watchlist" element={<Index />} />
            {/* The public home page. Someone already signed in never sees it:
                Landing sends them on to their list (or a waiting invitation). */}
            <Route path="/" element={<Landing />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
