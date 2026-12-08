import Card from "./components/Card";
import Header from "./components/Header";
import Projects, { ProjectDialog } from "./components/Projects";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BACKGROUND,
  MAIN_PROJECTS,
  NOW,
  PROJECTS,
  SOCIALS,
  type Project,
} from "./lib/CONSTANTS";

type Phase = "closed" | "opening" | "open" | "closing";

// Full-width strip that cycles through every project; one click opens the list.
function FeaturedCarousel({
  projects,
  onOpen,
}: {
  projects: Project[];
  onOpen: () => void;
}) {
  const [i, setI] = useState(0);
  const n = projects.length;
  const current = projects[i];

  useEffect(() => {
    if (n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((c) => (c + 1) % n), 5000);
    return () => window.clearInterval(t);
  }, [n, i]);

  return (
    <div className="relative h-80 w-full sm:h-44">
      {projects.map((project, idx) => (
        <img
          key={project.name}
          src={project.images[0]}
          alt=""
          aria-hidden
          className={`absolute inset-0 h-full w-full object-cover object-[50%_35%] transition-opacity duration-500 ${
            idx === i ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-transparent" />

      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open the full project list, starting from ${current.name}`}
        className="absolute inset-0 z-10 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset"
      />

      <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col gap-3 border-t border-border/60 bg-bg/85 p-4 backdrop-blur-sm sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-4">
        <div className="pointer-events-none min-w-0">
          <p className="truncate font-display text-2xl leading-none font-semibold tracking-tight text-text">
            {current.name}
          </p>
          <p className="mt-1 line-clamp-1 max-w-sm text-sm leading-relaxed text-text-muted">
            {current.blurb}
          </p>
        </div>

        {n > 1 && (
          <div className="order-last flex items-center justify-center gap-2 sm:order-none">
            {projects.map((project, idx) => (
              <button
                key={project.name}
                type="button"
                aria-label={`Show ${project.name}`}
                aria-current={idx === i}
                onClick={() => setI(idx)}
                className={`cursor-pointer rounded-full outline-none transition-all focus-visible:ring-2 focus-visible:ring-accent ${
                  idx === i
                    ? "h-2 w-6 bg-accent"
                    : "h-2 w-2 bg-text-label/60 hover:bg-text"
                }`}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={onOpen}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 justify-self-start rounded-chip border border-border bg-bg/80 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-text outline-none transition-colors hover:border-accent/60 hover:bg-accent hover:text-accent-ink focus-visible:ring-2 focus-visible:ring-accent sm:justify-self-end"
        >
          All projects
          <span aria-hidden>→</span>
        </button>
      </div>
    </div>
  );
}


function App() {
  const [phase, setPhase] = useState<Phase>("closed");
  const [areaHeight, setAreaHeight] = useState(0);
  const [hideGrid, setHideGrid] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const scrollY = useRef(0);

  const openProjects = () => {
    if (phase !== "closed") return;
    scrollY.current = window.scrollY;
    setPhase("opening");
    window.scrollTo({ top: 0, behavior: "instant" });
    window.setTimeout(() => {
      setHideGrid(true);
      setPhase("open");
    }, 110);
  };

  const closeProjects = useCallback(() => {
    if (phase !== "open") return;
    setPhase("closing");
    window.setTimeout(() => {
      setHideGrid(false);
      requestAnimationFrame(() => {
        setPhase("closed");
        window.scrollTo({ top: scrollY.current, behavior: "instant" });
      });
    }, 110);
  }, [phase]);

  useEffect(() => {
    if (phase !== "open") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]"))
        closeProjects();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, closeProjects]);

  // Track the projects view's height while it is mounted so the page reserves
  // exactly that much room once the home cards are taken out of layout.
  const mounted = phase !== "closed";
  useEffect(() => {
    if (!mounted) return;
    const content = contentRef.current;
    if (!content) return;
    const update = () => setAreaHeight(content.offsetHeight);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(content);
    return () => ro.disconnect();
  }, [mounted]);

  const expanded = phase === "open";
  const ease = "cubic-bezier(.16,1,.3,1)";
  const mainProjects = MAIN_PROJECTS.flatMap((name) => {
    const project = PROJECTS.find((p) => p.name === name);
    return project ? [project] : [];
  });
  const [selected, setSelected] = useState<{
    project: Project;
    from: DOMRect;
  } | null>(null);
  const openProject = (project: Project, el: HTMLElement) =>
    setSelected({ project, from: el.getBoundingClientRect() });

  return (
    <div className="min-h-screen">
      <div className="mx-auto w-full px-4 pb-10 sm:px-6 xl:w-3/5 xl:px-0">
        <Header />
        <main
          className="relative"
          style={{
            minHeight: phase !== "closed" ? areaHeight : undefined,
            transition: `min-height .35s ${ease}`,
          }}
        >
          {phase !== "closed" && (
            <div
              className="absolute top-0 left-0 z-50 w-full"
              style={{ pointerEvents: expanded ? "auto" : "none" }}
            >
              <div
                ref={contentRef}
                style={{
                  opacity: expanded ? 1 : 0,
                  transform: expanded
                    ? "none"
                    : "translateY(10px) scale(0.995)",
                  transition: `opacity ${expanded ? ".3s" : ".12s"} ${ease}, transform .4s ${ease}`,
                }}
              >
                <Projects onClose={closeProjects} />
              </div>
            </div>
          )}

          <div
            className="grid grid-cols-1 gap-4 transition-[opacity,transform] duration-100 lg:grid-cols-9"
            style={{
              opacity: phase === "closed" ? 1 : 0,
              transform: phase === "closed" ? "none" : "scale(0.995)",
              display: hideGrid ? "none" : undefined,
            }}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              <Card className="view-rise flex flex-col justify-between gap-5 hover:border-border-hover sm:col-span-2">
                <p className="text-base leading-relaxed text-text-muted sm:text-lg">
                  Software Engineer
                </p>
                <h1 className="font-display text-5xl leading-[0.95] font-semibold tracking-tighter text-text sm:text-6xl xl:text-7xl">
                  Zsombor Kovács
                </h1>
                <p className="max-w-md text-sm leading-relaxed text-text-muted">
                  I work across the whole path: schema, API, UI and deploy, and
                  I like building things that either help me or anyone.
                </p>
              </Card>
              <div
                className="view-rise grid gap-5 py-5 sm:col-span-2 sm:grid-cols-2"
                style={{ animationDelay: "40ms" }}
              >
                {BACKGROUND.map((group) => (
                  <div key={group.label}>
                    <p className="text-xs text-text-muted">{group.label}</p>
                    <div className="mt-2 flex flex-col gap-3">
                      {group.items.map((item) => (
                        <div key={item.title}>
                          <p className="text-lg leading-tight font-semibold tracking-tight text-balance text-text">
                            {item.title}
                          </p>
                          <p className="text-sm text-text-muted">
                            {item.meta}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="view-rise flex flex-col gap-4 lg:col-span-3"
              style={{ animationDelay: "60ms" }}
            >
              {mainProjects.map((project) => (
                <Card
                  key={project.name}
                  className="group view-rise flex-1 overflow-hidden p-0! transition-colors hover:border-accent/60 has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-accent"
                >
                  <button
                    type="button"
                    aria-label={`Open ${project.name} details`}
                    onClick={(e) => openProject(project, e.currentTarget)}
                    className="relative flex h-full min-h-40 w-full cursor-pointer flex-col justify-end overflow-hidden text-left outline-none"
                  >
                    <img
                      src={project.images[0]}
                      alt={`${project.name} preview`}
                      className="absolute inset-0 h-full w-full object-cover object-[50%_35%] transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-transparent" />
                    {project.tags.slice(0, 2).map((tag, t) => (
                      <span
                        key={tag}
                        className={`absolute top-3 flex items-center gap-1.5 bg-bg/70 px-2 py-1 text-[11px] text-text backdrop-blur-sm ${
                          t === 0 ? "left-3" : "right-3"
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                        {tag}
                      </span>
                    ))}
                    <div className="relative mt-auto flex w-full items-end justify-between gap-3 border-t border-border/60 bg-bg/85 p-3 backdrop-blur-sm">
                      <div className="min-w-0">
                        <p className="truncate font-display text-xl leading-none font-semibold tracking-tight text-text">
                          {project.name}
                        </p>
                        <p className="mt-1 line-clamp-1 text-xs leading-relaxed text-text-muted">
                          {project.blurb}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-chip border border-border bg-bg/80 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-text transition-colors group-hover:border-accent/60 group-hover:bg-accent group-hover:text-accent-ink">
                        Details
                        <span aria-hidden>→</span>
                      </span>
                    </div>
                  </button>
                </Card>
              ))}
            </div>

            <div
              className="view-rise flex flex-col justify-center rounded-xl border border-accent bg-accent p-6 text-accent-ink lg:col-span-3"
              style={{ animationDelay: "80ms" }}
            >
              <h2 className="font-display text-2xl leading-[0.95] tracking-tight sm:text-3xl">
                {NOW.title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed">{NOW.body}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:col-span-6 lg:grid-cols-6">
              {SOCIALS.map((social, i) => (
                <Card
                  key={social.name}
                  className="view-rise group p-4! hover:border-accent/60 hover:bg-accent/[0.08] lg:col-span-2"
                  style={{ animationDelay: `${80 + i * 40}ms` }}
                >
                  <a
                    href={social.href}
                    target={
                      social.href.startsWith("mailto:") ? undefined : "_blank"
                    }
                    rel="noreferrer"
                    className="flex flex-col gap-1 outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <div className="flex items-start justify-between">
                      <p className="font-semibold text-text">
                        {social.name}
                      </p>
                      <span
                        aria-hidden
                        className="text-text-label transition-[color,translate] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                      >
                        ↗
                      </span>
                    </div>
                    <p className="truncate font-mono text-sm text-accent">
                      {social.handle}
                    </p>
                  </a>
                </Card>
              ))}
              <Card
                className="view-rise overflow-hidden p-0! transition-colors hover:border-accent/60 lg:col-span-6"
                style={{ animationDelay: "200ms" }}
              >
                <FeaturedCarousel projects={PROJECTS} onOpen={openProjects} />
              </Card>
            </div>
          </div>
        </main>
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

export default App;
