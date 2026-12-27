/**
 * Content model for the portfolio.
 * All copy lives here so sections stay presentational and easy to reason about.
 */

export type NavItem = {
  id: string;
  label: string;
};

export const navItems: NavItem[] = [
  { id: "stack", label: "Stack" },
  { id: "projects", label: "Work" },
  { id: "timeline", label: "Timeline" },
  { id: "principles", label: "Principles" },
  { id: "contact", label: "Contact" },
];

/* ------------------------------------------------------------------ */
/* Hero snapshot — where I am, where I've been, what I'm building       */
/* ------------------------------------------------------------------ */

export type SnapshotItem = {
  tag: "Recent" | "Before" | "Building" | "Education";
  title: string;
  role: string;
  /** One concrete outcome — the line a recruiter remembers. */
  highlight: string;
  href: string;
};

export const snapshot: SnapshotItem[] = [
  {
    tag: "Recent",
    title: "OZi",
    role: "SDE Intern, May – Sep 2026",
    highlight: "Order, returns and wallet services for quick commerce",
    href: "#experience",
  },
  {
    tag: "Before",
    title: "Bajaj Finserv Health",
    role: "SWE Intern, Backend",
    highlight: "3–4× throughput at 100K+ transactions a day",
    href: "#experience",
  },
  {
    tag: "Building",
    title: "Ekayu",
    role: "Full-stack, solo",
    highlight: "Offline-first Next.js app on a 103-table Postgres",
    href: "#projects",
  },
  {
    tag: "Education",
    title: "LNMIIT",
    role: "B.Tech CSE, 2026",
    highlight: "1000+ problems solved on LeetCode & Codeforces",
    href: "#education",
  },
];

/* ------------------------------------------------------------------ */
/* Summary (résumé page)                                               */
/* ------------------------------------------------------------------ */

export const about = {
  summary:
    "Software engineer (B.Tech CSE, 2026) with production experience from two internships: REST APIs, event-driven workflows and observability in Node.js/TypeScript, and Java Spring Boot microservices for hospital-payer integrations. Owns features end to end, from schema and API to admin UI, tests and monitoring.",
};

/* ------------------------------------------------------------------ */
/* Experience — modelled as deployed services                          */
/* ------------------------------------------------------------------ */

export type Achievement = {
  label: string;
  detail: string;
  /** Primary bullets show by default; the rest sit behind "Show more". */
  primary?: boolean;
};

export type Experience = {
  slug: string;
  company: string;
  role: string;
  period: string;
  region: string;
  summary: string;
  stack: string[];
  certificate?: string;
  achievements: Achievement[];
};

export const experiences: Experience[] = [
  {
    slug: "svc-ozi",
    company: "OZi",
    role: "SDE Intern",
    period: "May – Sep 2026",
    region: "Quick Commerce",
    summary:
      "The order service behind a quick-commerce platform — placement, live tracking, returns and admin operations.",
    stack: ["Node.js", "TypeScript", "Express.js", "AWS SQS (FIFO)", "Apache Kafka", "MySQL", "Redis", "Jest"],
    certificate:
      "https://drive.google.com/file/d/1Ahrr4Mc-pmUq6L5l8vofYegI2XGgGjlB/view?usp=sharing",
    achievements: [
      {
        label: "Order service APIs",
        detail:
          "Built multiple production REST APIs for a Node.js/TypeScript order service powering order placement, live tracking, returns and admin operations for a quick-commerce platform.",
        primary: true,
      },
      {
        label: "Return pickup capacity",
        detail:
          "Designed return and exchange pickup capacity management end to end, including the MySQL schema, IST-aware engine, CX overrides and admin UI; verified with 180+ tests.",
        primary: true,
      },
      {
        label: "Duplicate-safe money movement",
        detail:
          "Built AWS SQS FIFO workflows for inventory, logistics, wallet settlement and notifications, plus claim-based redrive that prevented duplicate wallet deductions.",
        primary: true,
      },
      {
        label: "Observability platform",
        detail:
          "Built an observability platform with error grouping, latency percentiles, SLOs, error budgets, Slack alerts and a unified order timeline across 26 data sources.",
      },
      {
        label: "Failed-return recovery",
        detail:
          "Shipped failed-return rescheduling with eligibility checks, WhatsApp notifications, deep-link CTAs and quiet-hours-aware reminders.",
      },
    ],
  },
  {
    slug: "svc-bajaj-finserv-health",
    company: "Bajaj Finserv Health",
    role: "Software Engineer Intern – Backend",
    period: "Jul – Oct 2025",
    region: "Healthcare",
    summary:
      "Spring Boot microservices for the Universal Provider Portal — hospital-payer integrations across 50+ partner hospitals.",
    stack: ["Java", "Spring Boot", "Apache Kafka", "PostgreSQL", "Redis", "Kubernetes", "Jenkins", "ArgoCD", "ELK"],
    certificate:
      "https://drive.google.com/file/d/1mw6YdjtR87CbEjollTi1pjNv_WN14vHa/view?usp=sharing",
    achievements: [
      {
        label: "Provider portal at 99.9% uptime",
        detail:
          "Engineered Spring Boot microservices for the Universal Provider Portal (UPP), supporting hospital-payer integrations across 50+ partner hospitals and 100K+ daily transactions at 99.9% uptime.",
        primary: true,
      },
      {
        label: "Throughput under load",
        detail:
          "Improved backend throughput to 300+ requests/second under concurrent load, a 3–4× improvement over the legacy implementation.",
        primary: true,
      },
      {
        label: "API latency",
        detail:
          "Optimized critical API response times by 30–35% by pairing PostgreSQL with a Redis caching layer for hot data.",
        primary: true,
      },
      {
        label: "ELK observability",
        detail:
          "Centralized logging and monitoring on the ELK Stack with structured logs and real-time Kibana dashboards, reducing MTTR for production incidents by 40%.",
      },
      {
        label: "Manual deployment effort",
        detail:
          "Automated ArgoCD-driven CI/CD deployments, halving manual deployment effort and enabling zero-downtime releases.",
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export type Project = {
  slug: string;
  name: string;
  category: string;
  year: string;
  /** Honest framing a reviewer asks for first — "Solo", "Take-home assignment". */
  context?: string;
  /** The problem, in one plain sentence. */
  problem: string;
  /** What I personally did. Omitted where it isn't confirmed — never guessed. */
  role?: string;
  tagline: string;
  description: string;
  highlights: string[];
  stack: string[];
  /** Headline numbers shown on the case study. */
  stats?: { value: string; label: string }[];
  /** Omitted for private repositories. */
  repo?: string;
  /** Longer design write-up, linked beside the source. */
  docs?: string;
  /** The live product, linked as "Website" on the résumé. */
  website?: string;
  /** Printed on /resume (and so in the PDF), in this order: 1 first. */
  resume?: number;
  /** The résumé's own bullets for this project, worded as on the PDF. Falls back to highlights. */
  resumeBullets?: string[];
  /**
   * Present only on projects that earned a place in Selected Work. Every claim
   * here was checked against the repository's source, not its README.
   */
  caseStudy?: CaseStudy;
};

export type CaseStudy = {
  /** Panel colour, so each case study has its own identity within the palette. */
  tone: "navy" | "coral";
  /** One sentence: what it does and why that is hard. */
  statement: string;
  overview: string;
  /** The system's main path, in order — drawn as the architecture strip. */
  flowTitle: string;
  flow: { label: string; detail: string }[];
  highlights: { title: string; body: string }[];
  decisions: { title: string; body: string; href?: string }[];
  challenges: { title: string; body: string }[];
  /** Backed by commit history. */
  contribution: string;
  /** How the claims were verified, and where the verification stops. */
  verification?: string;
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "ekayu",
    name: "Ekayu",
    category: "Full-stack · Data",
    year: "Aug 2026 – Present",
    context: "Solo",
    problem: "A health log you can't trust is worse than none: entries must survive no signal, retries and multiple devices.",
    role: "Everything — schema, sync engine, security model, UI and CI.",
    tagline: "A private health & life record that works offline and never loses a write.",
    description:
      "A personal health and life-record app, built solo as a 7-package TypeScript monorepo on PostgreSQL and Supabase — 115 pages and 103 tables behind strict CI checks.",
    highlights: [
      "Append-only data model — edits add corrections instead of overwriting, so any past state stays queryable",
      "Offline sync built from scratch: a device-side queue and logical clocks to order cross-device edits",
      "Idempotency keys so retries never log the same dose or workout twice",
      "Closed by default — row-level security forced with zero policies, so the public API key reaches nothing, verified by a dedicated test suite",
    ],
    stats: [
      { value: "7", label: "packages" },
      { value: "103", label: "tables" },
      { value: "150", label: "test files" },
      { value: "99", label: "commits, solo" },
    ],
    stack: [
      "TypeScript",
      "Next.js",
      "React",
      "PostgreSQL",
      "Supabase",
      "Drizzle",
      "TanStack Query",
      "Zod",
      "Turborepo",
      "Vitest",
      "GitHub Actions",
    ],
    repo: "https://github.com/naitikjasani/NaitikOS",
    docs: "https://github.com/naitikjasani/NaitikOS/blob/main/docs/BLUEPRINT.md",
    website: "https://ekayu.vercel.app/",
    resume: 2,
    resumeBullets: [
      "Built a private health and life-record app as a 7-package TypeScript monorepo with Next.js, PostgreSQL and Supabase, spanning 115 pages and 103 tables with strict CI checks.",
      "Built offline sync from scratch with a device-side queue, logical clocks to order cross-device edits, and idempotency keys so retries never log the same dose or workout twice.",
      "Made the database closed by default with row-level security forced and zero policies, so the public API key reaches nothing; verified by a dedicated test suite.",
    ],
    caseStudy: {
      tone: "navy",
      statement:
        "An offline-first health record where every write survives no signal, retries and a second device, and is never silently lost.",
      overview:
        "Ekayu is a personal health and life record meant to be kept for decades: workouts, sleep, medication and more, logged from a phone in a gym basement or a laptop at a desk. The screens are the easy part. The hard part is that every number has to stay trustworthy through offline use, retries and edits from more than one device. I built it alone as a seven-package TypeScript monorepo on PostgreSQL.",
      flowTitle: "The write path",
      flow: [
        {
          label: "Device outbox",
          detail: "Each write is saved to IndexedDB with an idempotency key and a hybrid logical clock stamp before any network call.",
        },
        {
          label: "POST /api/events",
          detail: "The single way in: an auth guard, a Zod contract and payload validation. No client talks to the database directly.",
        },
        {
          label: "Idempotency claim",
          detail: "Each key is fresh, replayed or in flight. A replay gets the original response back, so the outbox can reconcile and move on.",
        },
        {
          label: "Event store",
          detail: "Append-only, deduplicated on event id, and committed in the same transaction as the row the event describes.",
        },
        {
          label: "Handlers",
          detail: "A unique (event, handler) ledger stops any handler running twice; repeated failures go to a dead-letter table.",
        },
      ],
      highlights: [
        {
          title: "Hybrid logical clocks",
          body: "A fixed-width encoding makes string order equal causal order, so ORDER BY in Postgres and sort() in JavaScript agree without parsing. A clock more than five minutes ahead is rejected as a fault, so one phone set to the wrong year can't drag every device's clock forward for good.",
        },
        {
          title: "Saved before the network",
          body: "Logging can't fail from the user's side. Outbox entries move from pending to sending to blocked over six backed-off attempts and are removed only on a 2xx response. A failed send never deletes anything.",
        },
        {
          title: "Idempotency that answers",
          body: "The server stores the original response, not just the key, and has an explicit in-flight state for when a tab and a service worker drain the same entry at the same moment.",
        },
        {
          title: "Closed by default",
          body: "Row-level security is forced on every table with no policies at all, so the public Supabase key reaches nothing. A dedicated test suite checks it against a real database in CI.",
        },
      ],
      decisions: [
        {
          title: "An outbox and a read cache, not full local-first sync",
          body: "SQLite in the browser plus a sync engine was rejected as solving a harder problem than the real one: staying usable with no signal.",
          href: "https://github.com/naitikjasani/NaitikOS/blob/main/docs/offline.md",
        },
        {
          title: "Events are a log, not a second source of truth",
          body: "Events point at the authoritative row instead of copying its values, and replaying them rebuilds views, never the data itself.",
          href: "https://github.com/naitikjasani/NaitikOS/blob/main/docs/adr/0005-domain-events-as-integration-log.md",
        },
        {
          title: "Corrections instead of overwrites",
          body: "Observations are immutable. An edit adds a correction, so any past state of the record can still be read back.",
        },
      ],
      challenges: [
        {
          title: "Two senders, one entry",
          body: "A browser tab and a service worker can retry the same queued write within milliseconds. The in-flight state makes the second one wait instead of writing twice.",
        },
        {
          title: "A dead-letter table that could itself fail",
          body: "Postgres only uses a partial unique index for ON CONFLICT if the statement repeats the index's WHERE clause. Without it, the first real failure would have crashed the code meant to record it.",
        },
        {
          title: "Tests that pass because they never ran",
          body: "If the database isn't reachable, integration tests skip quietly. CI checks the test output and fails the build when the security and schema suites were skipped.",
        },
      ],
      contribution: "Sole author: 99 commits between 3 August and 23 October 2026, covering the schema, sync engine, security model, interface and CI.",
      links: [
        { label: "Source code", href: "https://github.com/naitikjasani/NaitikOS" },
        { label: "Blueprint", href: "https://github.com/naitikjasani/NaitikOS/blob/main/docs/BLUEPRINT.md" },
        { label: "Offline design", href: "https://github.com/naitikjasani/NaitikOS/blob/main/docs/offline.md" },
      ],
    },
  },
  {
    slug: "eks-delivery-pipeline",
    name: "EKS Delivery Pipeline",
    category: "DevOps · Cloud",
    year: "Nov 2026",
    context: "Solo",
    problem: "Shipping should be boring: a bad release must roll itself back before users notice, and someone should hear about errors from an alert, not a customer.",
    role: "Everything: Terraform, pipeline, Kubernetes manifests, monitoring and the service itself.",
    tagline: "Commit to Kubernetes on AWS with zero-downtime rollouts and automatic rollback.",
    description:
      "A delivery pipeline for a small Node.js service: Terraform provisions AWS, Jenkins tests, builds and deploys each commit to EKS, and Prometheus, Grafana and Alertmanager watch the golden signals.",
    highlights: [
      "Zero-downtime rolling updates: 221 of 221 requests returned 200 during a full rollout",
      "A release that crashes on startup is rolled back automatically within 120 seconds",
      "Least-privilege CI identity scoped to one image repository and one Kubernetes namespace",
    ],
    resume: 1,
    resumeBullets: [
      "Built a commit-to-cluster pipeline for AWS EKS with Terraform, Jenkins, Docker and Kubernetes, using rolling updates designed for zero downtime and automatic rollback when new pods are not ready within 120 seconds.",
      "Added Prometheus metrics, a Grafana dashboard and four symptom-based alerts routed to Slack.",
    ],
    stats: [
      { value: "221/221", label: "requests served during a rollout" },
      { value: "120", label: "seconds to roll back a bad release" },
      { value: "4", label: "Terraform modules" },
      { value: "8", label: "decision records" },
    ],
    stack: [
          "AWS",
              "Docker",
      "Prometheus & Grafana",
      "GitHub Actions",
      "Node.js",
      "Express.js",
    ],
    repo: "https://github.com/naitikjasani/eks-delivery-pipeline",
    docs: "https://github.com/naitikjasani/eks-delivery-pipeline/blob/main/docs/ARCHITECTURE.md",
    caseStudy: {
      tone: "coral",
      statement:
        "Every commit goes from test to Kubernetes on AWS with zero-downtime rollouts, automatic rollback and alerts on the symptoms users would notice.",
      overview:
        "A complete delivery pipeline around a deliberately small Node.js service. Terraform builds the AWS network, the EKS cluster, an image registry and a least-privilege identity for CI. Jenkins tests, builds and deploys every commit, and Prometheus, Grafana and Alertmanager watch latency, traffic, errors and saturation. The service is tiny on purpose; the system around it is the project.",
      flowTitle: "From commit to cluster",
      flow: [
        {
          label: "Jenkins",
          detail: "Tests run inside the Dockerfile's test stage, so a failing test stops the build before an image exists.",
        },
        {
          label: "ECR",
          detail: "Each image is tagged with its commit SHA. Tags are immutable, and a re-run skips a tag that already exists.",
        },
        {
          label: "EKS rollout",
          detail: "No pod is removed until its replacement is Ready, with readiness probes and a pre-stop delay keeping traffic flowing.",
        },
        {
          label: "Rollback gate",
          detail: "If the new pods aren't Ready within 120 seconds, the pipeline runs kubectl rollout undo and fails the build.",
        },
        {
          label: "Alerts",
          detail: "Prometheus scrapes golden-signal metrics; four symptom-based alerts go through Alertmanager to Slack.",
        },
      ],
      highlights: [
        {
          title: "Zero downtime, by construction",
          body: "maxUnavailable is 0, readiness and liveness probes are separate, and on SIGTERM the server marks itself not ready, closes idle connections and finishes in-flight requests within the 30-second grace period.",
        },
        {
          title: "Least privilege, end to end",
          body: "The CI user can push to one ECR repository, describe one cluster and edit one namespace through EKS access entries, not the aws-auth ConfigMap. Containers run as non-root on a read-only filesystem with every Linux capability dropped.",
        },
        {
          title: "Metrics that won't overwhelm Prometheus",
          body: "Requests are labelled by the matched route pattern, never the raw URL, so label cardinality stays bounded. Health checks and scrapes are excluded so they don't drown real traffic.",
        },
        {
          title: "Cost guarded in CI",
          body: "Every push runs the tests, terraform fmt and validate, shellcheck, hadolint, kubeconform, a secret scan and a check that fails if a billable resource like a NAT gateway or load balancer appears.",
        },
      ],
      decisions: [
        {
          title: "Immutable commit-SHA image tags",
          body: "Every running pod traces back to an exact commit, and a tag can never be silently replaced.",
          href: "https://github.com/naitikjasani/eks-delivery-pipeline/blob/main/docs/adr/0004-immutable-sha-image-tags.md",
        },
        {
          title: "Public subnets, no NAT gateway",
          body: "A cost trade-off for a demo environment, recorded alongside what production would do instead: private subnets behind NAT.",
          href: "https://github.com/naitikjasani/eks-delivery-pipeline/blob/main/docs/adr/0001-public-subnets-no-nat.md",
        },
        {
          title: "Push-based deploys instead of GitOps",
          body: "Jenkins applies the manifests itself, so test, build, deploy and rollback read as one pipeline log. The record notes that production would use GitOps with ArgoCD instead.",
          href: "https://github.com/naitikjasani/eks-delivery-pipeline/blob/main/docs/adr/0006-push-based-deploys.md",
        },
        {
          title: "Grafana's memory limit, raised after measuring",
          body: "At 256 MiB Grafana was OOM-killed 30 times. Its measured working set was a steady ~703 MiB, so the limit went to 1 GiB.",
          href: "https://github.com/naitikjasani/eks-delivery-pipeline/blob/main/docs/adr/0008-grafana-memory-limit.md",
        },
      ],
      challenges: [
        {
          title: "A release that passes its tests but crashes",
          body: "Tests can't catch a missing production setting. The 120-second rollout gate does: the new pod crash-loops, the old pods keep serving, and the pipeline rolls back.",
        },
        {
          title: "Removing a pod without dropping requests",
          body: "Routing changes take a moment to reach every node. A five-second pre-stop sleep keeps the pod serving until traffic has moved away, and only then does shutdown begin.",
        },
        {
          title: "Draining pods must not be restarted",
          body: "Readiness and liveness are separate probes, so a pod that is busy or shutting down leaves the load balancer without being killed, which avoids restart storms.",
        },
      ],
      contribution: "Sole author: 12 commits between 16 and 18 November 2026.",
      verification:
        "Measured on a local kind cluster: 221 of 221 requests returned 200 during a rollout, a crashing release was rolled back, and the error-rate alert fired at 30.3%. The AWS Terraform is formatted and validated in CI on every push.",
      links: [
        { label: "Source code", href: "https://github.com/naitikjasani/eks-delivery-pipeline" },
        { label: "Architecture", href: "https://github.com/naitikjasani/eks-delivery-pipeline/blob/main/docs/ARCHITECTURE.md" },
        { label: "Decision records", href: "https://github.com/naitikjasani/eks-delivery-pipeline/tree/main/docs/adr" },
      ],
    },
  },
  {
    slug: "live-polling",
    name: "Live Polling System",
    category: "Full-stack · Real-time",
    year: "Feb 2026",
    context: "Take-home assignment",
    problem: "A classroom poll is only useful if every student sees the question and the results at the same moment.",
    role: "Built the React client and the Node.js/Socket.io server.",
    tagline: "Teachers ask, students answer, results update live.",
    description:
      "A real-time classroom polling app: teachers create timed polls, students vote from their own devices, and results, chat and the participant list update instantly over WebSockets.",
    highlights: [
      "Atomic vote writes in MongoDB, so a student can never vote twice on the same poll",
      "Sessions survive a page refresh; teachers can see and remove participants live",
    ],
    stack: ["React", "TypeScript", "Socket.io", "Node.js", "Express.js", "MongoDB", "Tailwind CSS"],
    repo: "https://github.com/naitikjasani/Live-Polling-System-Intervue",
  },
  {
    slug: "github-access-report",
    name: "GitHub Access Report",
    category: "Backend · API",
    year: "Mar 2026",
    problem: "Auditing repository access across an organization by hand means clicking through every repo's settings.",
    // TODO(naitik): add `role` once confirmed (solo or team?).
    tagline: "Who can access which repository, across a whole GitHub org.",
    description:
      "A Spring Boot service that walks the GitHub API and returns, for an organization, every user and the repositories they can reach.",
    highlights: [
      "Reactive WebClient fetches collaborators for all repositories in parallel, across paginated results",
      "Per-organization caching, explicit rate-limit errors and OpenAPI docs, with unit tests for each layer",
    ],
    stack: ["Java", "Spring Boot", "Spring WebFlux", "REST APIs", "OpenAPI"],
    repo: "https://github.com/naitikjasani/github-access-report-service",
  },
  {
    slug: "proximity-ad-delivery",
    name: "Proximity Ad Delivery",
    category: "IoT · Backend",
    year: "Oct 2024 – Feb 2025",
    problem: "Physical-space advertising can't tell who is nearby, so every passer-by gets the same ad.",
    // TODO(naitik): add `role` — this was a college project; say what part was yours.
    tagline: "Serving the right ad to the right device, by proximity.",
    description:
      "Raspberry Pi BLE nodes and an Express.js backend that detect nearby devices and serve personalized, AI-generated ads within a 5–10 m range.",
    highlights: [
      "Detects 20+ nearby BLE devices per node in under 100 ms",
      "Proximity-targeted, Gemini-generated ads drove 35–40% higher engagement",
    ],
    stack: ["Node.js", "Express.js", "Python", "Raspberry Pi", "BLE", "Gemini API", "MongoDB"],
    repo: "https://github.com/naitikjasani/CTIOT-Smart-Advertising",
  },
];

/* ------------------------------------------------------------------ */
/* Skills — also the catalogue Stack Match resolves against            */
/* ------------------------------------------------------------------ */

export type TechItem = {
  name: string;
  note: string;
  /** Lower-case spellings a recruiter might type or a JD might contain. */
  aliases?: string[];
};

export type TechGroup = {
  id: string;
  label: string;
  items: TechItem[];
};

export const techGroups: TechGroup[] = [
  {
    id: "languages",
    label: "Languages",
    items: [
      { name: "Java", note: "Spring Boot microservices at Bajaj Finserv Health" },
      { name: "TypeScript", note: "OZi order service and the Ekayu monorepo", aliases: ["ts"] },
      { name: "JavaScript", note: "Node.js runtime & scripting", aliases: ["js", "es6"] },
      { name: "Python", note: "IoT nodes, scripting & automation" },
      { name: "SQL", note: "Schema design and query tuning" },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    items: [
      { name: "React", note: "Ekayu, admin UIs and this site", aliases: ["reactjs", "react.js"] },
      { name: "Next.js", note: "App Router — Ekayu's 115 pages and this site", aliases: ["nextjs", "next"] },
      { name: "Tailwind CSS", note: "Design systems and responsive layouts", aliases: ["tailwind", "tailwindcss"] },
      { name: "HTML & CSS", note: "Semantic, accessible markup", aliases: ["html", "css", "html5", "css3"] },
      { name: "GSAP", note: "Scroll, Flip and drag interactions on this site", aliases: ["greensock", "animations"] },
      { name: "Framer Motion", note: "Small interface transitions", aliases: ["framer"] },
    ],
  },
  {
    id: "backend",
    label: "Backend & Frameworks",
    items: [
      { name: "Node.js", note: "Production order service at OZi", aliases: ["node", "nodejs"] },
      { name: "Express.js", note: "Lean REST service layer", aliases: ["express", "expressjs"] },
      { name: "NestJS", note: "Structured, modular Node services", aliases: ["nest"] },
      {
        name: "Spring Boot",
        note: "Healthcare microservices and the GitHub Access Report service",
        aliases: ["spring", "springboot", "spring webflux", "webflux"],
      },
      {
        name: "REST APIs",
        note: "Versioned, typed contracts",
        aliases: ["rest", "restful", "api design", "openapi", "swagger"],
      },
      {
        name: "WebSockets",
        note: "Live results and chat in Live Polling",
        aliases: ["socket.io", "socketio", "websocket", "real-time", "realtime"],
      },
      { name: "gRPC", note: "Typed service-to-service calls", aliases: ["grpc", "protobuf"] },
      { name: "Microservices", note: "Clear service boundaries", aliases: ["microservice"] },
    ],
  },
  {
    id: "data",
    label: "Databases",
    items: [
      { name: "MySQL", note: "Transactional order data at OZi" },
      { name: "PostgreSQL", note: "Provider portal and Ekayu's 103 tables", aliases: ["postgres", "psql"] },
      { name: "MongoDB", note: "Live Polling and IoT event storage", aliases: ["mongo"] },
      { name: "Redis", note: "Hot-read caching, −30–35% latency", aliases: ["caching"] },
      { name: "Supabase", note: "Postgres with forced row-level security" },
    ],
  },
  {
    id: "messaging",
    label: "Distributed Systems",
    items: [
      {
        name: "AWS SQS (FIFO)",
        note: "Ordered workflows with claim-based redrive",
        aliases: ["sqs", "aws sqs", "sqs fifo", "aws sqs fifo", "message queue", "queues"],
      },
      { name: "Apache Kafka", note: "Event streaming at OZi and Bajaj Finserv Health", aliases: ["kafka"] },
      {
        name: "Event-Driven",
        note: "Decoupled producers & consumers",
        aliases: ["event driven", "event-driven architecture", "eda"],
      },
      { name: "Distributed Systems", note: "Consistency, ordering, failure modes", aliases: ["distributed"] },
      { name: "Idempotency", note: "Retries that never double-charge", aliases: ["idempotent"] },
    ],
  },
  {
    id: "infra",
    label: "Cloud & DevOps",
    items: [
      { name: "AWS", note: "SQS at OZi; EKS, ECR, IAM and S3 in Terraform", aliases: ["amazon web services", "ec2", "s3", "eks", "ecr", "iam"] },
      { name: "Kubernetes", note: "Zero-downtime rollouts with automatic rollback", aliases: ["k8s", "kubectl"] },
      { name: "Terraform", note: "Modular AWS network, cluster, registry and IAM", aliases: ["iac", "infrastructure as code"] },
      { name: "Jenkins", note: "Pipeline as code: test, build, push, deploy", aliases: ["jenkinsfile"] },
      { name: "Docker", note: "Reproducible service images", aliases: ["containers"] },
      { name: "GitHub Actions", note: "CI checks on every push", aliases: ["ci", "ci/cd", "cicd"] },
      { name: "ArgoCD", note: "GitOps, zero-downtime releases", aliases: ["argo", "gitops", "argo cd"] },
      { name: "Vercel", note: "Ships Ekayu and this site" },
    ],
  },
  {
    id: "observability",
    label: "Observability",
    items: [
      { name: "SLOs & Error Budgets", note: "Built into OZi's observability platform", aliases: ["slo", "slos", "sre"] },
      { name: "ELK", note: "Centralized logs & Kibana dashboards, −40% MTTR", aliases: ["elasticsearch", "kibana", "logstash", "elk stack"] },
      { name: "Sentry", note: "Error tracking & alerting" },
      { name: "Prometheus & Grafana", note: "Golden-signal dashboards and symptom-based alerts", aliases: ["prometheus", "grafana", "alertmanager"] },
      { name: "Structured Logging", note: "Correlated logs across services", aliases: ["logging", "monitoring", "observability"] },
    ],
  },
  {
    id: "quality",
    label: "Testing & Core CS",
    items: [
      { name: "Jest", note: "Unit & integration suites — 180+ tests on one feature", aliases: ["unit testing", "testing"] },
      { name: "Puppeteer", note: "End-to-end browser testing", aliases: ["e2e", "end-to-end testing"] },
      { name: "System Design", note: "Capacity & failure modelling", aliases: ["hld", "lld"] },
      { name: "OOP", note: "Clean, testable domain models", aliases: ["object oriented", "object-oriented"] },
      { name: "DSA", note: "1000+ problems on LeetCode & Codeforces", aliases: ["data structures", "algorithms"] },
    ],
  },
];

/**
 * Terms a job description may contain that aren't in the catalogue —
 * scanned so pasted JDs report gaps honestly instead of silently ignoring them.
 */
export const knownGapTerms = [
  "Go",
  "Golang",
  "Angular",
  "Vue",
  "Svelte",
  "Redux",
  "React Native",
  "Flutter",
  "Ansible",
  "GraphQL",
  "Rust",
  "C++",
  "C#",
  ".NET",
  "Django",
  "Flask",
  "FastAPI",
  "GCP",
  "Azure",
  "Cassandra",
  "DynamoDB",
  "RabbitMQ",
  "Elixir",
  "Scala",
  "Kotlin",
];

/* ------------------------------------------------------------------ */
/* Education & leadership                                              */
/* ------------------------------------------------------------------ */

export const education = {
  degree: "B.Tech, Computer Science & Engineering",
  school: "The LNM Institute of Information Technology, Jaipur",
  period: "Oct 2022 – May 2026",
  grade: "CGPA 7.60 / 10",
};

export const leadership: { role: string; org: string }[] = [
  { role: "Coordinator", org: "Table Tennis Club" },
  { role: "Executive Member", org: "Training & Placement Cell" },
  { role: "Member", org: "Entrepreneurship Club" },
];

/** Technical skills exactly as printed on the résumé PDF (the site's catalogue is techGroups). */
export const resumeSkills: { label: string; items: string }[] = [
  { label: "Languages", items: "Java, TypeScript, JavaScript, Python, SQL" },
  { label: "Backend & Frameworks", items: "Node.js, Express.js, NestJS, Spring Boot, REST APIs, gRPC, Microservices" },
  { label: "Frontend", items: "React, Next.js" },
  { label: "Databases", items: "MySQL, PostgreSQL, MongoDB, Redis, Supabase" },
  {
    label: "Messaging & Architecture",
    items: "AWS SQS (FIFO), Apache Kafka, Event-Driven Architecture, Distributed Systems, Idempotency",
  },
  {
    label: "Cloud & DevOps",
    items: "AWS (EC2, S3, SQS, EKS), Docker, Kubernetes, Terraform, Jenkins, GitHub Actions, ArgoCD, CI/CD, Git",
  },
  { label: "Observability", items: "ELK, Sentry, Prometheus, Grafana" },
  { label: "Testing", items: "Jest, Puppeteer, unit, integration and end-to-end testing" },
  {
    label: "Core CS",
    items: "Data Structures & Algorithms (1000+ problems on LeetCode & Codeforces), OOP, System Design",
  },
];

/* ------------------------------------------------------------------ */
/* Timeline — chronological, built from verified entries only          */
/* ------------------------------------------------------------------ */

export type TimelineEntry = {
  date: string;
  kind: "Work" | "Internship" | "Education" | "Project";
  title: string;
  org: string;
  body: string;
  points?: string[];
};

export const timeline: TimelineEntry[] = [
  {
    date: "Oct 2022",
    kind: "Education",
    title: "B.Tech, Computer Science & Engineering",
    org: "The LNM Institute of Information Technology, Jaipur",
    body: "Started CSE at LNMIIT; later coordinated the Table Tennis Club and served on the Training & Placement Cell.",
  },
  {
    date: "Oct 2024",
    kind: "Project",
    title: "Proximity Ad Delivery",
    org: "IoT project",
    body: "Raspberry Pi BLE nodes detecting 20+ devices in under 100 ms, serving Gemini-generated ads by proximity.",
  },
  {
    date: "Jul 2025",
    kind: "Internship",
    title: "Software Engineer Intern, Backend",
    org: "Bajaj Finserv Health",
    body: "Spring Boot microservices for the Universal Provider Portal: 50+ partner hospitals, 100K+ daily transactions.",
    points: ["3–4× throughput, 300+ req/s", "−40% incident resolution time with ELK", "−30–35% API latency with Redis"],
  },
  {
    date: "May 2026",
    kind: "Internship",
    title: "SDE Intern",
    org: "OZi",
    body: "May – Sep 2026. Order, returns and observability services for a quick-commerce platform, in Node.js and TypeScript.",
    points: ["SQS FIFO workflows with duplicate-safe wallet settlement", "Observability across 26 data sources", "Return pickup capacity, 180+ tests"],
  },
  {
    date: "May 2026",
    kind: "Education",
    title: "Graduated, CGPA 7.60",
    org: "LNMIIT, Jaipur",
    body: "Finished the B.Tech alongside 1000+ problems solved on LeetCode and Codeforces.",
  },
  {
    date: "Aug 2026",
    kind: "Project",
    title: "Ekayu",
    org: "Solo project",
    body: "Started an offline-first health record: 7 packages, 115 pages, 103 tables, append-only data and forced row-level security.",
  },
  {
    date: "Nov 2026",
    kind: "Project",
    title: "EKS Delivery Pipeline",
    org: "Solo project",
    body: "Terraform, Jenkins and Kubernetes on AWS: zero-downtime rollouts, automatic rollback and Prometheus alerting.",
  },
];

/* ------------------------------------------------------------------ */
/* Principles — rules experienced engineers keep returning to,          */
/* each credited to the person or book that put it best.                */
/* ------------------------------------------------------------------ */

export type Principle = { title: string; claim: string; source: string };

export const principles: Principle[] = [
  {
    title: "Start simple",
    claim:
      "Every complex system that works grew out of a simple one that worked. Ship the smallest version that does the job, then let real use tell you what to add.",
    source: "Gall's Law — John Gall, Systemantics (1975)",
  },
  {
    title: "Make it work first",
    claim:
      "Make it work, make it right, make it fast, in that order. Optimise only what a measurement says is slow.",
    source: "Kent Beck",
  },
  {
    title: "Boring by default",
    claim:
      "Proven tools have known failure modes. Spend novelty only where it buys a real advantage, and keep everything else predictable.",
    source: "Dan McKinley, “Choose Boring Technology” (2015)",
  },
  {
    title: "Design for failure",
    claim:
      "Networks drop, disks fill and dependencies time out. Assume every call can fail and decide in advance what happens when it does.",
    source: "Werner Vogels, Amazon CTO: “Everything fails, all the time.”",
  },
  {
    title: "Change without fear",
    claim:
      "A codebase is only healthy if you can make a valuable change safely. Tests and code review are what make that possible.",
    source: "Titus Winters, Software Engineering at Google: “Fear is not an acceptable basis for engineering.”",
  },
  {
    title: "Humility, respect, trust",
    claim:
      "Software is built by teams. Critique the code, not the person; ask for help early; assume good intent in every review.",
    source: "Software Engineering at Google, “How to Work Well on Teams”",
  },
];

/** Names for the scrolling marquee — drawn from the skill catalogue, nothing extra. */
export const marqueeRows: string[][] = [
  ["Node.js", "TypeScript", "Java", "Spring Boot", "AWS SQS", "MySQL", "PostgreSQL", "Redis"],
  ["React", "Next.js", "Docker", "Kubernetes", "Terraform", "GitHub Actions", "Prometheus", "Supabase"],
];
