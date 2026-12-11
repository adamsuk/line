import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  FURTHER_READING,
  RECOMMENDATIONS,
  STATION_IDS,
  TOOLS,
  readingSectionStartsCollapsed,
  type ReadingId,
} from "./model.ts";
import { AUDIT_EVIDENCE } from "./audit.ts";
import {
  ALL_QUESTIONS,
  HOMEPAGE,
  SETUP_QUESTIONS,
  STATION_QUESTIONS,
  gapRecommendations,
  parseAnswers,
  scoreQuestions,
  stationResults,
  weakestStation,
} from "./self-audit.ts";

test("every audit question maps to a station and has a rule for each answer", () => {
  const ids = new Set<string>();
  for (const q of ALL_QUESTIONS) {
    assert.ok(!ids.has(q.id), `duplicate ${q.id}`);
    ids.add(q.id);
    assert.ok(STATION_IDS.includes(q.station), q.id);
    for (const rule of [q.q, q.covered, q.partial, q.gap]) assert.ok(rule.trim().length > 0, q.id);
  }
});

test("setup comes first, then two to four questions per station", () => {
  assert.equal(SETUP_QUESTIONS.length, 5);
  for (const id of STATION_IDS) {
    const n = STATION_QUESTIONS[id].length;
    assert.ok(n >= 2 && n <= 4, `${id} has ${n}`);
    for (const q of STATION_QUESTIONS[id]) assert.equal(q.station, id);
  }
});

test("every gap link resolves to an existing recommendation and its tools at that station", () => {
  const byId = new Map(RECOMMENDATIONS.map((r) => [r.id, r]));
  for (const q of ALL_QUESTIONS) {
    const recs = gapRecommendations(q);
    assert.ok(recs.length > 0, q.id);
    for (const id of recs) {
      const r = byId.get(id);
      assert.ok(r, `${q.id} links ${id}`);
      assert.equal(r.station, q.station, `${q.id} links ${id} at another station`);
      assert.ok(TOOLS[id], `${id} has no tools entry`);
    }
  }
});

test("scoring follows the rule", () => {
  const qs = STATION_QUESTIONS.gate;
  const all = (a: "covered" | "partial" | "gap") => Object.fromEntries(qs.map((q) => [q.id, a]));
  assert.equal(scoreQuestions(qs, {}).score, "Not started");
  assert.equal(scoreQuestions(qs, all("covered")).score, "Covered");
  assert.equal(scoreQuestions(qs, { ...all("covered"), [qs[1].id]: "partial" }).score, "Partial");
  // Cannot fail a change: the first question is a gap.
  assert.equal(scoreQuestions(qs, { ...all("covered"), [qs[0].id]: "gap" }).score, "Gap");
  // Half the answers are gaps.
  assert.equal(scoreQuestions(qs, { [qs[1].id]: "gap", [qs[2].id]: "covered" }).score, "Gap");
  // Not every question answered is never covered.
  assert.equal(scoreQuestions(qs, { [qs[0].id]: "covered" }).score, "Partial");
});

test("the weakest station has the worst score, then the most gaps, then comes first", () => {
  const a = (id: string, v: "covered" | "partial" | "gap") => ({ [id]: v });
  const bench = STATION_QUESTIONS.bench;
  const artifact = STATION_QUESTIONS.artifact;
  const answers = {
    ...a(bench[0].id, "gap"),
    ...a(artifact[0].id, "gap"),
    ...a(artifact[1].id, "gap"),
    ...a(STATION_QUESTIONS.review[1].id, "partial"),
  };
  assert.equal(weakestStation(stationResults(answers))?.id, "artifact");
  const tie = { ...a(bench[0].id, "gap"), ...a(artifact[0].id, "gap") };
  assert.equal(weakestStation(stationResults(tie))?.id, "bench");
  assert.equal(weakestStation(stationResults({})), null);
});

test("stored answers are validated", () => {
  assert.deepEqual(parseAnswers(null), {});
  assert.deepEqual(parseAnswers("not json"), {});
  const q = ALL_QUESTIONS[0].id;
  assert.deepEqual(parseAnswers(JSON.stringify({ [q]: "gap", nope: "gap", [ALL_QUESTIONS[1].id]: "maybe" })), {
    [q]: "gap",
  });
});

test("no em or en dashes in the homepage or audit copy", () => {
  assert.doesNotMatch(JSON.stringify([HOMEPAGE, ALL_QUESTIONS]), /[\u2013\u2014]/);
});

test("observe-refuse links verify-after-deploy", () => {
  const ids = RECOMMENDATIONS.map((r) => r.id);
  const rec = RECOMMENDATIONS[ids.indexOf("harness-evals") + 1];
  assert.equal(rec?.id, "verify-after-deploy");
  assert.equal(rec.station, "observe");
  assert.equal(rec.stage, "Next");
  assert.equal(rec.maturity, "Cutting edge");
  assert.deepEqual(rec.sources, ["connell-agent-mistakes"]);
  assert.match(rec.text, /after the deploy/);
  assert.match(rec.text, /Close the work order only when the check passes/);

  const observe = STATION_QUESTIONS.observe;
  assert.equal(observe.length, 4);
  assert.deepEqual(
    observe.map((q) => q.id),
    ["observe-refuse", "observe-stop", "observe-measure", "observe-evals"],
  );
  const q = observe[0];
  assert.equal(q.id, "observe-refuse");
  assert.equal(q.q, "Can the production signal fail the change, so a missed outcome reopens it?");
  assert.equal(q.covered, "Each work order's outcome signal is checked after release, and a miss reopens it.");
  assert.equal(q.partial, "Dashboards exist, not tied to work orders.");
  assert.equal(q.gap, "Nothing ties production back.");
  assert.deepEqual(q.recs, ["measure-factory", "verify-after-deploy"]);

  assert.equal(TOOLS["verify-after-deploy"].tools.length, 0);
  assert.ok(TOOLS["verify-after-deploy"].gap);
});

test("source-secrets links per-run-credentials", () => {
  const rec = RECOMMENDATIONS.find((r) => r.id === "per-run-credentials");
  assert.ok(rec, "per-run-credentials");
  assert.equal(rec.station, "source");
  assert.equal(rec.stage, "Guardrails");
  assert.equal(rec.maturity, "Cutting edge");
  assert.deepEqual(rec.sources, [
    "monday-agent-keys",
    "owasp-ai-coding",
    "willison-external-sandboxes",
    "gold-islo-factories",
    "brennan-sandbox-egress",
  ]);
  assert.match(rec.text, /fresh sandbox/);
  assert.match(rec.text, /token scoped only to the repos that task needs/);
  assert.match(rec.text, /expires within about an hour/);
  assert.match(rec.text, /nothing from the run carries into the next one/);
  assert.match(rec.text, /Every tool call is seen by a policy check/);
  assert.match(rec.text, /no general-purpose shell, HTTP, or eval tool that can bypass that check/);
  assert.match(rec.text, /The sandbox does not hold the cleartext credential/);
  assert.match(
    rec.text,
    /A proxy or broker outside the sandbox adds the real credential only to an allowed request/,
  );
  assert.match(rec.text, /the sandbox sees a placeholder or no key/);

  const ids = RECOMMENDATIONS.map((r) => r.id);
  assert.equal(ids[ids.indexOf("sandbox-no-secrets") + 1], "per-run-credentials");
  const sandbox = RECOMMENDATIONS.find((r) => r.id === "sandbox-no-secrets");
  assert.ok(sandbox);
  assert.equal(sandbox.maturity, "Best practice");
  assert.equal(sandbox.stage, "Guardrails");
  assert.equal(
    sandbox.text,
    "Run agents in a sandbox with no production secrets. Isolation is the boundary, not a prompt.",
  );
  assert.deepEqual(sandbox.sources, ["gh-agentic-security", "nvidia-sandbox", "owasp-agents"]);

  const secrets = STATION_QUESTIONS.source.find((q) => q.id === "source-secrets");
  assert.ok(secrets);
  assert.deepEqual(secrets.recs, ["sandbox-no-secrets", "per-run-credentials"]);
  assert.equal(secrets.q, "Does any agent workspace hold a production secret?");
  assert.equal(secrets.covered, "None, checked by a scan.");
  assert.equal(secrets.partial, "Scoped tokens, but some reach production.");
  assert.equal(secrets.gap, "Yes.");
  const refuse = STATION_QUESTIONS.source.find((q) => q.id === "source-refuse");
  assert.deepEqual(refuse?.recs, ["sandbox-no-secrets"]);

  assert.deepEqual(TOOLS["per-run-credentials"].tools, []);
  assert.equal(
    TOOLS["per-run-credentials"].gap,
    "No listed product does all of these: a fresh sandbox per run, a token limited to that task's repos that expires within about an hour, tool wrappers with no general-purpose shell, HTTP, or eval bypass, and a proxy or broker outside the sandbox that adds the real credential only to an allowed request so the sandbox does not hold that cleartext credential.",
  );
  assert.ok(TOOLS["per-run-credentials"].gap.trim().length > 0);

  assert.equal(STATION_QUESTIONS.source.length, 4);
  assert.deepEqual(
    STATION_QUESTIONS.source.map((q) => q.id),
    ["source-refuse", "source-stop", "source-secrets", "source-egress"],
  );
});

test("backlog-refuse links ask-before-building", () => {
  const rec = RECOMMENDATIONS.find((r) => r.id === "ask-before-building");
  assert.ok(rec, "ask-before-building");
  assert.equal(rec.station, "backlog");
  assert.equal(rec.maturity, "Best practice");
  assert.deepEqual(rec.sources, ["ambig-swe", "clarifygpt"]);
  assert.match(rec.text, /It does not guess/);

  const q = STATION_QUESTIONS.backlog.find((x) => x.id === "backlog-refuse");
  assert.deepEqual(q?.recs, ["done-as-checks", "ask-before-building"]);
  assert.match(q?.covered ?? "", /owner's answers first/);

  assert.equal(TOOLS["ask-before-building"].tools.length, 1);
  assert.equal(TOOLS["ask-before-building"].tools[0].name, "GitHub Spec Kit");
  assert.equal(TOOLS["ask-before-building"].tools[0].fit, "Partial");
  assert.ok(TOOLS["ask-before-building"].gap);
});

test("backlog-untrusted covers recording clarification answers on the ticket", () => {
  const q = STATION_QUESTIONS.backlog.find((x) => x.id === "backlog-untrusted");
  assert.ok(q);
  assert.match(q.covered, /write the owner's clarification answers to the ticket/);
  assert.match(q.covered, /takes no other action an issue's text asks for/);
});

test("review-scale links path-risk", () => {
  const text =
    "Classify a change's risk from the paths and files it touches, not from what the author or agent declares. Review related changes together, so a high-risk edit cannot be split into low-risk pieces. CI and deploy configuration, secrets, authentication, IAM, and migrations stay with a person and get a deeper review. Shape the work so risk concentrates. Split a feature into small changes that can each clear review quickly, and gather the risky parts into one focused PR. Make the lane a faster human approval, not no approval. A low-risk PR gets one person's light spot-check and queue priority. Read the tier rules from the base branch, bind approval to the exact commit, and withdraw it on a new push, so a PR cannot lower its own tier. If a model helps classify, it only scores. Fixed rules decide the lane. Test it on real, labelled PRs and require that no change needing a person lands in the low lane. Note, 28 October 2026: Daylight approves its low lane automatically, with no person. Line says a named person approves every change, so Line does not adopt that part.";
  const cited: ReadingId[] = [
    "aws-gated-review",
    "runway-software-factory",
    "rosentswaig-ai-native-review",
  ];
  const rec = RECOMMENDATIONS.find((r) => r.id === "path-risk");
  assert.ok(rec, "path-risk");
  assert.equal(rec.station, "review");
  assert.equal(rec.stage, "Next");
  assert.equal(rec.maturity, "Cutting edge");
  assert.equal(rec.text, text);
  assert.deepEqual(rec.sources, cited);

  const readings = FURTHER_READING.flatMap((g) => g.refs);
  const aws = readings.find((r) => r.id === "aws-gated-review");
  assert.ok(aws);
  assert.equal(aws.title, "Building a gated review pipeline for AI coding agents on AWS");
  assert.equal(aws.author, "Owen Hawkins, Chris Williams and Trevor Schiavone");
  assert.equal(aws.publication, "AWS DevOps Blog");
  assert.equal(aws.date, "17 November 2026");
  assert.equal(
    aws.url,
    "https://aws.amazon.com/blogs/devops/building-a-gated-review-pipeline-for-ai-coding-agents-on-aws/",
  );
  assert.match(aws.took, /paths and files a change touches/);
  assert.match(aws.took, /person still approves/);

  const runway = readings.find((r) => r.id === "runway-software-factory");
  assert.ok(runway);
  assert.equal(runway.title, "Building a Software Factory");
  assert.equal(runway.author, "Alejandro Alvarez");
  assert.equal(runway.publication, "Runway");
  assert.equal(runway.date, "20 November 2026");
  assert.equal(runway.url, "https://runway.com/news/engineering/building-a-software-factory");
  assert.match(runway.took, /paths a change touches/);
  assert.match(runway.took, /person, who still approves/);

  const daylight = readings.find((r) => r.id === "rosentswaig-ai-native-review");
  assert.ok(daylight);
  assert.equal(
    daylight.title,
    "Accelerating the Software Factory: Code Review for an AI-Native Team",
  );
  assert.equal(daylight.author, "Asaf Rosentswaig");
  assert.equal(daylight.publication, "Daylight");
  assert.equal(daylight.date, "28 October 2026");
  assert.equal(daylight.url, "https://daylight.ai/blog/code-review-for-an-ai-native-team");
  assert.match(daylight.took, /only scores/);
  assert.match(daylight.took, /Fixed rules, read from the main branch/);
  assert.match(daylight.took, /approves that low lane automatically, with no person/);
  assert.equal(readings.filter((r) => r.id === "aws-gated-review").length, 1);
  assert.equal(
    FURTHER_READING.find((g) => g.refs.some((r) => r.id === "rosentswaig-ai-native-review"))?.heading,
    "Sep to Oct 2026",
  );

  assert.equal(STATION_QUESTIONS.review.length, 4);
  const scale = STATION_QUESTIONS.review.find((q) => q.id === "review-scale");
  assert.ok(scale);
  assert.deepEqual(scale.recs, ["scale-review", "path-risk", "review-capacity"]);

  assert.deepEqual(TOOLS["path-risk"].tools, []);
  assert.equal(
    TOOLS["path-risk"].gap,
    "No listed product does both: classify risk from the paths and files a change touches, and keep related changes in one review so a high-risk edit cannot be split into low-risk pieces.",
  );

  const readme = readFileSync(new URL("../../README.md", import.meta.url), "utf8");
  const row = readme.split("\n").find((line) => line.startsWith("| Cutting edge |") && line.includes(text));
  assert.ok(row, "README row");
  assert.ok(row.includes(aws.url), "aws url");
  assert.ok(row.includes(runway.url), "runway url");
  assert.match(row, /\| Cutting edge \| Review \| Next \|/);
  assert.ok(row.includes(daylight.url), "daylight url");
  assert.match(row, /Shape the work so risk concentrates/);
  assert.match(row, /faster human approval, not no approval/);
  assert.match(row, /light spot-check and queue priority/);
  assert.match(row, /Read the tier rules from the base branch/);
  assert.match(row, /bind approval to the exact commit/);
  assert.match(row, /withdraw it on a new push/);
  assert.match(row, /it only scores/);
  assert.match(row, /Fixed rules decide the lane/);
  assert.match(row, /no change needing a person lands in the low lane/);
  assert.match(
    row,
    /Note, 28 October 2026: Daylight approves its low lane automatically, with no person\. Line says a named person approves every change, so Line does not adopt that part/,
  );

  assert.ok(
    AUDIT_EVIDENCE.review.evidence.includes(
      "Whether risk is classified from the paths and files a change touches, rather than from the author",
    ),
  );

  const unchanged: Record<string, { maturity: string; text: string; sources: string[] }> = {
    "scale-review": {
      maturity: "Best practice",
      text: "Keep PRs small. Scale how deeply a person reviews to the size and risk of the change.",
      sources: ["crbugbench", "dora-small-batches"],
    },
    "human-approves": {
      maturity: "Best practice",
      text: "A named person approves. Agent review does not replace it, and no agent approves its own change.",
      sources: ["owasp-ai-coding", "owasp-agents", "crbugbench"],
    },
    "human-release-gate": {
      maturity: "Best practice",
      text: "A named person approves promotion to production where a wrong call is expensive, like auth, billing, data migrations, or a public API. Anyone on call can roll back without a second approval, and the rollback is practised.",
      sources: ["gh-environments", "reveneau-progressive", "iusztin"],
    },
  };
  for (const [id, expected] of Object.entries(unchanged)) {
    const kept = RECOMMENDATIONS.find((r) => r.id === id);
    assert.ok(kept, id);
    assert.equal(kept.maturity, expected.maturity, id);
    assert.equal(kept.text, expected.text, id);
    assert.deepEqual(kept.sources, expected.sources, id);
  }
});

test("backlog-approve-spec links approve-spec-before-code", () => {
  const ids = RECOMMENDATIONS.map((r) => r.id);
  assert.equal(ids[ids.indexOf("triage-routing") + 1], "approve-spec-before-code");
  const rec = RECOMMENDATIONS.find((r) => r.id === "approve-spec-before-code");
  assert.ok(rec);
  assert.equal(rec.station, "backlog");
  assert.equal(rec.stage, "Next");
  assert.equal(rec.maturity, "Cutting edge");
  assert.equal(
    rec.text,
    "A person approves the work order's specification before any coding agent writes code. The specification covers intent, acceptance checks, constraints, and out of scope. After that approval, agents may build. The agent that writes the change still does not grade its own work.",
  );
  assert.deepEqual(rec.sources, ["anwar-specs-not-prompts", "aws-gated-review"]);

  assert.equal(FURTHER_READING[0]?.heading, "November 2026");
  assert.equal(FURTHER_READING[1]?.heading, "Sep to Oct 2026");
  assert.deepEqual(
    FURTHER_READING[0]?.refs.map((r) => r.id),
    [
      "copilot-multi-agent-review",
      "runway-software-factory",
      "brennan-sandbox-egress",
      "anwar-specs-not-prompts",
      "aws-gated-review",
      "gold-islo-factories",
      "willison-external-sandboxes",
    ],
  );
  const anwar = FURTHER_READING[0]?.refs.find((r) => r.id === "anwar-specs-not-prompts");
  const aws = FURTHER_READING[0]?.refs.find((r) => r.id === "aws-gated-review");
  assert.equal(
    anwar?.title,
    "Specs, Not Prompts: Putting Machine-Readable Intent Back at the Center of the Development Lifecycle",
  );
  assert.equal(anwar?.date, "17 November 2026");
  assert.equal(
    anwar?.url,
    "https://www.computer.org/publications/tech-news/research/specification-driven-agentic-software",
  );
  assert.equal(aws?.title, "Building a gated review pipeline for AI coding agents on AWS");
  assert.equal(aws?.date, "17 November 2026");
  assert.equal(
    aws?.url,
    "https://aws.amazon.com/blogs/devops/building-a-gated-review-pipeline-for-ai-coding-agents-on-aws/",
  );

  const backlog = STATION_QUESTIONS.backlog;
  assert.deepEqual(
    backlog.map((q) => q.id),
    ["backlog-refuse", "backlog-stop", "backlog-untrusted", "backlog-approve-spec"],
  );
  const q = backlog.find((x) => x.id === "backlog-approve-spec");
  assert.ok(q);
  assert.equal(q.id, "backlog-approve-spec");
  assert.equal(
    q.q,
    "Does a person approve the work order's specification before a coding agent writes code?",
  );
  assert.equal(
    q.covered,
    "A person accepts the specification, including intent, acceptance checks, constraints, and out of scope, before any coding agent writes code. After that, agents may build. The agent that writes the change does not grade its own work.",
  );
  assert.equal(
    q.partial,
    "A person reviews the change after it is written, but nobody accepts the specification before generation.",
  );
  assert.equal(q.gap, "Agents write code from a ticket nobody has accepted as the specification.");
  assert.deepEqual(q.recs, ["approve-spec-before-code"]);

  assert.deepEqual(AUDIT_EVIDENCE.backlog.evidence, [
    "Issue and work order templates, and whether done is written as checks",
    "Labels or routing for triage, and how agents are told which issues to take",
    "Whether triage has a clarifying-questions step for ambiguous tickets, and whether the questions and the owner's answers are recorded on the issue before it is marked ready",
    "Whether a triage agent drops duplicates and routes issues, and whether only labelled issues are picked up for building",
    "Whether a person approves the work order's specification, including intent, acceptance checks, constraints, and out of scope, before a coding agent writes code",
  ]);

  assert.deepEqual(TOOLS["approve-spec-before-code"].tools, []);
  assert.equal(
    TOOLS["approve-spec-before-code"].gap,
    "No listed product requires a person to accept the specification before a coding agent writes code.",
  );
});

test("observe-cheap-model-routing recommends hook-enforced routing, labelled cutting edge", () => {
  const rec = RECOMMENDATIONS.find((r) => r.id === "cheap-model-routing");
  assert.ok(rec);
  assert.equal(rec.station, "observe");
  assert.equal(rec.maturity, "Cutting edge");
  assert.match(rec.text, /cheaper model/);
  assert.match(rec.text, /frontier model for judgment/);
  assert.match(rec.text, /Enforce the routing with a hook/);
  assert.match(rec.text, /PreToolUse/);
  assert.match(rec.text, /advisory/);
  assert.match(rec.text, /one engineering write-up/);
  assert.match(rec.text, /no wide-adoption evidence/);
  assert.deepEqual(rec.sources, ["spotify-portal-token-usage", "spotify-portal-ai-plugins"]);

  const readings = FURTHER_READING.flatMap((g) => g.refs);
  const article = readings.find((r) => r.id === "spotify-portal-token-usage");
  const plugins = readings.find((r) => r.id === "spotify-portal-ai-plugins");
  assert.equal(article?.date, "3 September 2026");
  assert.equal(
    article?.url,
    "https://engineering.atspotify.com/2026/9/portal-by-spotify-cut-my-claude-code-token-usage-by-90",
  );
  assert.equal(plugins?.url, "https://github.com/spotify/portal-ai-plugins/");

  assert.deepEqual(TOOLS["cheap-model-routing"].tools, []);
  assert.ok(TOOLS["cheap-model-routing"].gap);
});

test("review-refuse links helpers-not-clearance and measure-review-bot stays advisory", () => {
  const bot = RECOMMENDATIONS.find((r) => r.id === "measure-review-bot");
  assert.ok(bot);
  assert.equal(
    bot.text,
    "Track how often people accept the review bot's comments, and test it on bugs you already know. Keep the bot advisory, not a required merge check, until it has been measured on known defects. The PR description can mislead it, so read its summary as a claim. Test it again when the model changes. Rankings move within months. Several independent benchmarks back this, but wide adoption is not shown yet. Cutting edge, from one new benchmark and not evidence of wide adoption: also test it on real changes that introduced a security flaw. In SecPRBench (24 October 2026), 265 tasks from nine critical systems such as Firefox, V8 and OpenSSL, recall ranged from 32.5% to 78.1% across eight models, and in 68% of misses the bot commented on the right file but argued the wrong mechanism, so check the reason it gives, not only where it points.",
  );
  assert.deepEqual(bot.sources, [
    "crbugbench",
    "coderabbit",
    "reviewbench",
    "review-bench-rots",
    "ironbee",
    "vacic-software-factory",
    "secprbench",
  ]);

  const ids = RECOMMENDATIONS.map((r) => r.id);
  assert.equal(ids[ids.indexOf("human-approves") + 1], "helpers-not-clearance");
  const rec = RECOMMENDATIONS.find((r) => r.id === "helpers-not-clearance");
  assert.ok(rec);
  assert.equal(rec.id, "helpers-not-clearance");
  assert.equal(rec.station, "review");
  assert.equal(rec.stage, "Next");
  assert.equal(rec.maturity, "Cutting edge");
  assert.equal(
    rec.text,
    "Author-spawned helper agents do not count as independent clearance, including a review panel the author started.",
  );
  assert.deepEqual(rec.sources, ["vacic-software-factory"]);

  assert.equal(FURTHER_READING[2]?.heading, "7 November 2026");
  const vacic = FURTHER_READING[2]?.refs.find((r) => r.id === "vacic-software-factory");
  assert.ok(vacic);
  assert.equal(vacic.title, "How We Run Our Software Factory (and What Broke)");
  assert.equal(vacic.date, "7 November 2026");
  assert.equal(vacic.url, "https://thegrowthproject.com/blog/how-we-run-our-software-factory/");
  assert.match(vacic.took, /Guardrails, not instructions/);
  assert.match(vacic.took, /4 of 11/);

  const refuse = STATION_QUESTIONS.review.find((q) => q.id === "review-refuse");
  assert.deepEqual(refuse?.recs, ["human-approves", "helpers-not-clearance"]);
  assert.equal(STATION_QUESTIONS.review.length, 4);

  assert.deepEqual(TOOLS["helpers-not-clearance"].tools, []);
  assert.equal(
    TOOLS["helpers-not-clearance"].gap,
    "No listed product stops helper agents the author started from counting as clearance of that author's change.",
  );
});

test("measure-review-wait defines review wait and review-capacity points at it", () => {
  const ids = RECOMMENDATIONS.map((r) => r.id);
  assert.equal(ids[ids.indexOf("measure-factory") + 1], "measure-review-wait");
  const rec = RECOMMENDATIONS.find((r) => r.id === "measure-review-wait");
  assert.ok(rec);
  assert.equal(rec.station, "observe");
  assert.equal(rec.stage, "Next");
  assert.equal(rec.maturity, "Cutting edge");
  assert.match(rec.text, /from the pull request opening, or from leaving draft/);
  assert.match(rec.text, /first human review or comment/);
  assert.match(rec.text, /CI and review bots do not count/);
  assert.match(rec.text, /wait before pickup apart from active review time/);
  assert.match(rec.text, /wait is a capacity problem, and review time is a size and clarity problem/);
  assert.match(rec.text, /tail beside the median/);
  assert.match(rec.text, /75th percentile/);
  assert.match(rec.text, /still unread after a day/);
  assert.match(rec.text, /A queue shows in the tail first/);
  assert.match(rec.text, /That tail advice is this guide's own, not a claim from the sources/);
  assert.match(rec.text, /Split agent-authored and human-authored pull requests/);
  assert.deepEqual(rec.sources, [
    "linearb-benchmarks-2026",
    "linearb-review-bottleneck",
    "kraishan-not-all-agents",
  ]);

  const capacity = RECOMMENDATIONS.find((r) => r.id === "review-capacity");
  assert.ok(capacity);
  assert.match(capacity.text, /Observe row on time to first human review/);
  assert.deepEqual(capacity.sources, [
    "dx-q3-2026",
    "enterprise-2x",
    "meta-ai-review",
    "dora-wip-limits",
    "mawer-agent-wip",
    "newman-level-up",
  ]);

  const collapsed = FURTHER_READING.filter((g) => readingSectionStartsCollapsed(g));
  assert.deepEqual(
    collapsed.map((g) => g.heading),
    ["Updated November 2026", "12 September 2026", "13 November 2026"],
  );
  const readings = collapsed.flatMap((g) => g.refs);
  const report = readings.find((r) => r.id === "linearb-benchmarks-2026");
  const page = readings.find((r) => r.id === "linearb-review-bottleneck");
  const paper = readings.find((r) => r.id === "kraishan-not-all-agents");
  assert.equal(report?.date, "2026");
  assert.equal(
    report?.url,
    "https://assets.linearb.io/image/upload/v1777392920/resources/LinearB_2026_Software_Engineering_Benchmarks_Report.pdf",
  );
  assert.match(report?.took ?? "", /1,055 minutes/);
  assert.match(report?.took ?? "", /382 minutes/);
  assert.equal(page?.date, "Updated November 2026");
  assert.equal(page?.url, "https://linearb.io/resources/ai-code-review-bottleneck");
  assert.equal(paper?.author, "Obada Kraishan");
  assert.equal(paper?.date, "12 September 2026");
  assert.equal(paper?.url, "https://arxiv.org/abs/2609.17598");
  assert.match(paper?.took ?? "", /first human review/);
  assert.match(paper?.took ?? "", /human reviewers only/);

  assert.deepEqual(TOOLS["measure-review-wait"].tools, []);
  assert.match(TOOLS["measure-review-wait"].gap ?? "", /tail beside the median/);

  assert.ok(
    AUDIT_EVIDENCE.observe.evidence.some((line) =>
      line.includes("time to first human review runs from open or leaving draft"),
    ),
  );

  const readme = readFileSync(new URL("../../README.md", import.meta.url), "utf8");
  const lines = readme.split("\n");
  const factory = lines.findIndex((line) =>
    line.includes("Measure change failure rate, rework, and recovery time"),
  );
  assert.ok(factory > 0);
  assert.ok(lines[factory + 1].startsWith("| Cutting edge | Observe | Next |"));
  assert.ok(lines[factory + 1].includes(rec.text));
  const details = readme.slice(readme.indexOf("<details>"));
  assert.ok(details.includes("<details>"));
  assert.doesNotMatch(details, /<details[^>]*\sopen/);
  assert.ok(details.includes(report?.url ?? "missing-report"));
  assert.ok(details.includes(page?.url ?? "missing-page"));
  assert.ok(details.includes(paper?.url ?? "missing-paper"));

  const app = readFileSync(new URL("../components/line/app.tsx", import.meta.url), "utf8");
  assert.match(app, /group\.collapsed/);
  assert.match(app, /<details key=\{group\.heading\}/);
  assert.doesNotMatch(app, /<details[^>]*\sopen/);
});
