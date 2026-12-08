import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Card from "./Card";
import TechBadge from "./TechBadge";
import { PROJECTS, type Project } from "../lib/CONSTANTS";

// Bento layout on a 6-column grid, three rows of equal height.
// Row 1: 4 + 2, row 2: 2 + 4, row 3: 4 + 2.
const SPANS = [
  "md:col-span-4",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-4",
  "md:col-span-4",
  "md:col-span-2",
];

const WIDE = "md:col-span-4";

// Fits the blurb to the fixed desktop card height. Mobile shows the full text.
function FitText({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const [fit, setFit] = useState({ lines: 1, height: 0 });

  useLayoutEffect(() => {
    const b = box.current;
    const t = text.current;
    if (!b || !t) return;
    const measure = () => {
      const lh = parseFloat(getComputedStyle(t).lineHeight);
      if (lh > 0) {
        const lines = Math.max(1, Math.floor(b.clientHeight / lh));
        setFit({ lines, height: lines * lh });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(b);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className={`relative min-h-0 flex-1 ${className}`}>
      <p
        ref={text}
        className="absolute inset-x-0 top-0 text-sm leading-5 text-text-muted"
        style={{
          display: "-webkit-box",
          WebkitBoxOrient: "vertical",
          WebkitLineClamp: fit.lines,
          height: fit.height || undefined,
          overflow: "hidden",
        }}
      >
        {children}
      </p>
    </div>
  );
}

function Carousel({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  const n = images.length;
  const go = (d: number) => setI((c) => (c + d + n) % n);

  useEffect(() => {
    if (n < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (n === 0) return null;

  const arrow =
    "absolute top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-card/80 text-text outline-none backdrop-blur transition-colors hover:border-accent/60 hover:bg-accent/10 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent";

  return (
    <div className="relative h-72 shrink-0 border-b border-border bg-bg">
      <img
        key={i}
        src={images[i]}
        alt={`${name} screenshot ${i + 1} of ${n}`}
        className="h-full w-full object-contain"
      />
      {n > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => go(-1)}
            className={`${arrow} left-3`}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={() => go(1)}
            className={`${arrow} right-3`}
          >
            →
          </button>
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {images.map((_, d) => (
              <button
                key={d}
                type="button"
                aria-label={`Show image ${d + 1}`}
                onClick={() => setI(d)}
                className={`h-1.5 cursor-pointer rounded-full outline-none transition-all focus-visible:ring-2 focus-visible:ring-accent ${
                  d === i ? "w-5 bg-text" : "w-1.5 bg-text-label hover:bg-accent"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function ProjectDialog({
  project,
  from,
  onClose,
}: {
  project: Project;
  from: DOMRect;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);

  // Grow out of the clicked card on open, shrink back into it on close.
  const frames = (d: HTMLDialogElement): Keyframe[] => {
    const r = d.getBoundingClientRect();
    const dx = from.left + from.width / 2 - (r.left + r.width / 2);
    const dy = from.top + from.height / 2 - (r.top + r.height / 2);
    const scale = Math.max(0.25, Math.min(1, from.width / r.width));
    return [
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0 },
      { transform: "none", opacity: 1 },
    ];
  };
  const timing = { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" };

  useEffect(() => {
    const d = ref.current;
    if (!d || d.open) return;
    d.showModal();
    d.animate(frames(d), timing);
    try {
      d.animate([{ opacity: 0 }, { opacity: 1 }], {
        ...timing,
        pseudoElement: "::backdrop",
      });
    } catch {
      /* ::backdrop animation unsupported, skip */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestClose = () => {
    const d = ref.current;
    if (!d || closing.current) return;
    closing.current = true;
    const anim = d.animate(frames(d), {
      ...timing,
      duration: 260,
      direction: "reverse",
      fill: "forwards",
    });
    try {
      d.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 260,
        direction: "reverse",
        fill: "forwards",
        pseudoElement: "::backdrop",
      });
    } catch {
      /* skip */
    }
    anim.finished.then(() => d.close()).catch(() => d.close());
  };

  const liveHref = project.live
    ? project.live.startsWith("http")
      ? project.live
      : `https://${project.live}`
    : "";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
      className="m-auto max-h-[85vh] w-[min(44rem,calc(100%-2rem))] overflow-hidden rounded-xl border border-border bg-card p-0 text-text backdrop:bg-bg/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex max-h-[85vh] flex-col overflow-y-auto">
        <Carousel images={project.images} name={project.name} />
        <div className="flex flex-col gap-5 p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-display text-3xl leading-none tracking-tight">
              {project.name}
            </h2>
            <button
              type="button"
              onClick={requestClose}
              autoFocus
              aria-label="Close"
              className="cursor-pointer rounded-chip border border-border px-3 py-1 font-mono text-xs text-text-muted outline-none transition-colors hover:border-accent/60 hover:bg-accent/10 hover:text-text focus-visible:ring-2 focus-visible:ring-accent"
            >
              Close ✕
            </button>
          </div>

          {project.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {project.tags.map((tag) => (
                <TechBadge key={tag} name={tag} size="xs" />
              ))}
            </div>
          )}

          <div>
            <p className="mb-1.5 text-sm font-semibold text-text">
              What it does
            </p>
            <p className="leading-relaxed text-text-muted">
              {project.description}
            </p>
          </div>

          {project.role && (
            <div>
              <p className="mb-1.5 text-sm font-semibold text-text">
                What I did
              </p>
              <p className="leading-relaxed text-text-muted">{project.role}</p>
            </div>
          )}

          {(project.repo || liveHref) && (
            <div className="flex gap-3 pt-1 font-mono text-sm">
              {project.repo && (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-chip border border-border px-3 py-1 text-text outline-none transition-colors hover:border-accent/60 hover:bg-accent/10 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent"
                >
                  GitHub ↗
                </a>
              )}
              {liveHref && (
                <a
                  href={liveHref}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-chip border border-border px-3 py-1 text-text outline-none transition-colors hover:border-accent/60 hover:bg-accent/10 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Live ↗
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default function Projects({ onClose }: { onClose: () => void }) {
  const [selected, setSelected] = useState<{
    project: Project;
    from: DOMRect;
  } | null>(null);
  const open = (project: Project, el: HTMLElement) =>
    setSelected({ project, from: el.getBoundingClientRect() });
  const grid = useRef<HTMLDivElement>(null);

  // Start with the first card focused so the keyboard works right away.
  useEffect(() => {
    (grid.current?.children[0] as HTMLElement | undefined)?.focus();
  }, []);

  // Arrow keys move focus across the bento grid (rows: 0-1, 2-3, 4-5).
  const onGridKey = (e: React.KeyboardEvent) => {
    const items = Array.from(grid.current?.children ?? []) as HTMLElement[];
    const cur = items.indexOf(document.activeElement as HTMLElement);
    if (cur < 0) return;
    const wide = window.matchMedia("(min-width: 768px)").matches;
    const step = wide ? 2 : 1;
    const delta: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: step,
      ArrowUp: -step,
    };
    const d = delta[e.key];
    if (!d) return;
    e.preventDefault();
    items[Math.min(items.length - 1, Math.max(0, cur + d))]?.focus();
  };

  const backClass =
    "group flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 font-display text-2xl leading-none font-semibold tracking-tight text-text-muted outline-none transition-colors hover:border-accent/60 hover:bg-accent/10 hover:text-text focus-visible:ring-2 focus-visible:ring-accent sm:gap-3 sm:px-4 sm:py-4 sm:text-4xl";

  return (
    <div className="flex flex-col gap-4">
      <div className="view-rise grid grid-cols-[auto_1fr] gap-4">
        <button type="button" onClick={onClose} className={backClass}>
          <span
            aria-hidden
            className="leading-none transition-transform group-hover:-translate-x-0.5"
          >
            ←
          </span>
          Back
        </button>
        <Card className="flex items-center justify-between gap-4 px-4! py-4! hover:border-border-hover sm:px-6!">
          <h1 className="font-display text-3xl leading-none font-semibold tracking-tight text-text sm:text-4xl">
            Projects
          </h1>
        </Card>
      </div>

      <div
        ref={grid}
        onKeyDown={onGridKey}
        className="grid grid-cols-1 gap-4 md:auto-rows-[clamp(11rem,calc((100vh-15rem)/3),14rem)] md:grid-cols-6"
      >
        {PROJECTS.map((project, i) => (
          <Card
            key={project.name}
            role="button"
            tabIndex={0}
            aria-label={`Open ${project.name} case study`}
            onClick={(e) => open(project, e.currentTarget)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                open(project, e.currentTarget);
              }
            }}
            className={`view-rise group flex cursor-pointer flex-col overflow-hidden p-0! outline-none transition-colors hover:border-accent/60 hover:bg-accent/[0.08] focus-visible:ring-2 focus-visible:ring-accent ${SPANS[i % SPANS.length]} ${
              SPANS[i % SPANS.length] === WIDE ? "md:flex-row" : ""
            }`}
            style={{ animationDelay: `${170 + i * 30}ms` }}
          >
            <div
              className={`min-w-0 shrink-0 overflow-hidden border-b border-border md:border-b-0 ${
                SPANS[i % SPANS.length] === WIDE
                  ? "h-44 min-h-12 md:h-auto md:w-1/3 md:border-r"
                  : "h-44 min-h-12 md:h-1/4 md:border-b"
              }`}
            >
              {project.images[0] ? (
                <img
                  src={project.images[0]}
                  alt={`${project.name} preview`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-bg font-mono text-sm tracking-wider text-text-label">
                  {project.name}
                </div>
              )}
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-2 p-4">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="truncate font-display text-xl font-semibold tracking-tight text-text lg:text-2xl">
                  {project.name}
                </h2>
                <span
                  aria-hidden
                  className="shrink-0 font-mono text-xs text-text-label transition-[color,translate] group-hover:translate-x-0.5 group-hover:text-accent"
                >
                  Details ↗
                </span>
              </div>
              <p className="text-sm leading-5 text-text-muted md:hidden">
                {project.blurb}
              </p>
              <FitText className="hidden md:block">{project.blurb}</FitText>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
                {project.tags.slice(0, 3).map((tag) => (
                  <TechBadge key={tag} name={tag} size="xs" />
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {selected && (
        <ProjectDialog
          project={selected.project}
          from={selected.from}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
