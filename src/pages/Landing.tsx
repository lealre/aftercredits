import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";
import {
  type AuthProvider,
  getAuthProvider,
  getToken,
  landingAfterSignIn,
  providerLoginUrl,
} from "@/services/authService";

/**
 * The public home page, for someone who is not signed in.
 *
 * Every sentence about who sees what was checked against the server: a group's
 * list, ratings, comments and members answer only to a signed-in member of
 * that group; there is no profile, follower, people search or page that works
 * signed out; a group is joined by an emailed invitation. The page says so, and
 * also says what that does not cover (the group itself sees everything, and
 * whoever runs the server has the database). Keep it that way when editing:
 * a promise here that the server does not keep is a bug.
 *
 * The pictures are the app itself with made-up people and 1920s posters whose
 * public-domain status was checked at the source: docs/landing-images.md says
 * which, and how to retake them. They are retaken, not redrawn.
 */

type Step = {
  when: string;
  title: string;
  text: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  /** A tighter crop for narrow screens, where the wide one would be too small to read. */
  narrow?: { image: string; width: number; height: number };
};

const steps: Step[] = [
  {
    when: "First",
    title: "Start a group and invite your people",
    text: "Name it after whoever you watch things with, then send each of them an invitation by email. People get into a group by being invited, not by being found.",
    image: "/landing/invite.png",
    width: 960,
    height: 540,
    alt: "The invitation dialog of a group called Sunday film club: an email address, a Send button and a note that the link is good for 7 days.",
  },
  {
    when: "Then",
    title: "Keep one list between you",
    text: "Anyone in the group adds a film or a series. Everyone sees the same list, so “what should we watch” has an answer before the popcorn is gone.",
    image: "/landing/list-three.jpg",
    width: 1139,
    height: 948,
    narrow: { image: "/landing/list-phone.jpg", width: 732, height: 948 },
    alt: "Three films on the group's list, each with its poster, the date the group watched it and a row of stars for every member.",
  },
  {
    when: "After the credits",
    title: "Rate it and say why",
    text: "Mark it watched and give it a rating out of ten. So does everyone else, with their name next to it. Then the comments start.",
    image: "/landing/opinions.jpg",
    width: 942,
    height: 1906,
    alt: "The General as the group saw it: rated 9.5 by one member and 6.5 by another, followed by their four comments, one of which reads “I liked the cannon.”",
  },
];

const absent = [
  ["No public profile.", "There is no page with your name on it, so there is nothing to look up."],
  ["No followers.", "Nobody to perform for, and no number going up."],
  ["No people search.", "You join a group through an emailed invitation, or you do not join it."],
  ["No feed beyond your group.", "A 5.5 for a film everyone else loves stays between the four of you."],
  ["No ads and no trackers.", "Nothing on this site reports what you do to an advertiser."],
] as const;

/** What someone outside the group gets to see of it: this, in full. */
const Outside = ({ className = "" }: { className?: string }) => (
  <div
    className={`flex items-center justify-center rounded-xl border border-dashed border-border bg-background/60 ${className}`}
  >
    <p className="px-6 text-center text-sm text-muted-foreground">What everyone else sees of your group.</p>
  </div>
);

const Actions = ({ provider, align = "start" }: { provider: AuthProvider | null; align?: "start" | "center" }) => (
  // Until the server has said which sign-in it uses, hold the row's height so
  // nothing jumps; a deployment without sign-up shows the one action it has.
  <div className={`flex min-h-11 flex-wrap items-center gap-x-6 gap-y-3 ${align === "center" ? "justify-center" : ""}`}>
    {provider === "oidc" && (
      <>
        <Button asChild size="lg">
          <a href={providerLoginUrl(true)}>Create an account</a>
        </Button>
        <a
          href={providerLoginUrl()}
          className="text-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
        >
          I already have one
        </a>
      </>
    )}
    {provider === "password" && (
      <Button asChild size="lg">
        <Link to="/login">Sign in</Link>
      </Button>
    )}
  </div>
);

const Landing = () => {
  const [provider, setProvider] = useState<AuthProvider | null>(null);
  const signedIn = Boolean(getToken());
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (signedIn) return;
    let cancelled = false;
    getAuthProvider().then((value) => {
      if (!cancelled) setProvider(value);
    });
    return () => {
      cancelled = true;
    };
  }, [signedIn]);

  // Which step of the story is at the middle of the window. Only the pinned
  // picture on wide screens reads it; without it (no observer, reduced
  // motion, narrow screen) every step still shows its own picture in order.
  useEffect(() => {
    if (signedIn || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    stepRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [signedIn]);

  // Someone with a session came for their list, not for the pitch.
  if (signedIn) return <Navigate to={landingAfterSignIn()} replace />;

  return (
    <div className="min-h-screen overflow-x-clip bg-gradient-hero">
      <header className="container mx-auto flex items-center justify-between gap-4 px-4 py-6">
        <Brand />
        <Button asChild variant="ghost">
          {provider === "oidc" ? <a href={providerLoginUrl()}>Sign in</a> : <Link to="/login">Sign in</Link>}
        </Button>
      </header>

      <main>
        <section className="container mx-auto grid items-center gap-x-12 gap-y-10 px-4 pb-16 pt-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pb-24 lg:pt-14">
          <div className="space-y-6">
            <h1 className="text-balance text-5xl font-semibold leading-[1.02] text-foreground sm:text-6xl xl:text-7xl">
              The antisocial watchlist.
            </h1>
            <p className="max-w-md text-pretty text-lg text-muted-foreground">
              No followers, no profile, no audience. Your group, your list, and what each of you thought.
            </p>
            <Actions provider={provider} />
          </div>

          {/* The list runs off the right edge, as a list does. */}
          <div className="-mr-4 overflow-hidden lg:-mr-[calc((100vw-100%)/2)] lg:overflow-visible">
            <img
              src="/landing/list.jpg"
              width={1901}
              height={948}
              alt="A group's list in After Credits: film posters, each with the date the group watched it and the rating every member gave."
              className="h-[23rem] w-auto max-w-none rounded-l-xl border border-r-0 border-border/70 shadow-card sm:h-[26rem] lg:h-auto lg:w-[62rem]"
              // Lower case on purpose: this React version does not know the
              // camel-case prop and would warn about it.
              {...{ fetchpriority: "high" }}
            />
          </div>
        </section>

        <section aria-labelledby="how" className="border-t border-border/50">
          <div className="container mx-auto px-4 pt-16 lg:pt-24">
            <h2 id="how" className="max-w-xl text-balance text-3xl font-bold text-foreground sm:text-4xl">
              One list, a few people, every opinion on the record.
            </h2>
          </div>

          {/* Wide screens: the words scroll past on the left while one picture
              of the app stays put on the right and changes with them. Narrow
              screens, and anything that does not scroll (a screen reader, a
              printout): the same steps in order, each with its own picture. */}
          <div className="container mx-auto gap-x-16 px-4 pb-16 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pb-24">
            <ol>
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  ref={(el) => (stepRefs.current[index] = el)}
                  data-step={index}
                  className="flex flex-col justify-center gap-6 py-10 lg:min-h-[80vh] lg:py-0"
                >
                  <div className="space-y-3">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{step.when}</p>
                    <h3 className="text-balance font-display text-2xl font-bold text-foreground sm:text-3xl">
                      {step.title}
                    </h3>
                    <p className="max-w-md text-pretty text-base text-muted-foreground">{step.text}</p>
                  </div>
                  <picture className="self-start lg:hidden">
                    {step.narrow && <source media="(min-width: 640px)" srcSet={step.image} />}
                    <img
                      src={step.narrow?.image ?? step.image}
                      width={step.narrow?.width ?? step.width}
                      height={step.narrow?.height ?? step.height}
                      alt={step.alt}
                      loading="lazy"
                      className="h-auto max-h-[34rem] w-auto max-w-full rounded-lg border border-border/70"
                    />
                  </picture>
                </li>
              ))}

              <li
                ref={(el) => (stepRefs.current[steps.length] = el)}
                data-step={steps.length}
                className="flex flex-col justify-center gap-8 py-10 lg:min-h-[100vh] lg:py-0"
              >
                <div className="space-y-4">
                  <h2 className="text-balance text-3xl font-bold text-foreground sm:text-4xl">
                    Rate films like nobody&rsquo;s watching. Nobody is.
                  </h2>
                  <p className="text-lg text-muted-foreground">Except your group. They will have notes.</p>
                </div>
                <Outside className="h-32 lg:hidden" />
                <dl className="divide-y divide-border/60 border-y border-border/60">
                  {absent.map(([term, detail]) => (
                    <div key={term} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[12rem_1fr]">
                      <dt className="text-sm font-semibold text-foreground">{term}</dt>
                      <dd className="text-pretty text-sm text-muted-foreground">{detail}</dd>
                    </div>
                  ))}
                </dl>
                <p className="max-w-xl text-pretty text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">The fine print.</span> Your group sees everything you
                  rate and write here, with your name on it; that is the point. We run the server, so we could look at
                  the database. We would rather watch a film. Invitations travel by email, and posters load from an
                  outside image service.
                </p>
              </li>
            </ol>

            {/* Decoration for sighted mouse-and-wheel readers only: the same
                pictures the steps already carry, so it is hidden from
                assistive technology. */}
            <div className="hidden lg:block" aria-hidden="true">
              <div className="sticky top-[12vh] h-[76vh]">
                {steps.map((step, index) => (
                  <img
                    key={step.image}
                    src={step.image}
                    width={step.width}
                    height={step.height}
                    alt=""
                    loading="lazy"
                    className={`absolute inset-0 m-auto h-auto max-h-full w-auto max-w-full rounded-xl border border-border/70 shadow-card transition-opacity duration-300 ${
                      active === index ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}
                <Outside
                  className={`absolute inset-x-0 inset-y-[18%] transition-opacity duration-300 ${
                    active === steps.length ? "opacity-100" : "opacity-0"
                  }`}
                />
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="start" className="border-t border-border/50">
          <div className="container mx-auto space-y-6 px-4 py-20 text-center lg:py-28">
            <h2 id="start" className="mx-auto max-w-2xl text-balance text-3xl font-bold text-foreground sm:text-4xl">
              Somebody has to pick the film tonight.
            </h2>
            <Actions provider={provider} align="center" />
          </div>
        </section>
      </main>

      <footer className="border-t border-border/50">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground">
          <p>After Credits. A shared watchlist for small groups.</p>
          <p>The people in the pictures are made up. The posters are from the 1920s and in the public domain in the United States.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
