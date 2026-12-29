import type { ReactNode } from "react";
import { Header } from "@/components/Header";

interface AuthCardProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

/** The frame shared by the signed-out pages: login, sign-up, confirmation, reset. */
export const AuthCard = ({ title, description, children, footer }: AuthCardProps) => (
  <div className="min-h-screen bg-gradient-hero">
    <Header />
    <main className="container mx-auto px-4 py-10 flex items-center justify-center">
      <div className="w-full max-w-lg">
        <div className="bg-movie-surface/60 border border-border/60 rounded-lg shadow-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-foreground">{title}</h1>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          {children}
          {footer && (
            <div className="border-t border-border/60 pt-4 text-sm text-muted-foreground">{footer}</div>
          )}
        </div>
      </div>
    </main>
  </div>
);

export const authLinkClass = "text-movie-blue hover:text-movie-blue/80 underline-offset-4 hover:underline";
export const authButtonClass = "w-full bg-movie-blue text-white hover:bg-movie-blue/90";
