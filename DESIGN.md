# Design

After Credits is a dark, quiet interface: the posters are the colour, the chrome stays out of the way.

## Colour

Tokens live in `src/index.css` and are exposed to Tailwind in `tailwind.config.ts`. Use the tokens, never raw hex.

| Token | Use |
| --- | --- |
| `movie-blue` (= `primary`, `ring`) | What you act on: primary buttons, links, selected filters, focus rings. Text on it is `movie-blue-foreground` (near-black, 6:1). |
| `movie-gold` | The mark and things of merit: the logo, the owner badge. Never a button. |
| `background`, `movie-surface`, `card` | Page, panels, cards, from darkest to lightest. |
| `foreground`, `muted-foreground` | Text and secondary text. |
| `destructive` | Deleting and leaving, and error messages. |
| `accent` | A quiet hover surface for outline and ghost buttons and menu items. It is neutral on purpose. |

One primary (blue) button per view. Everything else is `outline` or `ghost`.

## Type and spacing

- Two families, both bundled with the app (no request leaves the site): **Fraunces** for the titles of pages, panels, cards and dialogs (`h1`, `h2`, `CardTitle`, the wordmark, `font-display`) and **Inter** for everything read or pressed. The one exception is a film's own title on its poster card: it is content, not chrome, so it stays in Inter.
- Page title `text-3xl font-bold`, panel title `text-2xl font-bold`, body `text-sm`, labels `text-xs uppercase tracking-wide text-muted-foreground`. Numbers that change in place use tabular figures.
- Panels use the `.panel` recipe (rounded, bordered, one shadow). Padding `p-6 sm:p-8`. Page gutter `container mx-auto px-4 py-10`.
- Spacing steps of 2, 4, 6 (`gap-2`, `space-y-4`, `space-y-6`).

## Surface and motion

- The page is a deep blue-black with a faint glow of each brand colour at the top; it stays fixed while content scrolls. The header is translucent and sticks.
- Cards lift slightly on hover and show a ring on keyboard focus. Pages fade up once on entry. Nothing loops.
- `prefers-reduced-motion` turns all of it off.

## Components

- Base components are shadcn/ui in `src/components/ui`. They read the tokens above, so a default `Button` is already the app's blue: do not restyle at the call site.
- Dialogs for anything that needs an answer; toasts only to confirm something that already happened.
- Every list has three states: loading (spinner with a label), empty (one sentence and the action that fixes it), error (what happened and a way to retry).
- Nothing is shown that does not work. A control that is not available to this person is left out, not disabled.

## Ratings

Ratings are out of 10, drawn as five stars with the number beside them. Read-only stars carry a text equivalent that names the scale ("Rated 8.5 out of 10").

## Words

Sentence case. Say what happened and what to do next. The product is "After Credits", two words.
