// Resolves a public/ file against the deploy base (e.g. /portfolio/ on GitHub Pages).
const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

// The two projects shown on the home page, in this order.
export const MAIN_PROJECTS = ["filc", "QuitLARP"];

export const SOCIALS = [
  {
    name: "GitHub",
    href: "https://github.com/kozsombat",
    handle: "@kozsombat",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/zsombor--kovacs/",
    handle: "in/zsombor--kovacs",
  },
  {
    name: "Email",
    href: "mailto:kovacszsombor1234@gmail.com",
    handle: "kovacszsombor1234",
  },
];

export const PROJECTS = [
  {
    name: "aat",
    images: [asset("projects/aat.jpg")],
    blurb:
      "Aptitude Assessment Tests: timed, terminal-based skill assessments with candidate and admin dashboards, built during my dual training at Webvalto.",
    description:
      "Aptitude Assessment Tests, a terminal-based (SSH) coding-assessment platform for running timed skill assessments, built during my dual training at Webvalto. Admins create and open tests made of tasks, users take them against a countdown, and the app shows attempt summaries and results on separate user and admin dashboards. The task content lives in its own repository and is synced into the database by a small Go CLI. The Go backend ships as a single binary and is deployed through GitLab CI.",
    role: "Worked on both sides of the app. On the frontend I built the user and admin dashboards, the navigation, the brand and zinc theme, responsive layouts, empty states and the task page's expired state when the timer runs out, and validated the flow with 20 students at an education expo. On the backend I hardened auth by moving the user ID into the JWT, dropping roles from the token and protecting 41 admin routes behind one database-backed role check, then wrote the endpoints for task counts and attempt summaries.",
    tags: ["Go", "TypeScript", "React 19"],
    repo: "",
    live: "",
  },
  {
    name: "nutrition-app",
    images: [asset("projects/nutrition.png")],
    blurb: "Nutrition tracker for meals, macros and water, shipped as a PWA.",
    description:
      "A full-stack nutrition tracker for logging meals and hitting your macro and water goals. You add the ingredients you eat with their macros, combine them into reusable meals and log them with a tap, while calories, protein, carbs and fat are tracked against targets you set yourself. It also tracks water and optional creatine with a daily streak, supports email or Google sign-in, and installs as a PWA with light and dark themes.",
    role: "My own project, built end to end: the PostgreSQL schema, the Express API routes, authentication, the React frontend and the production deployment behind Caddy. Self-hosted with Docker Compose on a Proxmox VM; Lighthouse scores 90 performance and 93 accessibility.",
    tags: ["TypeScript", "React 19", "Express 5"],
    repo: "https://github.com/KoZsombat/nutrition-app",
    live: "https://nutrition.zsombor.dev",
  },
  {
    name: "filc",
    images: [asset("projects/filc.png")],
    blurb:
      "Timetable, substitutions and campus platform for my school, used by 800+ users, built as a Bun monorepo.",
    description:
      "The application stack behind my school's digital platform. Chronos is the API server, with auth, scheduled jobs and the database, and Iris is the web frontend. Together they handle timetables, lesson substitutions, announcements, user management and door-lock activity, in Hungarian and English, plus kiosk displays and a 3D campus navigator. It's a Bun and Turborepo monorepo with a shared, typed API contract, used by 800+ users every day.",
    role: "Contributed to the frontend: the substitution dialog (including merging lessons), the timetable import dialog, announcement visibility, user management with cohorts and sorting, filters, the door-lock chart, the mobile timetable view and the Hungarian translations. Landed 38 merged pull requests through code review and CI.",
    tags: ["TypeScript", "React 19"],
    repo: "https://github.com/filcdev/filc",
    live: "https://filc.petrik.hu",
  },
  {
    name: "QuitLARP",
    images: [asset("projects/quitlarp.jpg")],
    blurb:
      "An assessment platform with a Monaco editor and gVisor-sandboxed execution, a Go backend for auth and sessions, and a React dashboard.",
    description:
      "A platform for running coding assessments. Candidates work in the browser with a Monaco editor, and their code runs inside sandboxed containers isolated with gVisor. The Go backend handles auth, sessions, assessments and email, and the React frontend covers the dashboard, assessment creation, repositories and previews. Tested at a competition with 27 users across 9 teams.",
    role: "Built 12 responsive pages (landing, dashboard, pricing, assessment preview, navbars, branding and the Monaco theme), made every page work on mobile, and set up the gVisor sandbox daemon with a pinned, checksum-verified release.",
    tags: ["Go", "React 19", "TypeScript"],
    repo: "https://github.com/Church-of-the-LARP/QuitLARP",
    live: "https://quitlarp.zsombor.dev",
  },
  {
    name: "ai-environment",
    images: [asset("projects/ai-environment.png")],
    blurb:
      "Open-source operating kit for AI coding agents: 26 skills, a spec-first build loop and 20–35% fewer tokens.",
    description:
      "A portable operating kit for AI coding agents: 26 plain SKILL.md skills, a spec-first build → review → verify loop, docs/ memory, a deterministic gate and a real benchmark. It works with omp, Claude Code or any plain Markdown skills directory, with no network install and no runtime lock-in.",
    role: "Designed and built the skill set, loop, rules and benchmark. On DeepSeek v4.1-flash the environment arm passed every acceptance check on both benchmark tasks (3 replicates each) while using 20–35% fewer tokens than vanilla: 0.80× on a greenfield app and 0.65× on an existing app.",
    tags: ["AI agents", "Shell", "Python"],
    repo: "https://github.com/KoZsombat/ai-environment",
    live: "",
  },
  {
    name: "petrik.hu",
    images: [asset("projects/petrik.jpg")],
    blurb:
      "School website and admin, migrated off WordPress, with 500+ posts and documents moved.",
    description:
      "The new website for my school, Petrik Lajos Technical School: an Astro SSR public site with news, teacher profiles and a document library, backed by a Bun and Hono API over PostgreSQL and run through a React admin with granular permissions, a review workflow and a media library. 500+ WordPress posts and documents were migrated into the new site.",
    role: "Built the whole stack end to end: the Drizzle schema, the API and auth, the Astro site, the React admin, the WordPress content migration and the Docker deployment. Designed the architecture and permission model; used AI tooling to speed up implementation.",
    tags: ["TypeScript", "Astro", "Bun", "Hono", "React 19"],
    repo: "https://github.com/KoZsombat/petrikhu",
    live: "https://petriknew.zsombor.dev",
  },
];

export type Project = (typeof PROJECTS)[number];

export const NOW = {
  title: "Under the hood.",
  body: "Going lower level: C, Go, parsers, compilers and the fundamentals under the tools I use every day. I'm also building ai-environment, an open-source skill pack and ruleset for coding agents, aiming for better results with fewer tokens and no AI slop.",
};

export const BACKGROUND = [
  {
    label: "Experience",
    items: [
      {
        title: "Digitalent / Webvalto",
        meta: "Dual-training web developer · Sep 2026 – present",
      },
    ],
  },
  {
    label: "Awards",
    items: [
      {
        title: "EuroSkills 2027, Web Technologies",
        meta: "3rd place at the National Finals",
      },
    ],
  },
];
