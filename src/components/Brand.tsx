import { Film } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The mark and the name, in one place: every screen that shows the brand
 * renders this, so changing the logo is a change to this file only.
 *
 * `as` picks the element of the name: the app's header is the page's `h1`,
 * while a page with its own headline (the home page) uses a plain `span`.
 */
export const Brand = ({ as: Name = "span", className }: { as?: "h1" | "span"; className?: string }) => (
  <div className={cn("flex items-center gap-3", className)}>
    <Film className="h-8 w-8 text-movie-gold" aria-hidden="true" />
    <Name className="font-display text-2xl font-semibold tracking-tight text-movie-gold">After Credits</Name>
  </div>
);
