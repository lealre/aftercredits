import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Header />
      <main className="container mx-auto flex items-center justify-center px-4 py-16">
        <div className="panel w-full max-w-lg p-8 text-center">
          <p className="text-sm font-medium uppercase tracking-widest text-movie-gold">Scene missing</p>
          <h2 className="mt-2 text-3xl font-bold text-foreground">This page is not in the cut</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            The address may be mistyped, or the page may have moved.
          </p>
          <Button asChild className="mt-6">
            <Link to="/">Back to After Credits</Link>
          </Button>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
