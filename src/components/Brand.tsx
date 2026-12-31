import { cn } from "@/lib/utils";

/**
 * The mark and the name, in one place: every screen that shows the brand
 * renders this, so changing the logo is a change to this file only.
 *
 * The symbol: the credits are rolling (the three bars), the room has emptied,
 * and three seats are still taken: your group. The bars take the text colour,
 * so they follow the theme; the seats are always the brand gold. The same
 * drawing lives in public/brand/ as files for places that need one.
 *
 * `as` picks the element of the name: the app's header is the page's `h1`,
 * while a page with its own headline (the home page) uses a plain `span`.
 */
export const BrandSymbol = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={cn("h-9 w-9 text-foreground", className)} aria-hidden="true" focusable="false">
    <g fill="currentColor">
      <rect x="17" y="11" width="30" height="5" rx="2.5" />
      <rect x="8" y="19.5" width="48" height="5" rx="2.5" />
      <rect x="21" y="28" width="22" height="5" rx="2.5" />
    </g>
    <path
      className="fill-movie-gold"
      d="M8 53V46.5a7.5 7.5 0 0 1 15 0V53zM24.5 53V46.5a7.5 7.5 0 0 1 15 0V53zM41 53V46.5a7.5 7.5 0 0 1 15 0V53z"
    />
  </svg>
);

export const Brand = ({ as: Name = "span", className }: { as?: "h1" | "span"; className?: string }) => (
  <div className={cn("flex items-center gap-3", className)}>
    <BrandSymbol />
    <Name className="font-display text-2xl font-semibold tracking-tight text-foreground">After Credits</Name>
  </div>
);
