export const STATION_IDS = [
  "backlog",
  "source",
  "bench",
  "gate",
  "review",
  "artifact",
  "release",
  "observe",
  "loop",
] as const;

export type StationId = (typeof STATION_IDS)[number];

export type BenchChoice = "budget" | "forever" | "hide";

export type CheckState = "pending" | "running" | "pass" | "fail";

export type GateStatus = "idle" | "running" | "passed" | "failed";

export interface Station {
  id: StationId;
  index: string;
  name: string;
  part: string;
  owner: string;
  thesis: string;
  lesson: string;
  sources?: ReferenceId[];
}

export const STATIONS: Station[] = [
  {
    id: "backlog",
    index: "01",
    name: "Backlog",
    part: "Work order",
    owner: "Product",
    thesis:
      "People decide what to build. Nothing enters the factory as a vibe. A work order names the break, who feels it, and how you will know it is fixed.",
    lesson:
      "Later stations do not invent the goal. Review, the gate, and production all check the change against this card. If the checks are fuzzy, every argument downstream is about a different change. Judgment is cheapest here. A wrong goal costs more at every station after it.",
    sources: ["osmani"],
  },
  {
    id: "source",
    index: "02",
    name: "Source",
    part: "Branch",
    owner: "Agent",
    thesis:
      "The repo is the memory of the factory. Main stays shippable. A branch is a parallel timeline with a name.",
    lesson:
      "A commit is a snapshot with a parent, not a file you overwrite. Cutting a branch does not change main. It only gives the next snapshot a place to land so other work can keep shipping.",
  },
  {
    id: "bench",
    index: "03",
    name: "Bench",
    part: "Edit",
    owner: "Agent",
    thesis:
      "An agent builds the change here. It edits a file, runs it in its sandbox, and looks. It is the fastest station, and the least trustworthy.",
    lesson:
      "The sandbox knows its own env, its half-written files, and its lucky runs. The factory does not. What leaves the bench is a commit. That is a snapshot someone else can check out on a clean machine.",
    sources: ["iusztin"],
  },
  {
    id: "gate",
    index: "04",
    name: "Gate",
    part: "Checks",
    owner: "The factory",
    thesis:
      "The gate runs the same checks, on a clean machine, from the snapshot. Not from the agent's sandbox. It runs before any person reads the change.",
    lesson:
      "Lint, types, tests, and a build are a recipe. If they pass only in the sandbox, they are not a gate. A red check sends the snapshot back. Main does not move. A check earns trust when it is cheap, runs every time, and is hard to fake.",
    sources: ["osmani"],
  },
  {
    id: "review",
    index: "05",
    name: "Review",
    part: "Diff",
    owner: "Human reviewer",
    thesis:
      "The checks already passed. Review is where judgment lives. A person reads the diff, not the intention, and decides if it meets the work order.",
    lesson:
      "A diff is the only thing that changed: removed lines, added lines, nothing else. Approval is the last call before the change is sealed. It is not a compliment. The agent that wrote the change is the worst judge of it. Review the session, not only the PR. Some decisions never show up in the diff.",
    sources: ["osmani", "iusztin", "savkin-review"],
  },
  {
    id: "artifact",
    index: "06",
    name: "Artifact",
    part: "Digest",
    owner: "The factory",
    thesis:
      "Once the gate passes and a person approves, the build is sealed: a name, a version, and a digest. That object is what ships. Not the branch.",
    lesson:
      "Rebuilding later, even from the same commit, can pick up a different clock, toolchain, or dependency. The digest is the proof you promoted the bytes you tested.",
  },
  {
    id: "release",
    index: "07",
    name: "Release",
    part: "Environment",
    owner: "On call",
    thesis:
      "Preview, staging, and production are places a digest runs. Promotion moves the same bytes. It does not compile them again.",
    lesson:
      "What changes between environments is config: keys, traffic, data. The code does not. If production is a rebuild, you are shipping something the gate never saw.",
  },
  {
    id: "observe",
    index: "08",
    name: "Observe",
    part: "Signal",
    owner: "On call",
    thesis:
      "Deploy is not the last station. Production is a station, and it talks back in errors, latency, and logs.",
    lesson:
      "A factory that stops at release only knows that the bytes arrived. The signal tells you whether the work order was actually met, for the people who hit the real path.",
  },
  {
    id: "loop",
    index: "09",
    name: "Return",
    part: "Loop",
    owner: "Product",
    thesis:
      "The signal becomes the next work order. A factory is the loop, not the moment of deploy.",
    lesson:
      "CHK-184 left a trace: the timeout budget is invisible to the people who will debug the next incident. That trace is backlog, not a victory lap. Write down what actually happened, so the next change starts from it.",
    sources: ["savkin"],
  },
];

export const ORDER = "CHK-184";

export const CRITERIA = [
  "The customer sees a failure only after the provider answers, or after 8 seconds.",
  "One retry covers a dropped connection.",
  "A retry never creates a second charge.",
];

export const CHECKS = ["Lint", "Types", "Tests", "Build"] as const;

export const HISTORY = [
  { sha: "a14c0d2", message: "Add the checkout form" },
  { sha: "91ab330", message: "Wire the payment client" },
  { sha: "4e88c19", message: "Release 1.4.1" },
];

export const BRANCH = "fix/checkout-timeout";
export const COMMIT = { sha: "b7e21a4", message: "Raise the charge timeout and key the retry" };

/** The commit message the agent writes for each bench edit. */
export const COMMIT_MESSAGE: Record<BenchChoice, string> = {
  budget: COMMIT.message,
  forever: "Remove the charge timeout",
  hide: "Catch charge errors and show success",
};
export const DIGEST = "sha256:9f3ac21e8b";
export const VERSION = "1.4.2";

export function stationById(id: StationId): Station {
  return STATIONS[stationIndex(id)];
}

export function stationIndex(id: StationId): number {
  return STATION_IDS.indexOf(id);
}

export function nextStation(id: StationId): StationId | null {
  const i = stationIndex(id);
  return i < STATION_IDS.length - 1 ? STATION_IDS[i + 1] : null;
}

export const LOCK_REASON: Record<StationId, string> = {
  backlog: "",
  source: "Accept the work order first. The line does not start from a vague idea.",
  bench: "Cut a branch first, so main stays shippable while the agent edits.",
  gate: "Commit the edit. The gate checks a snapshot, not an unsaved buffer.",
  review: "Run the gate first. A person only reads a change the checks could not reject.",
  artifact: "Nothing is sealed until the gate passes and a person approves.",
  release: "Promote a sealed digest. Do not ship a folder from a laptop.",
  observe: "Production has to be running this digest before its signal means anything.",
  loop: "Read the production signal. The next work order comes from what actually happened.",
};

export const PARTS: { name: string; station: string; definition: string; here: string }[] = [
  {
    name: "Work order",
    station: "Backlog",
    definition: "A small contract: problem, who is hurt, and the checks that define done.",
    here: "CHK-184 says slow cards time out at 800ms and a retry must not double-charge.",
  },
  {
    name: "Repo",
    station: "Source",
    definition: "The tree of files plus the history of snapshots. It is the factory's memory.",
    here: "payments/timeout.ts is the file. Main's tip is 4e88c19, release 1.4.1.",
  },
  {
    name: "Branch",
    station: "Source",
    definition: "A name pointing at a commit, off to the side of main, so unfinished work is not what customers run.",
    here: "fix/checkout-timeout is cut from 4e88c19. Main does not move.",
  },
  {
    name: "Commit",
    station: "Bench",
    definition: "An immutable snapshot: tree, parent, author, message. History is a chain of these.",
    here: "b7e21a4 is the snapshot the gate and review will both look at. Not the agent's sandbox.",
  },
  {
    name: "Gate",
    station: "Gate",
    definition: "A fixed recipe of checks run on a clean machine from a named snapshot.",
    here: "Lint, types, tests, build. A failing test stops the line. Main stays at 4e88c19.",
  },
  {
    name: "Diff",
    station: "Review",
    definition: "The lines removed and the lines added between two snapshots. Intention does not appear in it.",
    here: "Mina reads only what b7e21a4 changed in payments/timeout.ts, after the gate passed.",
  },
  {
    name: "Artifact",
    station: "Artifact",
    definition: "The sealed output of a passing gate and an approved review: version plus digest. The thing you promote.",
    here: "checkout-web 1.4.2, sha256:9f3ac21e8b, built from b7e21a4.",
  },
  {
    name: "Environment",
    station: "Release",
    definition: "A place an artifact runs. Preview, staging, and production differ by config and traffic, not by source.",
    here: "All three run digest 9f3ac21e8b. Production is a promotion, not a rebuild.",
  },
  {
    name: "Signal",
    station: "Observe",
    definition: "What the running artifact reports: errors, latency, logs. The factory listening to itself.",
    here: "Checkout errors per minute fall after the promotion. The 800ms timeouts stop.",
  },
  {
    name: "Loop",
    station: "Return",
    definition: "Signal turned back into a work order. Without this, the factory only repeats itself.",
    here: "CHK-221 asks to show the timeout budget, because CHK-184 was invisible while it was broken.",
  },
];

export const ERRORS = [48, 51, 46, 55, 62, 58, 64, 19, 11, 7, 5, 4];

export const LOGS = [
  { time: "14:02:11", text: "checkout timeout  provider=slow  duration=801ms" },
  { time: "14:11:02", text: "checkout ok       provider=slow  duration=2401ms  retry=1" },
  { time: "14:14:40", text: "checkout ok       provider=slow  duration=1904ms  retry=0" },
];

export type BuiltOnId = "osmani" | "iusztin" | "savkin" | "savkin-review";

export type ReadingId =
  | "copilot-multi-agent-review"
  | "aws-gated-review"
  | "runway-software-factory"
  | "crbugbench"
  | "secprbench"
  | "spec-sign-off"
  | "harness-evals"
  | "spec-drift"
  | "coderabbit"
  | "gh-agentic-security"
  | "nvidia-sandbox"
  | "nvidia-agents-md"
  | "gcloud-trusted-files"
  | "owasp-agents"
  | "owasp-ai-coding"
  | "owasp-ai-coding-update"
  | "anthropic-auto-mode"
  | "dora-roi"
  | "dora-small-batches"
  | "port-self-healing"
  | "ms-spec-driven"
  | "specguardbench"
  | "spec-growth"
  | "reviewbench"
  | "review-bench-rots"
  | "ci-loop-guards"
  | "ironbee"
  | "pace-bench"
  | "asf-1"
  | "observability-brief-replay"
  | "cortex"
  | "stepto-progressive"
  | "reveneau-progressive"
  | "dora-2025"
  | "dx-state-ai"
  | "dx-q3-2026"
  | "oreilly-review-record"
  | "gitlab-ship-agents"
  | "monday-agent-keys"
  | "willison-external-sandboxes"
  | "gold-islo-factories"
  | "brennan-sandbox-egress"
  | "gh-merge-queue"
  | "gh-hosted-runners"
  | "dora-ci"
  | "enterprise-2x"
  | "meta-ai-review"
  | "impossiblebench"
  | "hacktrace"
  | "post-merge-fate"
  | "npm-provenance-census"
  | "gh-slsa-changelog"
  | "gh-attestations"
  | "gh-environments"
  | "llms-txt"
  | "mcp-spec"
  | "connell-agent-mistakes"
  | "rosentswaig-ai-native-review"
  | "ambig-swe"
  | "clarifygpt"
  | "minimumcd-immutable"
  | "gh-protected-branches"
  | "coderabbit-governance"
  | "oneuptime-build-once"
  | "spotify-portal-token-usage"
  | "spotify-portal-ai-plugins"
  | "anwar-specs-not-prompts"
  | "vacic-software-factory"
  | "linearb-benchmarks-2026"
  | "linearb-review-bottleneck"
  | "kraishan-not-all-agents"
  | "dora-wip-limits"
  | "mawer-agent-wip"
  | "newman-level-up"
  | "goel-over-edit"
  | "aws-gated-review"
  | "sonar-agentic-pipelines"
  | "sre-postmortem-culture"
  | "sre-slo-chapter"
  | "sre-workbook-alerting-slos"
  | "dora-monitoring-observability"
  | "deepkeep-securing-agentic-coding"
  | "nist-ai-rmf"
  | "claude-code-hooks";

export type ReferenceId = BuiltOnId | ReadingId;

export interface Reference {
  id: ReferenceId;
  title: string;
  author: string;
  publication: string;
  date: string;
  url: string;
  took: string;
}

/** The four pieces Line started from. */
export const REFERENCES: Reference[] = [
  {
    id: "osmani",
    title: "Software Factories, Light and Dark",
    author: "Addy Osmani",
    publication: "AddyOsmani.com",
    date: "20 July 2026",
    url: "https://addyosmani.com/blog/software-factories/",
    took: "The closed loop from intent to production signal and back. Verification, not generation, is the bottleneck.",
  },
  {
    id: "iusztin",
    title: "Inside a Software Factory",
    author: "Paul Iusztin",
    publication: "O'Reilly Radar",
    date: "4 September 2026",
    url: "https://www.oreilly.com/radar/inside-a-software-factory/",
    took: "The factory as stages of the lifecycle, and where the human belongs in it.",
  },
  {
    id: "savkin",
    title: "A Software Factory Is a Workflow, Not a Product. Build One in 20 Minutes.",
    author: "Victor Savkin",
    publication: "Nx Blog",
    date: "6 August 2026",
    url: "https://nx.dev/blog/software-factory-workflow-not-product",
    took: "The factory is ordinary steps wired together. Record what happened once it has.",
  },
  {
    id: "savkin-review",
    title: "Building Interactive Agentic Code Reviews in 20 Minutes",
    author: "Victor Savkin",
    publication: "Nx Blog",
    date: "12 August 2026",
    url: "https://nx.dev/blog/building-interactive-agentic-code-reviews",
    took: "A review bot pre-reviews in the background. The person reviews the session and talks to the agent.",
  },
];

/** Newer pieces behind the labelled recommendations. Titles are quoted as published. */
export const FURTHER_READING: { heading: string; collapsed?: boolean; refs: Reference[] }[] = [
  {
    heading: "November 2026",
    refs: [
      {
        id: "copilot-multi-agent-review",
        title: "More agents, fewer blind spots: Inside GitHub Copilot code review",
        author: "GitHub",
        publication: "GitHub Blog",
        date: "30 November 2026",
        url: "https://github.blog/ai-and-ml/github-copilot/more-agents-fewer-blind-spots-inside-github-copilot-code-review/",
        took: "Several smaller reviewers, each with a different focus, merged by voting or an aggregator agent, beat one stronger reviewer in one vendor's benchmark. One vendor's production system, not evidence of wide adoption.",
      },
      {
        id: "runway-software-factory",
        title: "Building a Software Factory",
        author: "Alejandro Alvarez",
        publication: "Runway",
        date: "20 November 2026",
        url: "https://runway.com/news/engineering/building-a-software-factory",
        took: "Risk comes from the paths a change touches, and specific paths can only lower how far an agent may approve. Database migrations, CI and deploy configuration, secrets, and authentication stay with a person, who still approves.",
      },
      {
        id: "brennan-sandbox-egress",
        title: "Coding Agent Sandboxes That Contain Prompt Injection",
        author: "Rachel Brennan",
        publication: "PastAGI",
        date: "18 November 2026",
        url: "https://pastagi.com/guides/coding-agent-sandboxes-egress-guide/",
        took: "The agent never holds the token. A proxy outside the sandbox injects a scoped token only for an allowed destination, so a prompt injection cannot spend a credential the sandbox never saw.",
      },
      {
        id: "anwar-specs-not-prompts",
        title:
          "Specs, Not Prompts: Putting Machine-Readable Intent Back at the Center of the Development Lifecycle",
        author: "Ashif Anwar",
        publication: "IEEE Computer Society",
        date: "17 November 2026",
        url: "https://www.computer.org/publications/tech-news/research/specification-driven-agentic-software",
        took: "Accept the work order's specification, including intent, acceptance checks, constraints, and out of scope, before any coding agent writes code.",
      },
      {
        id: "aws-gated-review",
        title: "Building a gated review pipeline for AI coding agents on AWS",
        author: "Owen Hawkins, Chris Williams and Trevor Schiavone",
        publication: "AWS DevOps Blog",
        date: "17 November 2026",
        url: "https://aws.amazon.com/blogs/devops/building-a-gated-review-pipeline-for-ai-coding-agents-on-aws/",
        took: "After a person approves that specification, agents may build. The agent that writes the change still does not grade its own work. Assign the risk tier from the paths and files a change touches, not from what the author declares. Review related changes together so a high-risk change cannot be split into low-risk pieces. A person still approves every tier, and that decision is never delegated.",
      },
      {
        id: "gold-islo-factories",
        title: "Introducing Islo: the safe way to run enterprise software factories",
        author: "Adam Gold",
        publication: "Islo",
        date: "17 November 2026",
        url: "https://islo.dev/blog/launching-islo-enterprise-software-factories/",
        took: "Credentials are injected at a gateway, so they never sit inside the environment an agent can read and leak.",
      },
      {
        id: "willison-external-sandboxes",
        title: "External sandboxes for coding agents",
        author: "Simon Willison",
        publication: "Primeradiant",
        date: "16 November 2026",
        url: "https://blog.primeradiant.com/external-sandboxes-for-coding-agents/",
        took: "A proxy outside the sandbox adds the real API key only on a request to an allowed host. Inside the sandbox the agent sees a placeholder, and the key itself stays where the agent cannot read it.",
      },
    ],
  },
  {
    heading: "Sep to Oct 2026",
    refs: [
      {
        id: "connell-agent-mistakes",
        title: "AI coding agent mistakes: what broke and the lessons learned",
        author: "Andrew Connell",
        publication: "andrewconnell.com",
        date: "30 October 2026",
        url: "https://www.andrewconnell.com/articles/ai-coding-agent-mistakes-lessons-learned/",
        took: "Before merge, record the behaviour the change should produce as a small check, such as a request and the response it should return. Run that same check after the deploy, and close the work order only when it passes. A green run, a closed issue, or a finished deploy does not by itself show the change works.",
      },
      {
        id: "rosentswaig-ai-native-review",
        title: "Accelerating the Software Factory: Code Review for an AI-Native Team",
        author: "Asaf Rosentswaig",
        publication: "Daylight",
        date: "28 October 2026",
        url: "https://daylight.ai/blog/code-review-for-an-ai-native-team",
        took: "Split a feature into small changes that can each clear review quickly, and gather the risky lines into one focused pull request. An AI judge only scores impact. Fixed rules, read from the main branch, decide the lane, and a new push withdraws an approval tied to the exact commit. Tested on real, labelled pull requests, with the bar that no change needing a person lands in the low lane. Daylight then approves that low lane automatically, with no person.",
      },
      {
        id: "monday-agent-keys",
        title: "How We Gave AI Agents the Keys to Production and Still Sleep at Night",
        author: "Pablo Sebastian Martinez",
        publication: "monday AI engineering",
        date: "26 October 2026",
        url: "https://engineering.monday.com/how-we-gave-ai-agents-the-keys-to-production-and-still-sleep-at-night/",
        took: "Each agent run gets a fresh sandbox and a token scoped only to the repos that task needs. The token expires within about an hour, and nothing from the run carries into the next one. Every tool call is seen by a policy check. There is no general-purpose shell, HTTP, or eval tool that can bypass that check.",
      },
      {
        id: "secprbench",
        title: "Can Agentic Code Review Catch Vulnerabilities Before They Are Merged?",
        author: "Yihan Yang et al.",
        publication: "arXiv",
        date: "24 October 2026",
        url: "https://arxiv.org/abs/2610.33509",
        took: "SecPRBench: 265 real changes that introduced a security flaw, from nine critical systems such as Firefox, V8 and OpenSSL. Review-agent recall ranged from 32.5% to 78.1% across eight models, and in 68% of misses the agent pointed at the right file but argued the wrong mechanism. One new benchmark, not evidence of wide adoption.",
      },
      {
        id: "gitlab-ship-agents",
        title: "Redesign how your team ships software with AI agents",
        author: "Chandler Gibbons",
        publication: "GitLab Blog",
        date: "20 October 2026",
        url: "https://about.gitlab.com/blog/redesign-how-your-team-ships-software-with-ai-agents/",
        took: "Define expected behaviour up front, match review depth to risk, and record every agentic review decision so someone can inspect it later. A checkpoint nobody exercises is worse than none.",
      },
      {
        id: "oreilly-review-record",
        title: "Code Review After Code Gets Cheap",
        author: "Markus Eisele",
        publication: "O'Reilly Radar",
        date: "16 October 2026",
        url: "https://www.oreilly.com/radar/code-review-after-code-gets-cheap/",
        took: "Start review from a short record tying agreed behaviour to the checks that ran on this revision, and flag behaviour nobody asked for. Refresh the evidence when the code changes.",
      },
      {
        id: "hacktrace",
        title: "hacktrace: behavior-supervised detection of reward hacking during code generation",
        author: "Hao Jiang, Xin Li, Annan Wang and others",
        publication: "arXiv",
        date: "2 October 2026",
        url: "https://arxiv.org/abs/2610.03055",
        took: "A coding agent can pass by deleting the test that exposes the bug. In the authors' training runs, 82 to 91% of passing solutions were shortcuts until a monitor penalised them.",
      },
      {
        id: "dx-q3-2026",
        title: "State of AI Impact in Engineering: Q3 Report",
        author: "DX",
        publication: "getdx.com",
        date: "Q3 2026 data (July to September 2026), page undated",
        url: "https://getdx.com/report/state-of-ai-impact-in-engineering-q3-report/",
        took: "Where agents write the most code, PRs wait 105% longer for a first review, while PR throughput keeps rising. Review has not kept pace.",
      },
      {
        id: "meta-ai-review",
        title: "A Preliminary Analysis of the Impact of AI Assisted/Generated Code on Quality, Centrality and Review Time at Scale",
        author: "Audris Mockus, Peter C. Rigby, Don Stewart, Chandra Maddila, Nachiappan Nagappan",
        publication: "ESEM 2026 (LIPIcs)",
        date: "September 2026",
        url: "https://drops.dagstuhl.de/storage/00lipics/lipics-vol394-esem2026/LIPIcs.ESEM.2026.93/LIPIcs.ESEM.2026.93.pdf",
        took: "A counterpoint. At Meta, diffs with AI code were reviewed faster once context was controlled for. Review load is not slower everywhere, so measure your own.",
      },
      {
        id: "stepto-progressive",
        title: "More Code, Fewer Deployments: Why Progressive Delivery Is the Missing Half of Your AI Coding Strategy",
        author: "Igor Gazivoda",
        publication: "StepTo",
        date: "20 October 2026",
        url: "https://stepto.net/blog/progressive-delivery-feature-flags-ai-generated-code-release-safety-2026",
        took: "Agents raise change volume. Flags, canaries, and automated rollback shrink how many users meet a bad change.",
      },
      {
        id: "spotify-portal-token-usage",
        title: "Portal by Spotify cut my Claude Code token usage by 90%",
        author: "Dimitri Mazmanov",
        publication: "Spotify Engineering",
        date: "3 September 2026",
        url: "https://engineering.atspotify.com/2026/9/portal-by-spotify-cut-my-claude-code-token-usage-by-90",
        took: "Send grunt work, such as bulk file reads and boilerplate generation, to a cheaper model and keep the frontier model for judgment. Routing rules written only in agent config or CLAUDE.md were advisory and got ignored, so Spotify enforced them with PreToolUse hooks that block oversized reads and redirect them.",
      },
      {
        id: "spotify-portal-ai-plugins",
        title: "portal-ai-plugins",
        author: "Spotify",
        publication: "GitHub",
        date: "Undated",
        url: "https://github.com/spotify/portal-ai-plugins/",
        took: "The open plugins behind that write-up, including the hooks that enforce the routing.",
      },
      {
        id: "reveneau-progressive",
        title: "Releasing AI-written changes: flags, canaries and rollback",
        author: "Reveneau Editorial",
        publication: "Reveneau",
        date: "1 September 2026",
        url: "https://reveneau.com/guides/ai-native-delivery/progressive-delivery-for-ai-written-changes",
        took: "Separate deploy from release, widen on a named signal, and let anyone on call roll back. Practise the rollback.",
      },
      {
        id: "ironbee",
        title: "The Honest Raw LLM Code Review Benchmark: 21 Models, 7,980 Reviews, Every Number Open",
        author: "Serkan Özal",
        publication: "IronBee AI",
        date: "19 October 2026",
        url: "https://ironbee.ai/blog/the-honest-raw-llm-code-review-benchmark",
        took: "Raw models review as well as review tools, and scores shift between models and runs. Benchmark your own setup.",
      },
      {
        id: "pace-bench",
        title: "When Coding Agents Outpace Review: Evaluating PRD-Driven Development in Mature Enterprise Repositories",
        author: "Tianqi Liu and others",
        publication: "arXiv",
        date: "19 October 2026",
        url: "https://arxiv.org/abs/2610.26394",
        took: "With the same model and tasks, successive harness releases raised the mean score from 59.4 to 63.0.",
      },
      {
        id: "cortex",
        title: "Cortex: Measurement-Gated Evolution and Pruning of Coding-Agent Skills and Rules",
        author: "Samuele Giampieri",
        publication: "arXiv",
        date: "9 October 2026",
        url: "https://arxiv.org/abs/2610.14216",
        took: "Replay tasks with a new rule several times. Keep it only if it helps overall and breaks no task.",
      },
      {
        id: "specguardbench",
        title: "SpecGuardBench: Can Coding Agents Construct Reliable Validation Harnesses from Natural Language Specifications?",
        author: "Zhiqing Zhong, Mingyu Chen, Aoyang Fang, Yuzhong Zhang, Haoye Tian, Lionel Briand, Boxi Yu, Pinjia He",
        publication: "arXiv",
        date: "12 October 2026",
        url: "https://arxiv.org/abs/2610.16870",
        took: "No agent wrote checks faithful to the spec on more than 63% of tasks. Their checks copied the code, not the spec.",
      },
      {
        id: "spec-growth",
        title: "Implementing the Spec Growth Engine: Preventing Spec-Code Divergence, and Growing the Spec with Agents",
        author: "Hartwig Grabowski",
        publication: "arXiv",
        date: "8 October 2026",
        url: "https://arxiv.org/abs/2610.11725",
        took: "A drift check that needs no model can run as a pre-commit hook and refuse a drifting commit.",
      },
      {
        id: "reviewbench",
        title: "ReviewBench: An open benchmark for AI code review",
        author: "Michelle Zhou",
        publication: "The GitHub Blog",
        date: "5 October 2026",
        url: "https://github.blog/ai-and-ml/github-copilot/reviewbench-an-open-benchmark-for-ai-code-review/",
        took: "An open set of 219 real PRs with a fixed rubric, for testing a review agent before you trust it.",
      },
      {
        id: "review-bench-rots",
        title: "Martian's Code Review Bench: the \"#1\" claim rots in months",
        author: "aicodereview.io Editorial",
        publication: "aicodereview.io",
        date: "5 October 2026",
        url: "https://aicodereview.io/blog/martians-code-review-bench-the-1-claim-rots-in-months/",
        took: "Review bot rankings move within months. Re-test rather than trust a vendor's top spot.",
      },
      {
        id: "ci-loop-guards",
        title: "CI Failure to Fix: The AI Agent CI Loop That Doesn't Thrash",
        author: "Russell Winslow",
        publication: "Automater Intel",
        date: "13 September 2026",
        url: "https://automater.ai/intel/ci-agent-fix-loop-guards/",
        took: "Cap fix attempts, retry only on a new failure, and hand fixes to tests, CI config, or lockfiles to a person.",
      },
      {
        id: "crbugbench",
        title:
          "(When) Should a Software Factory be Lights-off? Benchmarking Code Review Agents on Bug Detection",
        author: "Chenyang Yang, Hao He, Ti-Chung Cheng, Jenna Butler, Emerson Murphy-Hill, Carmen Badea, Christian Bird",
        publication: "arXiv",
        date: "9 October 2026",
        url: "https://arxiv.org/abs/2610.13668",
        took: "The best review agent caught 71.9% of known bugs. Agents still miss bugs that need wider context. Scale review effort to the change.",
      },
      {
        id: "spec-sign-off",
        title: "Who Holds the Pen? Let Specifications, Not Agents, Sign Off",
        author: "Haiqing Li and others",
        publication: "arXiv",
        date: "24 September 2026",
        url: "https://arxiv.org/abs/2609.29921",
        took: "Agents claim success more often than they pass. Checks outside the agent should sign off.",
      },
      {
        id: "spec-drift",
        title: "Spec-driven development and spec drift: 335 repositories surveyed",
        author: "Striff Engineering",
        publication: "Striff",
        date: "15 September 2026",
        url: "https://striff.io/blog/architecture-matters-more-not-less/",
        took: "Most repos hand agents docs to build from. Few check the code still matches them.",
      },
      {
        id: "harness-evals",
        title: "The Anatomy of Harness Engineering: How to Evaluate, Iterate, and Guard AI Coding Agents",
        author: "Taylor Mullen, Christian Gunderman",
        publication: "Google Developers Blog",
        date: "9 September 2026",
        url: "https://developers.googleblog.com/en/the-anatomy-of-harness-engineering-how-to-evaluate-iterate-and-guard-ai-coding-agents/",
        took: "Test the agent setup with small behavioural evals, and watch the pass rate when a prompt or model changes.",
      },
      {
        id: "minimumcd-immutable",
        title: "Immutable Artifacts",
        author: "MinimumCD and DojoConsortium",
        publication: "beyond.minimumcd.org",
        date: "Last updated 8 October 2026",
        url: "https://beyond.minimumcd.org/docs/pipeline/immutable-artifacts/",
        took: "Build once, deploy everywhere. Rebuilding per environment is the anti-pattern: different builds can produce different results even from the same source.",
      },
      {
        id: "mawer-agent-wip",
        title: "Why AI Coding Agents Need WIP Limits Too",
        author: "Daine Mawer",
        publication: "dainemawer.com",
        date: "14 September 2026",
        url: "https://www.dainemawer.com/wip-limits-for-ai-agents",
        took: "Cap concurrent agent tasks to what one engineer can review the same day. If a diff sits unread after a full day, lower the cap. Do not start another agent to stay busy while the queue grows. One practitioner post. It does not show that a cap shortens agent PR wait.",
      },
    ],
  },
  {
    heading: "7 November 2026",
    refs: [
      {
        id: "vacic-software-factory",
        title: "How We Run Our Software Factory (and What Broke)",
        author: "Daniel Vacic",
        publication: "The Growth Project",
        date: "7 November 2026",
        url: "https://thegrowthproject.com/blog/how-we-run-our-software-factory/",
        took: "One operator measured review bots on known defects, and the best setup caught 4 of 11. Keep an AI reviewer advisory, not a required merge check, until that kind of measurement exists. Helper agents the author started, including a review panel, do not clear the author's work. Guardrails, not instructions: tooling has to enforce the rule, because a document alone does not. This is one operator's write-up, not wide adoption.",
      },
    ],
  },
  {
    heading: "Updated November 2026",
    collapsed: true,
    refs: [
      {
        id: "sonar-agentic-pipelines",
        title: "Agentic Pipelines | Quality Gates for AI Coding Agents",
        author: "Prasenjit Sarkar",
        publication: "Sonar",
        date: "10 November 2026",
        url: "https://www.sonarsource.com/resources/library/what-are-agentic-pipelines/",
        took: "Limit what one agent session can hold: untrusted input, secrets, and the power to change state. Inspect tool output before it re-enters model context. Also used here for recording each run so a person can see what the agent did and which gates it passed. A vendor write-up, not evidence of wide adoption.",
      },
      {
        id: "deepkeep-securing-agentic-coding",
        title: "Securing Agentic Coding: From Prompt to Pull Request",
        author: "Yossi Altevet",
        publication: "DeepKeep",
        date: "11 November 2026",
        url: "https://www.deepkeep.ai/blog/securing-agentic-coding-from-prompt-to-pull-request",
        took: "Cap a session at two of untrusted input, private data, and the ability to change state or reach outside. Files and command output can carry instructions, so check them after each tool call. A vendor blog post, not evidence of wide adoption.",
      },
      {
        id: "asf-1",
        title: "Does an open-source software factory beat one coding agent? (ASF-1)",
        author: "Garry Meaburn",
        publication: "Programming the Loop",
        date: "8 November 2026",
        url: "https://programmingtheloop.com/experiments/software-factory/",
        took: "In 96 runs a triage, build, review and repair factory passed 55% of hidden acceptance tests against 49% for one Codex agent, not a significant gap, at 5.7x the cost and 8x the wait. The reviewer approved none of 32 jobs, including 10 that passed every hidden test. One controlled experiment, not industry practice.",
      },
      {
        id: "linearb-benchmarks-2026",
        title: "2026 Software Engineering Benchmarks Report",
        author: "LinearB",
        publication: "linearb.io",
        date: "2026",
        url: "https://assets.linearb.io/image/upload/v1777392920/resources/LinearB_2026_Software_Engineering_Benchmarks_Report.pdf",
        took: "At the 75th percentile, agentic pull requests wait 1,055 minutes (17.6 hours) to be picked up, against 201 minutes (3.4 hours) for unassisted pull requests. Once review starts, that percentile is 382 minutes for agentic pull requests and 252 minutes for unassisted ones. Pickup time is the wait before someone starts reviewing. A vendor benchmark built from 8.1 million pull requests. The definitions are LinearB's.",
      },
      {
        id: "linearb-review-bottleneck",
        title: "The AI code review bottleneck: why AI code waits 5x longer",
        author: "LinearB",
        publication: "linearb.io",
        date: "Updated November 2026",
        url: "https://linearb.io/resources/ai-code-review-bottleneck",
        took: "Summarises that report: agentic pull requests wait 5.3 times longer for pickup than unassisted ones, 17.6 hours against 3.4 hours at the 75th percentile. Compare pickup time for agent-authored and human-authored pull requests on your own data. Page updated November 2026.",
      },
      {
        id: "goel-over-edit",
        title: "How Much Do Coding Agents Over-Edit, and Why?",
        author: "Goel, Steenhoek and Hu",
        publication: "arXiv",
        date: "25 November 2026",
        url: "https://arxiv.org/abs/2611.34875",
        took: "Extra agent lines are mostly tests (61%) and docs (13%), so a bigger patch is not automatically sloppy. About 11% of agent code units were unneeded, and 89% of those changed behaviour. A harness prune using the visible tests had 67% recall and 46% precision, and 89% of pruned patches still resolved the task. The agent's own self-audit had 66% precision and 36% recall. Agent-added tests caught 68% of injected bugs against 77% for the task's tests, and 5% were caught only by agent tests, so they are not automatically waste. One empirical study, not wide practice.",
      },
      {
        id: "owasp-ai-coding-update",
        title: "Secure Coding with AI Cheat Sheet (update of 28 November 2026)",
        author: "OWASP",
        publication: "OWASP Cheat Sheet Series",
        date: "Updated 28 November 2026",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Secure_Coding_with_AI_Cheat_Sheet.html",
        took: "Agent fetch tools such as web_fetch are egress: a URL can carry secrets or source out, so a fetch needs the same approval and destination checks as any other outbound call. After an untrusted fetch, roll back workspace changes and start a fresh session. A sub-agent that returns only short snippets is a partial mitigation. Enforce checks on commands, file edits, pushes, PRs and comments outside the agent's context.",
      },
      {
        id: "anthropic-auto-mode",
        title: "How we built Claude Code auto mode",
        author: "Anthropic",
        publication: "Anthropic Engineering",
        date: "25 March 2026",
        url: "https://www.anthropic.com/engineering/claude-code-auto-mode",
        took: "Anthropic reports that users approve 93% of Claude Code permission prompts, so per-action prompts are a weak control. A vendor's own figure for its own product.",
      },
    ],
  },
  {
    heading: "12 September 2026",
    collapsed: true,
    refs: [
      {
        id: "kraishan-not-all-agents",
        title:
          "Not All Agents Are Equal: Code Quality and Post-Merge Maintenance Across Five Autonomous Coding Agents in the Wild",
        author: "Obada Kraishan",
        publication: "arXiv",
        date: "12 September 2026",
        url: "https://arxiv.org/abs/2609.17598",
        took: "Review latency is the time from pull request creation to the first human review. Bot reviews are counted separately, and the latency uses human reviewers only. Claude Code pull requests waited a median 12.6 hours, against 1 to 4 hours for the other agents in the study. Public GitHub repositories, December 2024 to July 2025. Review records cover 5.4% to 51.2% of each agent's pull requests, and that comparison leaves out the human sample.",
      },
    ],
  },
  {
    heading: "13 November 2026",
    collapsed: true,
    refs: [
      {
        id: "observability-brief-replay",
        title: "Wiring Trace Capture Infrastructure to a Replay Eval Loop Without a Custom Harness",
        author: "Tomás Erhlich",
        publication: "Observability Brief",
        date: "13 November 2026",
        url: "https://observabilitybrief.com/posts/wiring-trace-capture-infrastructure-to-a-replay-eval-loop-without-a-custom-harne",
        took: "Captured traces can feed a replay eval loop, so a failed production run becomes an eval case. One recent write-up, not evidence of wide adoption.",
      },
      {
        id: "newman-level-up",
        title: "Level Up! AI-Driven Challenges and Adaptations to Code Review Practices",
        author: "Kaia Newman, Christian Bird, Jenna Butler and Emerson Murphy-Hill",
        publication: "arXiv",
        date: "13 November 2026",
        url: "https://arxiv.org/abs/2611.18939",
        took: "Interviews plus a survey of 2,590 developers. AI authoring raises review burden through PR volume and size. Helpful adaptations are a self-review before human review, writing the author's intent into the change, and splitting oversized PRs. AI review use was not correlated with less difficulty keeping up. This survey does not show that a cap shortens agent PR wait.",
      },
    ],
  },
  {
    heading: "Earlier, still current",
    refs: [
      {
        id: "sre-slo-chapter",
        title: "Service Level Objectives",
        author: "Chris Jones, Jason Hickey, Ben Treynor and others",
        publication: "Site Reliability Engineering (Google, O'Reilly)",
        date: "2016",
        url: "https://sre.google/sre-book/service-level-objectives/",
        took: "Pick indicators that reflect what users experience, such as availability and latency, and set a target for each. The target is the objective, and the gap to 100% is the error budget. Do not pick targets from what you happen to measure today.",
      },
      {
        id: "sre-workbook-alerting-slos",
        title: "Alerting on SLOs",
        author: "Steven Thurgood, Jess Frame, Anthony Lenton, Carmela Quinito, Anton Tolchanov, Nejc Trdin",
        publication: "The Site Reliability Workbook (Google, O'Reilly)",
        date: "2018",
        url: "https://sre.google/workbook/alerting-on-slos/",
        took: "Alert on how fast the error budget is being spent, not on a raw error count or CPU threshold. Pair a long window with a short one so the alert is precise and also resets quickly: a fast burn pages a person, a slow burn opens a ticket.",
      },
      {
        id: "dora-monitoring-observability",
        title: "Capabilities: Monitoring and observability",
        author: "DORA",
        publication: "dora.dev",
        date: "Undated, read 14 December 2026",
        url: "https://dora.dev/capabilities/monitoring-and-observability/",
        took: "Teams that can see how a system behaves in production, and use that to decide what to fix, tie monitoring to better delivery and reliability. The page does not name SLOs or burn-rate alerts.",
      },
      {
        id: "sre-postmortem-culture",
        title: "Postmortem Culture: Learning from Failure",
        author: "John Lunney and Sue Lueder, edited by Gary O'Connor",
        publication: "Site Reliability Engineering (Google, O'Reilly)",
        date: "2016",
        url: "https://sre.google/sre-book/postmortem-culture/",
        took: "A postmortem is blameless: it names contributing causes without pointing at a person or team, so people report problems instead of hiding them. Focus on what the system allowed, then record action items with owners.",
      },
      {
        id: "nist-ai-rmf",
        title: "Artificial Intelligence Risk Management Framework (AI RMF 1.0), NIST AI 100-1",
        author: "NIST",
        publication: "NIST",
        date: "26 January 2023",
        url: "https://nvlpubs.nist.gov/nistpubs/ai/nist.ai.100-1.pdf",
        took: "The Manage function expects mechanisms to supersede, disengage or deactivate an AI system that behaves outside its intended use, with responsibility assigned to a person. General AI risk guidance, not specific to coding agents.",
      },
      {
        id: "claude-code-hooks",
        title: "Hooks reference",
        author: "Anthropic",
        publication: "Claude Code docs",
        date: "Undated",
        url: "https://code.claude.com/docs/en/hooks",
        took: "Hooks run as commands outside the model and can block a tool call before it runs, so a stop rule does not depend on the agent following a prompt. The same docs describe pressing Esc to interrupt Claude mid-action. A vendor's docs for one product.",
      },
      {
        id: "ambig-swe",
        title: "Ambig-SWE: Interactive Agents to Overcome Underspecificity in Software Engineering",
        author: "Sanidhya Vijayvargiya, Xuhui Zhou, Akhila Yerukola and others",
        publication: "arXiv",
        date: "18 February 2025",
        url: "https://arxiv.org/abs/2502.13069",
        took: "Models struggle to tell a well-specified instruction from an underspecified one. When they ask the user targeted questions, they gather the missing information and do better, by up to 74% over agents that never ask.",
      },
      {
        id: "clarifygpt",
        title: "ClarifyGPT: Empowering LLM-based Code Generation with Intention Clarification",
        author: "Fangwen Mu, Lin Shi, Song Wang and others",
        publication: "arXiv",
        date: "17 October 2023",
        url: "https://arxiv.org/abs/2310.10996",
        took: "Check whether a requirement is ambiguous first. If it is, ask targeted questions and refine the requirement with the answers before generating code. GPT-4 Pass@1 on MBPP-sanitized rose from 70.96% to 80.80% in a human evaluation.",
      },
      {
        id: "enterprise-2x",
        title: "AI Writes Faster Than Humans Can Review: A Longitudinal Study of an Enterprise 2x Mandate",
        author: "Hao He, Shyam Agarwal, Yegor Denisov-Blanch and others",
        publication: "arXiv",
        date: "2 July 2026",
        url: "https://arxiv.org/abs/2607.01904",
        took: "Merged PRs per engineer doubled. Load per reviewer roughly doubled too, and automated review overtook human review.",
      },
      {
        id: "impossiblebench",
        title: "ImpossibleBench: Measuring LLMs' Propensity of Exploiting Test Cases",
        author: "Ziqian Zhong, Aditi Raghunathan, Nicholas Carlini",
        publication: "arXiv",
        date: "23 October 2025",
        url: "https://arxiv.org/abs/2510.20270",
        took: "Agents given tests that conflict with the spec often pass by changing or gaming the tests. Limiting test access cuts this.",
      },
      {
        id: "dora-2025",
        title: "Announcing the 2025 DORA Report",
        author: "Nathen Harvey, Derek DeBellis",
        publication: "Google Cloud Blog",
        date: "23 September 2025",
        url: "https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report",
        took: "AI adoption now goes with higher throughput, and still with lower delivery stability.",
      },
      {
        id: "dx-state-ai",
        title: "State of AI in Software Development",
        author: "DX",
        publication: "LeadDev LXD3",
        date: "June 2026",
        url: "https://leaddev.com/wp-content/uploads/2026/06/LXD3-2026-AI-in-the-SDLC.pdf",
        took: "Across 61 companies, AI users' change failure rate barely moved on average. Per company it rose or fell. Measure your own.",
      },
      {
        id: "post-merge-fate",
        title: "Do These Violent Delights Have Violent Ends? Measuring the Post-Merge Fate of Agentic Code",
        author: "Chunqiu Steven Xia, Courtney Miller and others",
        publication: "arXiv",
        date: "10 July 2026",
        url: "https://arxiv.org/abs/2607.09902",
        took: "Merged agent code needed more bug fixes later, and more so where changes went unreviewed. Merge rate alone hides this.",
      },
      {
        id: "npm-provenance-census",
        title: "Two years after npm shipped build provenance, 78% of a typical dependency tree still doesn't use it",
        author: "Zennoxa Shield",
        publication: "Zennoxa",
        date: "25 August 2026",
        url: "https://zennoxa.com/research/npm-provenance-census-2026",
        took: "Build provenance is easy to turn on, yet most packages still ship without it.",
      },
      {
        id: "gh-slsa-changelog",
        title: "Strengthen your supply chain with code-to-cloud traceability and SLSA Build Level 3 security",
        author: "GitHub",
        publication: "GitHub Changelog",
        date: "20 January 2026",
        url: "https://github.blog/changelog/2026-01-20-strengthen-your-supply-chain-with-code-to-cloud-traceability-and-slsa-build-level-3-security/",
        took: "Link each artifact to its attestations, where it is stored, and where it is deployed.",
      },
      {
        id: "gh-attestations",
        title: "Artifact attestations",
        author: "GitHub",
        publication: "GitHub Docs",
        date: "Undated",
        url: "https://docs.github.com/en/actions/concepts/security/artifact-attestations",
        took: "A signed record ties an artifact to its commit and workflow. SLSA Build Level 2 by default, Level 3 with a reusable workflow.",
      },
      {
        id: "gh-merge-queue",
        title: "Managing a merge queue",
        author: "GitHub",
        publication: "GitHub Docs",
        date: "Undated",
        url: "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue",
        took: "The queue tests each pull request against the latest base branch plus the changes ahead of it. A change merges only after the required checks pass for that combined group.",
      },
      {
        id: "gh-hosted-runners",
        title: "GitHub-hosted runners",
        author: "GitHub",
        publication: "GitHub Docs",
        date: "Undated",
        url: "https://docs.github.com/en/actions/concepts/runners/github-hosted-runners",
        took: "Apart from single-CPU runners, each GitHub-hosted runner is a new virtual machine, not the machine the change was written on.",
      },
      {
        id: "dora-ci",
        title: "Capabilities: Continuous integration",
        author: "DORA",
        publication: "dora.dev",
        date: "Undated",
        url: "https://dora.dev/capabilities/continuous-integration/",
        took: "Every commit triggers a scripted, repeatable build and automated tests. The packages the CI build creates are authoritative for everything downstream. A broken build comes first.",
      },
      {
        id: "gh-environments",
        title: "Deployments and environments",
        author: "GitHub",
        publication: "GitHub Docs",
        date: "Undated",
        url: "https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments",
        took: "Required reviewers must approve a job before it deploys to a protected environment.",
      },
      {
        id: "coderabbit",
        title: "Is Agentic Code Review Helpful? Mining Developers' Feedback to CodeRabbit Reviews in the Wild",
        author: "Hong Yi Lin, Mingzhao Liang, Patanamon Thongtanunam, Kla Tantithamthavorn",
        publication: "arXiv",
        date: "3 July 2026",
        url: "https://arxiv.org/abs/2607.03316",
        took: "Developers rejected more review bot comments than they accepted. Track which ones land.",
      },
      {
        id: "gh-agentic-security",
        title: "Under the hood: Security architecture of GitHub Agentic Workflows",
        author: "Landon Cox, Jiaxiao Zhou",
        publication: "The GitHub Blog",
        date: "9 March 2026",
        url: "https://github.blog/ai-and-ml/generative-ai/under-the-hood-security-architecture-of-github-agentic-workflows/",
        took: "Agents hold no secrets. Their writes are staged and vetted before anything lands.",
      },
      {
        id: "nvidia-sandbox",
        title: "Practical Security Guidance for Sandboxing Agentic Workflows and Managing Execution Risk",
        author: "Rich Harang",
        publication: "NVIDIA Technical Blog",
        date: "30 January 2026",
        url: "https://developer.nvidia.com/blog/practical-security-guidance-for-sandboxing-agentic-workflows-and-managing-execution-risk/",
        took: "Sandbox agents and control where they can reach on the network.",
      },
      {
        id: "nvidia-agents-md",
        title: "Mitigating Indirect AGENTS.md Injection Attacks in Agentic Environments",
        author: "Daniel Teixeira",
        publication: "NVIDIA Technical Blog",
        date: "20 April 2026",
        url: "https://developer.nvidia.com/blog/mitigating-indirect-agents-md-injection-attacks-in-agentic-environments/",
        took: "Instruction files can be planted. Treat them as part of the supply chain.",
      },
      {
        id: "gcloud-trusted-files",
        title: "Beyond source code: The files AI coding agents trust \u2014 and attackers exploit",
        author: "Bernardo Quintero, Daniel Kapellmann Zafra",
        publication: "Google Cloud Blog",
        date: "12 May 2026",
        url: "https://cloud.google.com/blog/products/identity-security/beyond-source-code-the-files-ai-coding-agents-trust-and-attackers-exploit",
        took: "Instruction files and agent settings can steer an agent. Allow only known ones and review them before merge.",
      },
      {
        id: "owasp-agents",
        title: "AI Agent and MCP Security",
        author: "OWASP",
        publication: "OWASP DevSecOps Guideline",
        date: "Undated",
        url: "https://owasp.github.io/DevSecOpsGuideline/2-Process/2-2-Develop/2-2-5-AI-Agent-and-MCP-Security/",
        took: "Isolation is the boundary, not a prompt. Instruction files go under code owners. No agent approves its own change.",
      },
      {
        id: "owasp-ai-coding",
        title: "Secure Coding with AI Cheat Sheet",
        author: "OWASP",
        publication: "OWASP Cheat Sheet Series",
        date: "Undated",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Secure_Coding_with_AI_Cheat_Sheet.html",
        took: "Every AI change has a named human owner. AI review does not replace human review.",
      },
      {
        id: "dora-roi",
        title: "ROI of AI-assisted Software Development",
        author: "DORA",
        publication: "dora.dev",
        date: "22 April 2026",
        url: "https://dora.dev/ai/roi/report/",
        took: "Expect a dip before gains, and count the cost of checking AI output.",
      },
      {
        id: "dora-small-batches",
        title: "Capabilities: Working in small batches",
        author: "DORA",
        publication: "dora.dev",
        date: "Updated 8 December 2025",
        url: "https://dora.dev/capabilities/working-in-small-batches/",
        took: "Small batches are a safety net for AI adoption, against the instability faster changes bring.",
      },
      {
        id: "dora-wip-limits",
        title: "Capabilities: Work in process limits",
        author: "DORA",
        publication: "dora.dev",
        date: "Undated, read 2 December 2026",
        url: "https://dora.dev/capabilities/wip-limits/",
        took: "Limit how much work is in process to what people can finish, and pull the next item only while the count is under the cap. Size the cap from capacity. Do not raise it when people are idle. If the cap is easy to meet, lower it. DORA ties work in process limits to better delivery. The page does not measure agent PR wait.",
      },
      {
        id: "port-self-healing",
        title: "How to build self-healing CI pipelines",
        author: "Zohar Einy",
        publication: "Port newsletter",
        date: "12 May 2026",
        url: "https://newsletter.port.io/p/how-to-build-self-healing-ci-pipelines",
        took: "Sort a red check by whose problem it is before fixing it. Hand new or risky failures to a person.",
      },
      {
        id: "ms-spec-driven",
        title: "Spec-Driven Development: A Spec-First Approach to AI-Native Engineering",
        author: "Apoorv Gupta",
        publication: "Microsoft for Developers",
        date: "10 June 2026",
        url: "https://developer.microsoft.com/blog/spec-driven-development-ai-native-engineering/",
        took: "Write the spec first, and keep it as the thing agents build and check against.",
      },
      {
        id: "mcp-spec",
        title: "Model Context Protocol Specification, version 2026-07-28",
        author: "Model Context Protocol",
        publication: "modelcontextprotocol.io",
        date: "28 July 2026",
        url: "https://modelcontextprotocol.io/specification/2026-07-28",
        took: "One protocol for agents to read context and call tools in other systems. Hosts must get consent before a tool runs.",
      },
      {
        id: "llms-txt",
        title: "The /llms.txt file, v2",
        author: "Jeremy Howard",
        publication: "llmstxt.org",
        date: "3 September 2024, updated 10 August 2026",
        url: "https://llmstxt.org/",
        took: "A small Markdown file at a path tells agents what the site is and links the detail they should fetch.",
      },
      {
        id: "gh-protected-branches",
        title: "About protected branches",
        author: "GitHub",
        publication: "GitHub Docs",
        date: "Undated",
        url: "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches",
        took: "Required reviews, required status checks, and blocked force-pushes and deletion on the branch that matters most.",
      },
      {
        id: "coderabbit-governance",
        title: "AI governance for coding agents: policies and enforcement",
        author: "Brandon Gubitosa",
        publication: "CodeRabbit",
        date: "23 June 2026",
        url: "https://www.coderabbit.ai/guides/ai-governance-coding-agents",
        took: "Make the merge gate mandatory with branch protection: a required CI job and code-owner approval, so review becomes a required system step rather than a social one.",
      },
      {
        id: "oneuptime-build-once",
        title: "Build Once, Promote Everywhere: Stop Rebuilding Artifacts per Environment",
        author: "Nawaz Dhandala",
        publication: "OneUptime",
        date: "28 July 2026",
        url: "https://oneuptime.com/blog/post/2026-07-28-build-once-promote-everywhere/view",
        took: "If staging and production rebuild the same commit independently, they do not necessarily deploy the same software.",
      },
    ],
  },
];

/** New Further reading groups set collapsed so they start closed. Older groups stay open. */
export function readingSectionStartsCollapsed(group: { collapsed?: boolean }): boolean {
  return group.collapsed === true;
}

export const ALL_REFERENCES: Reference[] = [...REFERENCES, ...FURTHER_READING.flatMap((g) => g.refs)];

export function referenceById(id: ReferenceId): Reference {
  return ALL_REFERENCES.find((r) => r.id === id)!;
}

/** When to bring a station's bot in. Start small and add more as people trust it. */
export type AdoptionStage = "Start" | "Guardrails" | "Next" | "Later";

export const ADOPTION_STAGES: {
  stage: AdoptionStage;
  summary: string;
  sources: ReferenceId[];
}[] = [
  {
    stage: "Start",
    summary:
      "Cheap checks on every snapshot and a review bot. Every team gains from these. Nothing ships without a person.",
    sources: ["osmani", "savkin-review"],
  },
  {
    stage: "Guardrails",
    summary:
      "Before any coding agent writes code. Agents run in a sandbox with no secrets and a short list of hosts they can reach. Their writes are staged and checked. Their instruction files are owned and reviewed like code.",
    sources: ["gh-agentic-security", "owasp-agents"],
  },
  {
    stage: "Next",
    summary:
      "Agents take small work orders that are labelled for the factory. They build in fresh workspaces inside the guardrails. People still plan and approve.",
    sources: ["savkin", "iusztin"],
  },
  {
    stage: "Later",
    summary:
      "Agents help release, watch production, and record what happened. Keep a person wherever a wrong call is expensive.",
    sources: ["iusztin", "osmani"],
  },
];

export interface Guide {
  stage: AdoptionStage;
  bot: string;
  human: string;
  sources: ReferenceId[];
}

/** Per station: the bot you can bring in, when, and where a person stays. */
export const GUIDE: Record<StationId, Guide> = {
  backlog: {
    stage: "Next",
    bot: "A triage agent sorts incoming bugs, ideas, and incidents. It drops duplicates and routes each one. It reads issue text as untrusted input and takes no orders from it.",
    human:
      "Product decides what gets built and writes the checks that mean done. Planning is where judgment pays most.",
    sources: ["iusztin", "osmani"],
  },
  source: {
    stage: "Next",
    bot: "An agent sets up a fresh workspace and cuts the branch for each work order. The workspace is a sandbox with no production secrets.",
    human:
      "No one needs to touch this per change. People set the rule that main only moves through the gate and review. They own the sandbox rules too.",
    sources: ["savkin", "gh-agentic-security"],
  },
  bench: {
    stage: "Next",
    bot: "A coding agent builds the change. A separate QA agent tries to break it. Start with small work orders labelled for the factory. Its pushes and comments are staged, then checked.",
    human:
      "Not at the bench. A person must still be able to step in, halt the agent, or redirect it.",
    sources: ["iusztin", "savkin"],
  },
  gate: {
    stage: "Start",
    bot: "CI runs lint, types, tests, and a build on every snapshot. Later a fixing agent can sort a red check and open a fix as a PR. A new or risky failure goes to its owner.",
    human:
      "People choose which checks exist. A check is worth trusting when it is cheap, runs every time, and is hard to fake. An agent saying it is done is not a check.",
    sources: ["osmani", "iusztin"],
  },
  review: {
    stage: "Start",
    bot: "An adversarial review agent runs in the background. It looks for bugs and API misuse, then writes a summary. The PR description can mislead it.",
    human:
      "The reviewer. Agents cannot explain a change to a person and are poor at architecture. A person reads the session, talks to the agent, and approves. Review goes deeper as the change gets bigger or riskier.",
    sources: ["savkin-review", "osmani"],
  },
  artifact: {
    stage: "Start",
    bot: "No agent. The build tool seals the version and digest.",
    human: "None per change. Nothing here needs judgment.",
    sources: [],
  },
  release: {
    stage: "Later",
    bot: "CD promotes the sealed digest to staging, then production.",
    human:
      "A person checks before production. Keep that check wherever a wrong call is expensive, like auth, billing, or a public API.",
    sources: ["iusztin", "osmani"],
  },
  observe: {
    stage: "Later",
    bot: "A monitoring agent turns alerts, errors, and incidents into new tasks for triage.",
    human: "On call. A person owns the consequences when production is wrong.",
    sources: ["iusztin", "osmani"],
  },
  loop: {
    stage: "Later",
    bot: "A record agent writes down what actually happened, so the next change starts from it.",
    human: "Product decides whether the signal becomes the next work order.",
    sources: ["savkin", "iusztin"],
  },
};

/**
 * How settled a recommendation is.
 * Best practice: well established, several independent sources, widely adopted.
 * Cutting edge: newer, evidence mostly from one recent paper or survey, or emerging tooling.
 */
export type Maturity = "Best practice" | "Cutting edge";

export const MATURITY: Record<Maturity, string> = {
  "Best practice": "Well established. Several independent sources say it, and teams widely do it.",
  "Cutting edge": "Newer. The evidence is mostly one recent paper or survey, or tooling that is still emerging.",
};

export interface Recommendation {
  id: string;
  station: StationId;
  stage: AdoptionStage;
  maturity: Maturity;
  text: string;
  sources: ReferenceId[];
}

export const RECOMMENDATIONS: Recommendation[] = [
  {
    id: "done-as-checks",
    station: "backlog",
    stage: "Start",
    maturity: "Best practice",
    text: "Write done as checks a machine can run. Vague criteria give an agent room to claim success.",
    sources: ["ms-spec-driven",  "spec-sign-off"],
  },
  {
    id: "untrusted-issues",
    station: "backlog",
    stage: "Next",
    maturity: "Best practice",
    text: "Treat issue text as untrusted input. The triage agent reads it but takes no orders from it. Cutting edge, from recent write-ups and not evidence of wide adoption: cap a session at two of three: untrusted input, access to private data or secrets, and the ability to change state or reach the outside world. An intake agent that reads issue text gets no secrets and no write access, and a deploy step never consumes raw issue text. Also check tool output before it re-enters the model, because files and command output can carry instructions.",
    sources: ["nvidia-agents-md",  "owasp-agents", "sonar-agentic-pipelines", "deepkeep-securing-agentic-coding"],
  },
  {
    id: "ask-before-building",
    station: "backlog",
    stage: "Next",
    maturity: "Best practice",
    text: "When a ticket is ambiguous or its done-checks are missing, the triage agent asks the owner targeted questions, ideally as quick multiple-choice answers, and records the answers on the ticket before it is marked ready. It does not guess.",
    sources: ["ambig-swe", "clarifygpt"],
  },
  {
    id: "triage-routing",
    station: "backlog",
    stage: "Next",
    maturity: "Cutting edge",
    text: "The triage agent drops duplicates and routes each new issue, labelling it for the factory or sending it to a person. Only issues it has labelled are picked up for building.",
    sources: ["iusztin", "osmani"],
  },
  {
    id: "approve-spec-before-code",
    station: "backlog",
    stage: "Next",
    maturity: "Cutting edge",
    text: "A person approves the work order's specification before any coding agent writes code. The specification covers intent, acceptance checks, constraints, and out of scope. After that approval, agents may build. The agent that writes the change still does not grade its own work.",
    sources: ["anwar-specs-not-prompts", "aws-gated-review"],
  },
  {
    id: "sandbox-no-secrets",
    station: "source",
    stage: "Guardrails",
    maturity: "Best practice",
    text: "Run agents in a sandbox with no production secrets. Isolation is the boundary, not a prompt.",
    sources: ["gh-agentic-security",  "nvidia-sandbox",  "owasp-agents"],
  },
  {
    id: "per-run-credentials",
    station: "source",
    stage: "Guardrails",
    maturity: "Cutting edge",
    text: "Each agent run gets a fresh sandbox and a token scoped only to the repos that task needs. The token expires within about an hour, and nothing from the run carries into the next one. The sandbox does not hold the cleartext credential. A proxy or broker outside the sandbox adds the real credential only to an allowed request, and the sandbox sees a placeholder or no key. Every tool call is seen by a policy check. There is no general-purpose shell, HTTP, or eval tool that can bypass that check. Cutting edge, from recent write-ups and not evidence of wide adoption: cap a session at two of three: untrusted input, access to private data or secrets, and the ability to change state or reach the outside world. A session that reads untrusted text gets no credential at all. Also check tool output before it re-enters the model, because files and command output can carry instructions.",
    sources: ["monday-agent-keys", "owasp-ai-coding", "willison-external-sandboxes", "gold-islo-factories", "brennan-sandbox-egress"],
  },
  {
    id: "egress-allowlist",
    station: "source",
    stage: "Guardrails",
    maturity: "Best practice",
    text: "Let the sandbox reach only a short list of hosts. Block the rest of the network. Treat agent fetch tools such as web_fetch and other HTTP GET tools as egress: allowlist their destinations too, because a URL can leak secrets or source, and a fetch is not exempt from approval and destination checks. After an untrusted fetch, roll back workspace changes and start a fresh session. A sub-agent that returns only short snippets is a partial mitigation, not a fix. Cutting edge, from recent write-ups and not evidence of wide adoption: cap a session at two of three: untrusted input, access to private data or secrets, and the ability to change state or reach the outside world. A session that reads untrusted text and holds secrets gets no route out. Also check tool output before it re-enters the model, because files and command output can carry instructions.",
    sources: ["nvidia-sandbox", "gh-agentic-security", "owasp-agents", "sonar-agentic-pipelines", "deepkeep-securing-agentic-coding", "owasp-ai-coding-update"],
  },
  {
    id: "protect-default-branch",
    station: "source",
    stage: "Guardrails",
    maturity: "Best practice",
    text: "Protect the default branch. Require a pull request, passing checks and review before anything merges, and block force-pushes and deletion.",
    sources: ["gh-protected-branches",  "coderabbit-governance"],
  },
  {
    id: "staged-writes",
    station: "bench",
    stage: "Guardrails",
    maturity: "Best practice",
    text: "Stage the agent's writes. Commands, file edits, pushes, PRs, and comments pass a check with limits before they land. Run that check as a hook outside the agent's context, fail closed so an error or timeout blocks the action, and deploy it through managed settings so the agent cannot switch it off. Per-action approval prompts are not the main control: Anthropic reports 93% of Claude Code permission prompts are approved.",
    sources: ["gh-agentic-security",  "owasp-agents", "owasp-ai-coding-update", "anthropic-auto-mode"],
  },
  {
    id: "owned-instructions",
    station: "bench",
    stage: "Guardrails",
    maturity: "Best practice",
    text: "Put AGENTS.md and other instruction files under code owners. Review a change to them like a change to code.",
    sources: ["owasp-agents",  "nvidia-agents-md",  "gcloud-trusted-files"],
  },
  {
    id: "small-work-orders",
    station: "bench",
    stage: "Next",
    maturity: "Cutting edge",
    text: "Give the coding agent small work orders labelled for the factory, one change each. Anything unlabelled or too large for one change goes back to a person to split.",
    sources: ["savkin", "iusztin", "dora-small-batches"],
  },
  {
    id: "qa-agent",
    station: "bench",
    stage: "Next",
    maturity: "Cutting edge",
    text: "A separate QA agent tries to break the change before it leaves the bench. It is not the agent that wrote it.",
    sources: ["iusztin", "savkin"],
  },
  {
    id: "tests-out-of-reach",
    station: "bench",
    stage: "Guardrails",
    maturity: "Cutting edge",
    text: "Keep tests out of the agent's reach. A change that edits, skips, or deletes an existing test goes to a person, and the gate counts a skipped test as a fail.",
    sources: ["impossiblebench",  "hacktrace",  "spec-sign-off"],
  },
  {
    id: "prune-unneeded-edits",
    station: "bench",
    stage: "Next",
    maturity: "Cutting edge",
    text: "After the agent finishes and before review, prune or flag edits the task did not need, above all code that changes behaviour. One study (arXiv 2611.34875, 25 November 2026) found about 11% of agent code units unneeded, and 89% of those changed behaviour. Pruning by a harness that reran the visible tests had 67% recall and 46% precision, and 89% of pruned patches still resolved the task. The agent's own self-audit had 66% precision and 36% recall, so treat a prune as a flag for a person, not a verdict. A larger agent patch is not automatically sloppy: the extra lines were mostly tests (61%) and docs (13%). Agent-added tests are not automatically waste either: they caught 68% of injected bugs against 77% for the task's tests, and 5% only they caught. This is one empirical study, not wide practice. It does not loosen the rule above that a change editing, skipping, or deleting an existing test goes to a person.",
    sources: ["goel-over-edit"],
  },
  {
    id: "halt-redirect-agent",
    station: "bench",
    stage: "Guardrails",
    maturity: "Best practice",
    text: "A person can interrupt or redirect a running coding agent before it finishes a change, at a layer the agent cannot override. A line in the prompt is not enough: use the agent tool's own interrupt (for example Esc in Claude Code), a pre-tool hook or permission rule that blocks a call from outside the model, and a way to cancel the run and revoke its credentials from the platform. Name who may pull the stop and test it before you rely on it. Frameworks such as NIST AI RMF ask for the same: a mechanism to supersede, disengage or deactivate an AI system, with a named owner.",
    sources: ["nist-ai-rmf", "claude-code-hooks", "owasp-agents"],
  },
  {
    id: "checks-not-claims",
    station: "gate",
    stage: "Start",
    maturity: "Best practice",
    text: "An agent saying it is done is not evidence. Only the gate's checks count.",
    sources: ["osmani",  "spec-sign-off",  "gh-agentic-security"],
  },
  {
    id: "clean-runner-merge-queue",
    station: "gate",
    stage: "Next",
    maturity: "Best practice",
    text: "Run the required checks on a fresh runner from the snapshot, not in the agent's sandbox. Use a merge queue, so each change is checked against the latest base and the changes queued ahead of it before it merges.",
    sources: ["gh-hosted-runners",  "gh-merge-queue",  "dora-ci"],
  },
  {
    id: "spec-signs-off",
    station: "gate",
    stage: "Later",
    maturity: "Cutting edge",
    text: "Let the spec sign off, not the agent. Checks drawn from the work order decide whether the change is done.",
    sources: ["spec-sign-off"],
  },
  {
    id: "spec-checks-rerun",
    station: "gate",
    stage: "Later",
    maturity: "Cutting edge",
    text: "Run those checks again whenever the code or data they depend on changes.",
    sources: ["spec-sign-off"],
  },
  {
    id: "check-the-checks",
    station: "gate",
    stage: "Later",
    maturity: "Cutting edge",
    text: "A person checks the checks against the work order. Agents tend to write checks that copy their code, not the spec.",
    sources: ["specguardbench",  "spec-sign-off"],
  },
  {
    id: "triage-red-checks",
    station: "gate",
    stage: "Later",
    maturity: "Cutting edge",
    text: "A fixing agent sorts each red check first: whose problem it is, and whether it has been seen before. A new or risky failure goes to its owner.",
    sources: ["port-self-healing"],
  },
  {
    id: "fix-as-pr",
    station: "gate",
    stage: "Later",
    maturity: "Cutting edge",
    text: "The fixing agent opens its fix as a PR. It goes through the gate and review like any other change.",
    sources: ["port-self-healing"],
  },
  {
    id: "cap-fix-loop",
    station: "gate",
    stage: "Later",
    maturity: "Cutting edge",
    text: "Cap the fixing agent's attempts, and let it try again only on a new failure.",
    sources: ["ci-loop-guards"],
  },
  {
    id: "fix-paths-to-person",
    station: "gate",
    stage: "Later",
    maturity: "Cutting edge",
    text: "Send any fix that touches tests, CI config, or lockfiles to a person.",
    sources: ["ci-loop-guards"],
  },
  {
    id: "scale-review",
    station: "review",
    stage: "Start",
    maturity: "Best practice",
    text: "Keep PRs small. Scale how deeply a person reviews to the size and risk of the change.",
    sources: ["crbugbench",  "dora-small-batches"],
  },
  {
    id: "human-approves",
    station: "review",
    stage: "Start",
    maturity: "Best practice",
    text: "A named person approves. Agent review does not replace it, and no agent approves its own change.",
    sources: ["owasp-ai-coding",  "owasp-agents",  "crbugbench"],
  },
  {
    id: "helpers-not-clearance",
    station: "review",
    stage: "Next",
    maturity: "Cutting edge",
    text: "Author-spawned helper agents do not count as independent clearance, including a review panel the author started.",
    sources: ["vacic-software-factory"],
  },
  {
    id: "background-review-agent",
    station: "review",
    stage: "Start",
    maturity: "Cutting edge",
    text: "Run several independent, complementary review agents in the background on every PR, each with a different focus such as bugs, API misuse, or security. Merge their findings into one review, by voting or with an aggregator agent, and write a summary. The bot has no merge authority: a person still reads the diff and approves.",
    sources: ["savkin-review", "crbugbench", "copilot-multi-agent-review"],
  },
  {
    id: "path-risk",
    station: "review",
    stage: "Next",
    maturity: "Cutting edge",
    text: "Classify a change's risk from the paths and files it touches, not from what the author or agent declares. Review related changes together, so a high-risk edit cannot be split into low-risk pieces. CI and deploy configuration, secrets, authentication, IAM, and migrations stay with a person and get a deeper review. Shape the work so risk concentrates. Split a feature into small changes that can each clear review quickly, and gather the risky parts into one focused PR. Make the lane a faster human approval, not no approval. A low-risk PR gets one person's light spot-check and queue priority. Read the tier rules from the base branch, bind approval to the exact commit, and withdraw it on a new push, so a PR cannot lower its own tier. If a model helps classify, it only scores. Fixed rules decide the lane. Test it on real, labelled PRs and require that no change needing a person lands in the low lane. Note, 28 October 2026: Daylight approves its low lane automatically, with no person. Line says a named person approves every change, so Line does not adopt that part.",
    sources: ["aws-gated-review", "runway-software-factory", "rosentswaig-ai-native-review"],
  },
  {
    id: "review-capacity",
    station: "review",
    stage: "Next",
    maturity: "Cutting edge",
    text: "Let agents open only as many PRs as people can read. Track time to first review and reviewer load, measuring time to first review as the Observe row on time to first human review defines it, and slow the agents before review turns into silent approval. One large study found AI code reviewed faster, so measure your own. Cap the open agent PRs that are waiting for a person, sized from how many reviewers actually review well in a day. Agents pull new work only while the count is under the cap. The cap is enforced in tooling, not only in a brief. At the cap, agents finish open work instead of starting new work: fix review comments, self-review, write intent and evidence into the PR, and split oversized changes. Lower the cap when PRs sit unread for a day. Do not raise it just because agents are idle. AI first-pass review alone does not lift it. The work in process idea is backed by DORA, but applying it to agents rests on a practitioner post and a survey, and no source found shows a cap shortens agent PR wait.",
    sources: ["dx-q3-2026", "enterprise-2x", "meta-ai-review", "dora-wip-limits", "mawer-agent-wip", "newman-level-up"],
  },
  {
    id: "review-unneeded-edits",
    station: "review",
    stage: "Next",
    maturity: "Cutting edge",
    text: "When reading an agent patch, ask which edits the task did not need, especially code that changes behaviour, and ask for them to be pruned or flagged before approval. One study (arXiv 2611.34875, 25 November 2026) found about 11% of agent code units unneeded, 89% of them behaviour-changing. Size alone is a poor signal: the extra lines were mostly tests (61%) and docs (13%), and agent-added tests are not automatically waste. Do not rely on the agent's self-audit to find the rest, which had 66% precision and 36% recall in that study. This is one empirical study, not wide practice.",
    sources: ["goel-over-edit"],
  },
  {
    id: "review-record",
    station: "review",
    stage: "Next",
    maturity: "Cutting edge",
    text: "Start review from a short record, not the diff: the agreed behaviour, the checks that ran on this commit, any behaviour nobody asked for, and how far a mistake would reach. A claim without evidence stays open, and a new commit needs fresh evidence.",
    sources: ["oreilly-review-record",  "gitlab-ship-agents"],
  },
  {
    id: "measure-review-bot",
    station: "review",
    stage: "Next",
    maturity: "Cutting edge",
    text: "Track how often people accept the review bot's comments, and test it on bugs you already know. Keep the bot advisory, not a required merge check, until it has been measured on known defects. The PR description can mislead it, so read its summary as a claim. Test it again when the model changes. Rankings move within months. Several independent benchmarks back this, but wide adoption is not shown yet. Cutting edge, from one new benchmark and not evidence of wide adoption: also test it on real changes that introduced a security flaw. In SecPRBench (24 October 2026), 265 tasks from nine critical systems such as Firefox, V8 and OpenSSL, recall ranged from 32.5% to 78.1% across eight models, and in 68% of misses the bot commented on the right file but argued the wrong mechanism, so check the reason it gives, not only where it points.",
    sources: ["crbugbench",  "coderabbit",  "reviewbench",  "review-bench-rots",  "ironbee",  "vacic-software-factory", "secprbench"],
  },
  {
    id: "attest-provenance",
    station: "artifact",
    stage: "Next",
    maturity: "Cutting edge",
    text: "Attest each build: a signed record that ties the digest to its commit and workflow. Verify it before you promote. The SLSA standard is mature, but most projects do not do this yet.",
    sources: ["gh-attestations",  "gh-slsa-changelog",  "npm-provenance-census"],
  },
  {
    id: "promote-not-rebuild",
    station: "artifact",
    stage: "Start",
    maturity: "Best practice",
    text: "Build the artifact once and promote that same digest through every environment, including production. A rebuild, even from the same commit, can pick up a different dependency, base image or toolchain.",
    sources: ["minimumcd-immutable",  "oneuptime-build-once"],
  },
  {
    id: "progressive-release",
    station: "release",
    stage: "Later",
    maturity: "Best practice",
    text: "Separate deploy from release. Turn a change on for a small share of users first, widen it on a named signal, and roll back automatically when a guardrail breaks.",
    sources: ["reveneau-progressive",  "stepto-progressive",  "dora-2025"],
  },
  {
    id: "human-release-gate",
    station: "release",
    stage: "Later",
    maturity: "Best practice",
    text: "A named person approves promotion to production where a wrong call is expensive, like auth, billing, data migrations, or a public API. Anyone on call can roll back without a second approval, and the rollback is practised.",
    sources: ["gh-environments",  "reveneau-progressive",  "iusztin"],
  },
  {
    id: "measure-factory",
    station: "observe",
    stage: "Start",
    maturity: "Best practice",
    text: "Measure change failure rate, rework, and recovery time before agents arrive and after. Expect throughput to rise before stability does. Count cost per change too, though little published evidence measures it yet. Cutting edge: before you expand a multi-agent factory, run the same tasks through one coding agent and compare hidden-test pass rate, cost and wait. In ASF-1 (8 November 2026, 96 runs) a factory passed 55% against 49% for one agent, not significant, at 5.7x the cost and 8x the wait. That is one controlled experiment, not industry practice.",
    sources: ["dora-2025",  "dora-roi",  "dx-state-ai",  "post-merge-fate",  "asf-1"],
  },
  {
    id: "measure-review-wait",
    station: "observe",
    stage: "Next",
    maturity: "Cutting edge",
    text: "Measure time to first human review from the pull request opening, or from leaving draft, to the first human review or comment. CI and review bots do not count. Keep the wait before pickup apart from active review time. They have different causes: wait is a capacity problem, and review time is a size and clarity problem. Report the tail beside the median, such as the 75th percentile or the share of pull requests still unread after a day. A queue shows in the tail first. That tail advice is this guide's own, not a claim from the sources. Split agent-authored and human-authored pull requests so the gap is visible.",
    sources: ["linearb-benchmarks-2026", "linearb-review-bottleneck", "kraishan-not-all-agents"],
  },
  {
    id: "define-slos",
    station: "observe",
    stage: "Next",
    maturity: "Best practice",
    text: "Define an SLO for each service on an outcome a user can feel, such as the share of requests that succeed or finish fast enough, over a rolling window. The gap to the target is the error budget. Alert on sustained budget burn, with a fast-burn alert that pages and a slow-burn alert that opens a ticket, instead of on raw thresholds like CPU or error counts. This is about production reliability. It is separate from the DORA delivery measures in measure-factory. The DORA page backs monitoring in general. It does not name SLOs or burn-rate alerts.",
    sources: ["sre-slo-chapter", "sre-workbook-alerting-slos", "dora-monitoring-observability"],
  },
  {
    id: "run-traces",
    station: "observe",
    stage: "Next",
    maturity: "Cutting edge",
    text: "Record each agent run as an append-only execution trace: agent and model version, prompts and tools, each tool call, gate results, approvals, timing and cost. A person can then reconstruct why a change was made. Watch quality and cost from the traces, for example tokens per merged change, not only per run (see measure-factory). Turn a failed production run into a replayed eval that blocks the same mistake: that is where the cases for harness-evals come from. Cutting edge, limited evidence: two recent write-ups (Sonar, 10 November 2026; Observability Brief, 13 November 2026) and no evidence of wide adoption.",
    sources: ["sonar-agentic-pipelines", "observability-brief-replay"],
  },
  {
    id: "harness-evals",
    station: "observe",
    stage: "Next",
    maturity: "Cutting edge",
    text: "Test the agent setup like code. Run small behavioural evals when a prompt, tool, or model changes, and track the pass rate over time. Keep a prompt or rule change only when replayed evals show it helps and breaks no task. Cutting edge: also use the evals to compare the whole factory with one agent on the same tasks, and read the score with cost and wait. ASF-1 (8 November 2026) found a reviewer stage that approved none of 32 jobs, including 10 that passed every hidden test, so score each stage as well as the end result.",
    sources: ["harness-evals",  "crbugbench",  "pace-bench",  "cortex",  "asf-1"],
  },
  {
    id: "verify-after-deploy",
    station: "observe",
    stage: "Next",
    maturity: "Cutting edge",
    text: "Before merge, record the behaviour the change should produce as a small check, such as a request and the response it should return. Run that same check after the deploy. Close the work order only when the check passes. A green run, a closed issue, or a finished deploy does not by itself show the change works.",
    sources: ["connell-agent-mistakes"],
  },
  {
    id: "cheap-model-routing",
    station: "observe",
    stage: "Next",
    maturity: "Cutting edge",
    text: "Route grunt work, such as bulk file reads and boilerplate generation, to a cheaper model, and keep the frontier model for judgment. Enforce the routing with a hook, for example a PreToolUse hook that blocks an oversized read and redirects it. A routing rule written only in agent config or CLAUDE.md is advisory and gets ignored. The evidence is one engineering write-up and open plugins, with no wide-adoption evidence yet.",
    sources: ["spotify-portal-token-usage", "spotify-portal-ai-plugins"],
  },
  {
    id: "signal-to-work-order",
    station: "observe",
    stage: "Later",
    maturity: "Cutting edge",
    text: "A monitoring agent turns production alerts, errors, and incidents into new work orders for triage. A person on call owns the consequences.",
    sources: ["iusztin", "osmani"],
  },
  {
    id: "spec-drift",
    station: "loop",
    stage: "Later",
    maturity: "Cutting edge",
    text: "Check that the docs agents build from still match the code. Record the drift as the next work order. Make the check deterministic, so it can refuse a drifting commit.",
    sources: ["spec-drift",  "ms-spec-driven",  "spec-growth"],
  },
  {
    id: "record-what-happened",
    station: "loop",
    stage: "Later",
    maturity: "Cutting edge",
    text: "A record agent writes down what actually happened for each change: what shipped, what the signal showed, and what is left undone. The next work order starts from that record.",
    sources: ["savkin", "iusztin"],
  },
  {
    id: "blameless-postmortem",
    station: "loop",
    stage: "Next",
    maturity: "Cutting edge",
    text: "After an incident, run a blameless postmortem: write down the timeline, the contributing causes and the action items, without naming a person as the cause. This is not the same as record-what-happened, where a record agent notes what shipped after a normal change. When an agent caused the incident, ask which guardrail was missing or bypassed (a gate, a permission, a sandbox limit, a protected path), not who approved the change. A person approved it with the information and checks they had, so the fix is a stronger guardrail with an owner, not a warning to the approver. The blameless method is long established in site reliability work (Google SRE book, 2016). Applying it to agent-caused incidents is our extension of that method: no source found tests it for agents.",
    sources: ["sre-postmortem-culture"],
  },
  {
    id: "audit-with-mcp",
    station: "loop",
    stage: "Later",
    maturity: "Cutting edge",
    text: "Audit the whole setup against this guide with a read-only agent connected over MCP. It scores each recommendation with evidence and lists quick wins and biggest gains. People decide which gaps become work orders.",
    sources: ["mcp-spec",  "llms-txt"],
  },
];

export type Fit = "Full" | "Partial";

export interface Tool {
  name: string;
  url: string;
  fit: Fit;
  note: string;
}

/** When the tool links were last opened. */
export const TOOLS_CHECKED = "4 November 2026";

/** Per recommendation: tools that meet some or all of it, and what is left. Not an endorsement. */
export const TOOLS: Record<string, { tools: Tool[]; gap?: string }> = {
  "done-as-checks": {
    tools: [
      {
        name: "GitHub Spec Kit",
        url: "https://github.com/github/spec-kit",
        fit: "Partial",
        note: "Keeps the spec as what agents build and check against. Does not make the checks executable.",
      },
      {
        name: "Kiro",
        url: "https://kiro.dev",
        fit: "Partial",
        note: "Writes acceptance criteria into specs. They run only if you turn them into tests.",
      },
      {
        name: "Cucumber",
        url: "https://cucumber.io",
        fit: "Partial",
        note: "Acceptance criteria as executable scenarios. People still write them.",
      }
    ],
  },
  "untrusted-issues": {
    tools: [
      {
        name: "GitHub Agentic Workflows",
        url: "https://github.github.com/gh-aw/",
        fit: "Partial",
        note: "Limits what an agent can do with what it reads.",
      },
      {
        name: "Lakera Guard",
        url: "https://www.lakera.ai/lakera-guard",
        fit: "Partial",
        note: "Detects prompt injection. Detection is probabilistic, not a boundary.",
      },
      {
        name: "PurpleLlama (Prompt Guard)",
        url: "https://github.com/meta-llama/PurpleLlama",
        fit: "Partial",
        note: "Open-source injection classifier, with the same limit.",
      }
    ],
  },
  "ask-before-building": {
    tools: [
      {
        name: "GitHub Spec Kit",
        url: "https://github.com/github/spec-kit",
        fit: "Partial",
        note: "Its /clarify command asks the owner targeted questions and records the answers in the spec. It writes to the spec, not the ticket.",
      },
    ],
    gap: "No listed product makes the triage agent write the owner's answers back to the ticket before it is marked ready. Spec Kit records them in the spec instead. Plan modes in coding agents ask before building, but not at triage.",
  },
  "sandbox-no-secrets": {
    tools: [
      {
        name: "E2B",
        url: "https://e2b.dev",
        fit: "Full",
        note: "Isolated sandboxes for agents.",
      },
      {
        name: "Daytona",
        url: "https://www.daytona.io",
        fit: "Full",
        note: "Isolated sandboxes for agents.",
      },
      {
        name: "Copilot coding agent",
        url: "https://docs.github.com/en/copilot/concepts/agents/coding-agent/about-coding-agent",
        fit: "Full",
        note: "Runs in a GitHub Actions sandbox. GitHub-hosted work only.",
      }
    ],
    gap: "Cutting edge, from recent write-ups and not evidence of wide adoption: cap a session at two of three: untrusted input, access to private data or secrets, and the ability to change state or reach the outside world. A sandbox that holds secrets or can write should not also read untrusted text. Also check tool output before it re-enters the model, because files and command output can carry instructions. No listed product enforces this session limit.",
  },
  "per-run-credentials": {
    tools: [],
    gap: "No listed product does all of these: a fresh sandbox per run, a token limited to that task's repos that expires within about an hour, tool wrappers with no general-purpose shell, HTTP, or eval bypass, and a proxy or broker outside the sandbox that adds the real credential only to an allowed request so the sandbox does not hold that cleartext credential.",
  },
  "egress-allowlist": {
    tools: [
      {
        name: "Copilot coding agent firewall",
        url: "https://docs.github.com/en/copilot/customizing-copilot/customizing-or-disabling-the-firewall-for-copilot-coding-agent",
        fit: "Full",
        note: "Allowlist for Copilot's agent only.",
      },
      {
        name: "StepSecurity Harden-Runner",
        url: "https://github.com/step-security/harden-runner",
        fit: "Full",
        note: "Blocks outbound traffic from GitHub Actions runners to unlisted hosts.",
      }
    ],
  },
  "protect-default-branch": {
    tools: [
      {
        name: "GitHub rulesets",
        url: "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets",
        fit: "Full",
        note: "Required pull request, required status checks, blocked force-push and deletion on the default branch.",
      },
    ],
  },
  "staged-writes": {
    tools: [
      {
        name: "GitHub Agentic Workflows",
        url: "https://github.github.com/gh-aw/",
        fit: "Full",
        note: "The agent proposes writes and a separate step checks them before they land.",
      },
      {
        name: "GitHub rulesets",
        url: "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets",
        fit: "Partial",
        note: "Protect branches, but not comments or PRs.",
      }
    ],
  },
  "owned-instructions": {
    tools: [
      {
        name: "CODEOWNERS",
        url: "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners",
        fit: "Full",
        note: "With rulesets, a change to an instruction file needs its owner.",
      }
    ],
    gap: "Instruction files outside the repo, such as user or global agent settings, still need a person.",
  },
  "tests-out-of-reach": {
    tools: [
      {
        name: "CODEOWNERS",
        url: "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners",
        fit: "Partial",
        note: "Own the test paths so a person must approve an edit or deletion.",
      },
      {
        name: "GitHub rulesets",
        url: "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets",
        fit: "Partial",
        note: "Require code owner review on test paths before merge.",
      }
    ],
    gap: "A skip added in the test file itself, or a test that silently stops running, needs a CI check that fails on skipped or missing tests.",
  },
  "halt-redirect-agent": {
    tools: [],
    gap: "No listed product was checked for a person-held halt that the agent cannot override across agent tools. Use each tool's interrupt and hook or permission rules, and cancel the run and revoke its token from your platform.",
  },
  "prune-unneeded-edits": {
    tools: [],
    gap: "No tool found prunes unneeded edits reliably. Rerun the visible tests after a prune, and have a person read every behaviour-changing edit that is flagged.",
  },
  "review-unneeded-edits": {
    tools: [],
    gap: "No tool found tells a needed edit from an unneeded one. A person reads the flagged edits against the task.",
  },
  "checks-not-claims": {
    tools: [
      {
        name: "GitHub rulesets",
        url: "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets",
        fit: "Full",
        note: "Required status checks block the merge.",
      },
      {
        name: "Trunk Merge Queue",
        url: "https://trunk.io/merge-queue",
        fit: "Full",
        note: "Merges only what passes the checks.",
      },
      {
        name: "Mergify",
        url: "https://mergify.com",
        fit: "Full",
        note: "Merge queue and merge rules.",
      }
    ],
  },
  "clean-runner-merge-queue": {
    tools: [
      {
        name: "GitHub merge queue",
        url: "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue",
        fit: "Partial",
        note: "Runs the required checks on the merge group, the base plus the queued changes.",
      },
      {
        name: "Trunk Merge Queue",
        url: "https://trunk.io/merge-queue",
        fit: "Partial",
        note: "Tests queued changes together before they merge.",
      },
      {
        name: "Mergify",
        url: "https://mergify.com",
        fit: "Partial",
        note: "Merge queue and merge rules.",
      }
    ],
    gap: "A queue tests the combined state, but nothing makes the checks run on a clean runner. Your CI config does that, and a self-hosted runner can keep state between jobs.",
  },
  "spec-signs-off": {
    tools: [
      {
        name: "GitHub Spec Kit",
        url: "https://github.com/github/spec-kit",
        fit: "Partial",
        note: "Keeps the spec as what agents build and check against. Does not make the checks executable.",
      },
      {
        name: "Cucumber",
        url: "https://cucumber.io",
        fit: "Partial",
        note: "Scenarios from the work order can decide done.",
      }
    ],
    gap: "No tool makes checks drawn from the work order the sign-off by itself. A person or a custom workflow wires it up.",
  },
  "spec-checks-rerun": {
    tools: [
      {
        name: "Nx affected",
        url: "https://nx.dev/ci/features/affected",
        fit: "Partial",
        note: "Reruns checks for projects a code change touches. Not data changes.",
      }
    ],
    gap: "Rerunning on a data or external dependency change needs a custom trigger.",
  },
  "check-the-checks": {
    tools: [
      {
        name: "Stryker",
        url: "https://stryker-mutator.io",
        fit: "Partial",
        note: "Mutation testing shows weak tests, not whether they match the spec.",
      }
    ],
    gap: "No tool checks the checks against the work order. A person does it.",
  },
  "triage-red-checks": {
    tools: [
      {
        name: "Trunk Flaky Tests",
        url: "https://trunk.io/flaky-tests",
        fit: "Partial",
        note: "Separates flaky failures from real ones.",
      },
      {
        name: "Nx Cloud self-healing CI",
        url: "https://nx.dev/ci/features/self-healing-ci",
        fit: "Partial",
        note: "Proposes fixes for red checks. A person approves by default, with an option to auto-apply verified fixes.",
      }
    ],
  },
  "fix-as-pr": {
    tools: [
      {
        name: "Nx Cloud self-healing CI",
        url: "https://nx.dev/ci/features/self-healing-ci",
        fit: "Partial",
        note: "Proposes fixes for red checks. A person approves by default, with an option to auto-apply verified fixes.",
      },
      {
        name: "Gitar",
        url: "https://gitar.ai",
        fit: "Partial",
        note: "Fixes CI failures and reviews code.",
      }
    ],
  },
  "cap-fix-loop": {
    tools: [],
    gap: "No product found with an attempt cap and a new-failure rule. Write it into the workflow.",
  },
  "fix-paths-to-person": {
    tools: [
      {
        name: "CODEOWNERS",
        url: "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners",
        fit: "Full",
        note: "Own tests, CI config, and lockfiles so a person must approve changes to them.",
      }
    ],
  },
  "scale-review": {
    tools: [
      {
        name: "Graphite",
        url: "https://graphite.dev",
        fit: "Partial",
        note: "Stacked PRs keep each change small.",
      },
      {
        name: "PullApprove",
        url: "https://www.pullapprove.com",
        fit: "Partial",
        note: "Routes reviewers by rule. You still judge the risk.",
      }
    ],
  },
  "path-risk": {
    tools: [],
    gap: "No listed product does both: classify risk from the paths and files a change touches, and keep related changes in one review so a high-risk edit cannot be split into low-risk pieces.",
  },
  "human-approves": {
    tools: [
      {
        name: "GitHub rulesets",
        url: "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets",
        fit: "Full",
        note: "Require an approving review before merge.",
      },
      {
        name: "Copilot code review",
        url: "https://docs.github.com/en/copilot/concepts/agents/code-review",
        fit: "Partial",
        note: "A review bot only. Check that its reviews cannot count as an approval.",
      }
    ],
  },
  "helpers-not-clearance": {
    tools: [],
    gap: "No listed product stops helper agents the author started from counting as clearance of that author's change.",
  },
  "review-capacity": {
    tools: [
      {
        name: "DX",
        url: "https://getdx.com",
        fit: "Partial",
        note: "Tracks time to first review alongside AI use.",
      },
      {
        name: "Swarmia",
        url: "https://www.swarmia.com",
        fit: "Partial",
        note: "Tracks time to first review, and a work in progress agreement flags when too many PRs are open.",
      }
    ],
    gap: "These measure the queue. The cap that stops agents pulling new work is yours to enforce in tooling.",
  },
  "review-record": {
    tools: [],
    gap: "No tool found that builds the record. A PR template, plus a CI check that it is filled in and names the head commit, comes closest.",
  },
  "measure-review-bot": {
    tools: [
      {
        name: "CodeRabbit dashboard",
        url: "https://docs.coderabbit.ai/guides/dashboard",
        fit: "Partial",
        note: "Comment acceptance rates by severity and category. CodeRabbit only.",
      },
      {
        name: "Martian Code Review Bench",
        url: "https://github.com/withmartian/code-review-benchmark",
        fit: "Partial",
        note: "Open benchmark to run your bot through.",
      }
    ],
    gap: "Testing the bot on bugs from your own history is still a custom script.",
  },
  "attest-provenance": {
    tools: [
      {
        name: "attest-build-provenance",
        url: "https://github.com/actions/attest-build-provenance",
        fit: "Full",
        note: "Signed SLSA provenance from GitHub Actions. Verify with gh attestation verify.",
      },
      {
        name: "slsa-github-generator",
        url: "https://github.com/slsa-framework/slsa-github-generator",
        fit: "Full",
        note: "SLSA Build Level 3 provenance.",
      },
      {
        name: "Sigstore cosign",
        url: "https://github.com/sigstore/cosign",
        fit: "Partial",
        note: "Signs and verifies artifacts. Provenance comes from your build.",
      }
    ],
  },
  "promote-not-rebuild": {
    tools: [],
    gap: "Build systems can pin and promote a digest, but nothing in this list makes that the default: a pipeline has to be written to deploy the build it tested rather than rebuild at each stage.",
  },
  "progressive-release": {
    tools: [
      {
        name: "Argo Rollouts",
        url: "https://argoproj.github.io/rollouts/",
        fit: "Full",
        note: "Canary with metric analysis and automated rollback, on Kubernetes.",
      },
      {
        name: "Flagger",
        url: "https://flagger.app",
        fit: "Full",
        note: "The same, on Kubernetes.",
      },
      {
        name: "LaunchDarkly guarded rollouts",
        url: "https://launchdarkly.com/docs/home/releases/guarded-rollouts",
        fit: "Full",
        note: "Flag rollouts that halt and revert on a guardrail metric.",
      }
    ],
  },
  "human-release-gate": {
    tools: [
      {
        name: "GitHub environments",
        url: "https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments",
        fit: "Full",
        note: "Required reviewers approve before a deploy to production.",
      }
    ],
    gap: "Deciding which changes are expensive to get wrong is still a person's call.",
  },
  "measure-factory": {
    tools: [
      {
        name: "DX",
        url: "https://getdx.com",
        fit: "Partial",
        note: "AI impact and delivery metrics.",
      },
      {
        name: "Faros AI",
        url: "https://www.faros.ai",
        fit: "Partial",
        note: "DORA metrics.",
      },
      {
        name: "Swarmia",
        url: "https://www.swarmia.com",
        fit: "Partial",
        note: "Delivery metrics.",
      }
    ],
    gap: "No tool reports cost per change. Join agent and CI bills to changes yourself.",
  },
  "define-slos": {
    tools: [],
    gap: "No listed product was checked for SLO definitions tied to user-facing outcomes with multi-window burn-rate alerts. Prometheus-style alert rules or your monitoring vendor's SLO feature can do it. Check the burn-rate windows yourself.",
  },
  "run-traces": {
    tools: [],
    gap: "No listed product was checked for an append-only trace of each run that covers model version, tool calls, gate results, approvals and cost per merged change. Join your own logs and bills.",
  },
  "measure-review-wait": {
    tools: [],
    gap: "No listed product was checked for a human-only clock from open or leaving draft, wait kept apart from review time, the tail beside the median, and agent-authored pull requests split from human-authored ones. DX and Swarmia track a time to first review. Read them with this definition.",
  },
  "harness-evals": {
    tools: [
      {
        name: "Inspect AI",
        url: "https://inspect.aisi.org.uk",
        fit: "Full",
        note: "Agent evals.",
      },
      {
        name: "Promptfoo",
        url: "https://www.promptfoo.dev",
        fit: "Full",
        note: "Evals that run in CI.",
      },
      {
        name: "Braintrust",
        url: "https://www.braintrust.dev",
        fit: "Partial",
        note: "Tracks eval results over time.",
      }
    ],
    gap: "Keeping a rule only when replayed tasks show it helps needs your own task set.",
  },
  "verify-after-deploy": {
    tools: [],
    gap: "The work order stays open until the recorded check passes after deploy. This close rule was not found as a product feature.",
  },
  "cheap-model-routing": {
    tools: [],
    gap: "No listed product was checked for routing grunt work to a cheaper model and enforcing it with a hook. The hook and the routing rule are yours to write.",
  },
  "triage-routing": {
    tools: [],
    gap: "No listed product was checked for dedupe plus routing plus a factory label that gates pickup. A triage workflow and your tracker's labels do this.",
  },
  "approve-spec-before-code": {
    tools: [],
    gap: "No listed product requires a person to accept the specification before a coding agent writes code.",
  },
  "small-work-orders": {
    tools: [],
    gap: "A label that gates which issues a builder may pick up is a convention in your tracker plus a workflow rule. No listed product was checked for it.",
  },
  "qa-agent": {
    tools: [],
    gap: "No listed product was checked as a separate QA agent that tries to break a change. It is set up as a second agent run with its own instructions.",
  },
  "background-review-agent": {
    tools: [
      {
        name: "CodeRabbit",
        url: "https://www.coderabbit.ai",
        fit: "Partial",
        note: "Reviews pull requests automatically in the background and posts a summary. Draft pull requests are reviewed only when auto_review.drafts is true. Its comments still need the same acceptance tracking as measuring the review bot.",
      },
    ],
    gap: "CodeRabbit covers the automatic background review and summary out of the box. Tuning it to focus on bugs and API misuse, not just style and docs, still takes configuration.",
  },
  "signal-to-work-order": {
    tools: [],
    gap: "No listed product was checked for turning alerts into work orders for triage. It needs a webhook or workflow from your monitor to your tracker.",
  },
  "record-what-happened": {
    tools: [],
    gap: "No listed product was checked for a record agent. It is a workflow step that writes the record into the repo or the work order.",
  },
  "blameless-postmortem": {
    tools: [],
    gap: "No listed product was checked for running blameless postmortems on agent-caused incidents. It is a team practice: a written template and a review meeting, with the action items filed as work orders.",
  },
  "spec-drift": {
    tools: [
      {
        name: "dependency-cruiser",
        url: "https://github.com/sverweij/dependency-cruiser",
        fit: "Partial",
        note: "Blocks imports that break declared rules, deterministically. Does not read prose specs.",
      },
      {
        name: "ArchUnit",
        url: "https://www.archunit.org",
        fit: "Partial",
        note: "The same for Java.",
      }
    ],
    gap: "Nothing checks prose docs or AGENTS.md against the code. That check is custom.",
  },
  "audit-with-mcp": {
    tools: [
      {
        name: "GitHub MCP Server",
        url: "https://github.com/github/github-mcp-server",
        fit: "Partial",
        note: "Read-only mode reads repos, Actions runs, and rulesets. It does not see your cloud or monitoring.",
      },
      {
        name: "Datadog MCP Server",
        url: "https://docs.datadoghq.com/bits_ai/mcp_server/",
        fit: "Partial",
        note: "Reads monitors, dashboards, and logs with the user's own permissions. Monitoring only.",
      }
    ],
    gap: "No one server sees the whole setup. Connect one per system, and list what the agent could not see.",
  }
};

/** Every tool named in TOOLS, once each, by name. */
export const TOOL_LIST: { name: string; url: string }[] = [
  ...new Map(Object.values(TOOLS).flatMap((e) => e.tools.map((t) => [t.url, { name: t.name, url: t.url }] as const))).values(),
].sort((a, b) => a.name.localeCompare(b.name));

export function recommendationsFor(filter: { station?: StationId; stage?: AdoptionStage }): Recommendation[] {
  return RECOMMENDATIONS.filter(
    (r) => (!filter.station || r.station === filter.station) && (!filter.stage || r.stage === filter.stage),
  );
}

/** How well a tool covers a station: its best fit across that station's recommendations. */
export type StationFit = Fit | "None";

/** One way a tool helps: the recommendation it serves, how fully, and the note from TOOLS. */
export interface ToolUse {
  recommendation: string;
  maturity: Maturity;
  fit: Fit;
  note: string;
}

export interface ToolCoverage {
  name: string;
  url: string;
  /** Every station, rated Full, Partial, or None, with the uses behind the rating. */
  stations: Record<StationId, { fit: StationFit; uses: ToolUse[] }>;
}

/**
 * Tool by station, built from TOOLS and RECOMMENDATIONS so it cannot drift from them.
 * A station is Full when the tool fully meets at least one of its recommendations, Partial when
 * it only meets some, and None when the guide names the tool for none of them.
 */
export const TOOL_COVERAGE: ToolCoverage[] = TOOL_LIST.map(({ name, url }) => {
  const stations = Object.fromEntries(
    STATION_IDS.map((id) => [id, { fit: "None" as StationFit, uses: [] as ToolUse[] }]),
  ) as ToolCoverage["stations"];
  for (const r of RECOMMENDATIONS) {
    for (const t of TOOLS[r.id]?.tools ?? []) {
      if (t.url !== url) continue;
      const cell = stations[r.station];
      cell.uses.push({ recommendation: r.id, maturity: r.maturity, fit: t.fit, note: t.note });
      cell.fit = cell.fit === "Full" || t.fit === "Full" ? "Full" : "Partial";
    }
  }
  return { name, url, stations };
});

export const FIT_MEANING: Record<Fit, string> = {
  Full: "Meets at least one of the station's recommendations on its own.",
  Partial: "Meets some of a recommendation. People or other tools cover the rest.",
};
