import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  ADOPTION_STAGES,
  ALL_REFERENCES,
  COMMIT_MESSAGE,
  FURTHER_READING,
  GUIDE,
  MATURITY,
  RECOMMENDATIONS,
  REFERENCES,
  STATIONS,
  STATION_IDS,
  stationIndex,
  TOOLS,
  TOOL_LIST,
  TOOL_COVERAGE,
  FIT_MEANING,
} from "./model.ts";

test("nine stations, numbered in order", () => {
  assert.equal(STATIONS.length, 9);
  STATIONS.forEach((s, i) => {
    assert.equal(s.id, STATION_IDS[i]);
    assert.equal(s.index, String(i + 1).padStart(2, "0"));
  });
});

test("the gate runs before review", () => {
  assert.ok(stationIndex("gate") < stationIndex("review"));
});

test("every station has a guide with a known adoption stage", () => {
  const stages = ADOPTION_STAGES.map((g) => g.stage);
  for (const id of STATION_IDS) {
    const guide = GUIDE[id];
    assert.ok(guide, id);
    assert.ok(stages.includes(guide.stage), id);
    assert.ok(guide.bot.length > 0 && guide.human.length > 0, id);
  }
});

test("every adoption stage has a station or a recommendation", () => {
  for (const { stage } of ADOPTION_STAGES) {
    const hasStation = STATION_IDS.some((id) => GUIDE[id].stage === stage);
    const hasRecommendation = RECOMMENDATIONS.some((r) => r.stage === stage);
    assert.ok(hasStation || hasRecommendation, stage);
  }
});

test("guardrails go up before coding agents", () => {
  const order = ADOPTION_STAGES.map((g) => g.stage);
  assert.ok(order.indexOf("Guardrails") > -1);
  assert.ok(order.indexOf("Guardrails") < order.indexOf("Next"));
  assert.equal(GUIDE.bench.stage, "Next");
  assert.ok(RECOMMENDATIONS.some((r) => r.stage === "Guardrails" && r.station === "source"));
  assert.ok(RECOMMENDATIONS.some((r) => r.stage === "Guardrails" && r.station === "bench"));
});

test("Built on keeps its four pieces", () => {
  assert.deepEqual(
    REFERENCES.map((r) => r.id),
    ["osmani", "iusztin", "savkin", "savkin-review"],
  );
});

test("every recommendation has a label, a known station and stage, and a credited source", () => {
  const credited = new Set(ALL_REFERENCES.map((r) => r.id));
  const labels = Object.keys(MATURITY);
  const stages = ADOPTION_STAGES.map((g) => g.stage);
  const ids = new Set<string>();
  for (const r of RECOMMENDATIONS) {
    assert.ok(!ids.has(r.id), `duplicate ${r.id}`);
    ids.add(r.id);
    assert.ok(labels.includes(r.maturity), r.id);
    assert.ok(STATION_IDS.includes(r.station), r.id);
    assert.ok(stages.includes(r.stage), r.id);
    assert.ok(r.text.length > 0, r.id);
    assert.ok(r.sources.length > 0, r.id);
    for (const id of r.sources) assert.ok(credited.has(id), `${r.id} cites ${id}`);
  }
});

test("best practice rests on more than one source", () => {
  for (const r of RECOMMENDATIONS.filter((r) => r.maturity === "Best practice")) {
    assert.ok(new Set(r.sources).size >= 2, r.id);
  }
});

test("both labels are in use", () => {
  for (const m of Object.keys(MATURITY)) {
    assert.ok(RECOMMENDATIONS.some((r) => r.maturity === m), m);
  }
});

test("every further reading piece backs a recommendation", () => {
  const cited = new Set(RECOMMENDATIONS.flatMap((r) => r.sources));
  for (const ref of FURTHER_READING.flatMap((g) => g.refs)) assert.ok(cited.has(ref.id), ref.id);
});

test("references have unique ids and https links", () => {
  assert.equal(new Set(ALL_REFERENCES.map((r) => r.id)).size, ALL_REFERENCES.length);
  for (const r of ALL_REFERENCES) assert.match(r.url, /^https:\/\//, r.id);
});

test("the README lists every recommendation with its label", () => {
  const readme = readFileSync(new URL("../../README.md", import.meta.url), "utf8");
  const rows = readme.split("\n");
  for (const r of RECOMMENDATIONS) {
    assert.ok(
      rows.some((row) => row.startsWith(`| ${r.maturity} |`) && row.includes(r.text)),
      r.id,
    );
  }
  for (const ref of FURTHER_READING.flatMap((g) => g.refs)) assert.ok(readme.includes(ref.url), ref.id);
});

test("every cited source is credited", () => {
  const known = new Set(ALL_REFERENCES.map((r) => r.id));
  const cited = [
    ...STATIONS.flatMap((s) => s.sources ?? []),
    ...Object.values(GUIDE).flatMap((g) => g.sources),
    ...ADOPTION_STAGES.flatMap((g) => g.sources),
  ];
  for (const id of cited) assert.ok(known.has(id), id);
});

test("each bench edit has its own commit message", () => {
  assert.equal(new Set(Object.values(COMMIT_MESSAGE)).size, 3);
});

test("no em or en dashes in station copy, the guide, or the recommendations", () => {
  // Titles are quoted as published, so they are left out.
  const refs = ALL_REFERENCES.map(({ title: _title, ...rest }) => rest);
  const copy = JSON.stringify([STATIONS, GUIDE, ADOPTION_STAGES, refs, RECOMMENDATIONS, MATURITY, TOOLS]);
  assert.doesNotMatch(copy, /[\u2013\u2014]/);
});

test("every recommendation maps to tools or names its gap", () => {
  const readme = readFileSync(new URL("../../README.md", import.meta.url), "utf8");
  for (const r of RECOMMENDATIONS) {
    const entry = TOOLS[r.id];
    assert.ok(entry, r.id);
    assert.ok(entry.tools.length > 0 || entry.gap, r.id);
    for (const t of entry.tools) {
      assert.match(t.url, /^https:\/\//, t.name);
      assert.ok(readme.includes(t.url), t.name);
    }
  }
  for (const id of Object.keys(TOOLS)) assert.ok(RECOMMENDATIONS.some((r) => r.id === id), id);
});

test("the tools list names each tool once", () => {
  assert.equal(new Set(TOOL_LIST.map((t) => t.url)).size, TOOL_LIST.length);
  const urls = new Set(Object.values(TOOLS).flatMap((e) => e.tools.map((t) => t.url)));
  assert.equal(TOOL_LIST.length, urls.size);
});

test("tool coverage rates every station for every tool, and nothing else", () => {
  assert.equal(TOOL_COVERAGE.length, TOOL_LIST.length);
  const urls = new Set(TOOL_LIST.map((t) => t.url));
  for (const t of TOOL_COVERAGE) {
    assert.ok(urls.has(t.url), t.name);
    assert.deepEqual(Object.keys(t.stations).sort(), [...STATION_IDS].sort(), t.name);
    assert.ok(Object.values(t.stations).some((c) => c.fit !== "None"), `${t.name} covers no station`);
  }
});

test("each coverage rating comes from TOOLS for a recommendation at that station", () => {
  for (const t of TOOL_COVERAGE) {
    for (const [station, cell] of Object.entries(t.stations)) {
      assert.equal(cell.fit === "None", cell.uses.length === 0, `${t.name} ${station}`);
      if (cell.uses.length) {
        const best = cell.uses.some((u) => u.fit === "Full") ? "Full" : "Partial";
        assert.equal(cell.fit, best, `${t.name} ${station}`);
      }
      for (const u of cell.uses) {
        const r = RECOMMENDATIONS.find((x) => x.id === u.recommendation);
        assert.ok(r, u.recommendation);
        assert.equal(r.station, station, `${t.name} ${u.recommendation}`);
        assert.equal(u.maturity, r.maturity);
        const src = TOOLS[r.id].tools.find((x) => x.url === t.url);
        assert.ok(src, `${t.name} not in TOOLS for ${r.id}`);
        assert.equal(u.fit, src.fit);
        assert.equal(u.note, src.note);
      }
    }
  }
  // And the other way: every tool in TOOLS shows up at its recommendation's station.
  for (const r of RECOMMENDATIONS) {
    for (const tool of TOOLS[r.id].tools) {
      const cov = TOOL_COVERAGE.find((t) => t.url === tool.url);
      assert.ok(cov?.stations[r.station].uses.some((u) => u.recommendation === r.id), `${tool.name} ${r.id}`);
    }
  }
});

test("fit meanings have no em or en dashes", () => {
  assert.doesNotMatch(JSON.stringify(FIT_MEANING), /[\u2013\u2014]/);
});

test("review-capacity caps open agent PRs and stays cutting edge", () => {
  const rec = RECOMMENDATIONS.find((r) => r.id === "review-capacity");
  assert.ok(rec);
  assert.equal(rec.station, "review");
  assert.equal(rec.stage, "Next");
  assert.equal(rec.maturity, "Cutting edge");
  assert.match(rec.text, /Track time to first review and reviewer load/);
  assert.match(rec.text, /Cap the open agent PRs that are waiting for a person/);
  assert.match(rec.text, /how many reviewers actually review well in a day/);
  assert.match(rec.text, /pull new work only while the count is under the cap/);
  assert.match(rec.text, /enforced in tooling, not only in a brief/);
  assert.match(rec.text, /finish open work instead of starting new work/);
  assert.match(rec.text, /fix review comments, self-review, write intent and evidence into the PR, and split oversized changes/);
  assert.match(rec.text, /Lower the cap when PRs sit unread for a day/);
  assert.match(rec.text, /Do not raise it just because agents are idle/);
  assert.match(rec.text, /AI first-pass review alone does not lift it/);
  assert.match(rec.text, /backed by DORA, but applying it to agents rests on a practitioner post and a survey/);
  assert.match(rec.text, /no source found shows a cap shortens agent PR wait/);
  assert.deepEqual(rec.sources, [
    "dx-q3-2026",
    "enterprise-2x",
    "meta-ai-review",
    "dora-wip-limits",
    "mawer-agent-wip",
    "newman-level-up",
  ]);
  assert.equal(
    TOOLS["review-capacity"].gap,
    "These measure the queue. The cap that stops agents pulling new work is yours to enforce in tooling.",
  );

  const refs = FURTHER_READING.flatMap((g) => g.refs);
  const dora = refs.find((r) => r.id === "dora-wip-limits");
  assert.equal(dora?.title, "Capabilities: Work in process limits");
  assert.equal(dora?.author, "DORA");
  assert.equal(dora?.publication, "dora.dev");
  assert.equal(dora?.date, "Undated, read 2 December 2026");
  assert.equal(dora?.url, "https://dora.dev/capabilities/wip-limits/");
  assert.match(dora?.took ?? "", /Do not raise it when people are idle/);

  const mawer = refs.find((r) => r.id === "mawer-agent-wip");
  assert.equal(mawer?.title, "Why AI Coding Agents Need WIP Limits Too");
  assert.equal(mawer?.author, "Daine Mawer");
  assert.equal(mawer?.date, "14 September 2026");
  assert.equal(mawer?.url, "https://www.dainemawer.com/wip-limits-for-ai-agents");
  assert.match(mawer?.took ?? "", /lower the cap/);

  const newman = refs.find((r) => r.id === "newman-level-up");
  assert.equal(
    newman?.title,
    "Level Up! AI-Driven Challenges and Adaptations to Code Review Practices",
  );
  assert.equal(newman?.author, "Kaia Newman, Christian Bird, Jenna Butler and Emerson Murphy-Hill");
  assert.equal(newman?.publication, "arXiv");
  assert.equal(newman?.date, "13 November 2026");
  assert.equal(newman?.url, "https://arxiv.org/abs/2611.18939");
  assert.match(newman?.took ?? "", /does not show that a cap shortens agent PR wait/);

  const section = FURTHER_READING.find((g) => g.refs.some((r) => r.id === "newman-level-up"));
  assert.equal(section?.heading, "13 November 2026");
  assert.equal(section?.collapsed, true);
  assert.equal(FURTHER_READING[0]?.heading, "November 2026");
  assert.equal(FURTHER_READING[2]?.heading, "7 November 2026");
  assert.ok(!FURTHER_READING[0]?.refs.some((r) => r.id === "newman-level-up"));

  const readme = readFileSync(new URL("../../README.md", import.meta.url), "utf8");
  assert.ok(readme.includes(rec.text));
  const details = [...readme.matchAll(/<details>([\s\S]*?)<\/details>/g)].map((m) => m[0]);
  const newmanDetails = details.find((block) => block.includes("13 November 2026"));
  assert.ok(newmanDetails, "README collapsible section");
  assert.equal(newmanDetails.includes(" open"), false);
  assert.ok(readme.includes(dora?.url ?? ""));
  assert.ok(readme.includes(mawer?.url ?? ""));
  assert.ok(readme.includes(newman?.url ?? ""));

  const app = readFileSync(new URL("../components/line/app.tsx", import.meta.url), "utf8");
  assert.match(app, /group\.collapsed/);
  assert.doesNotMatch(app, /<details[^>]*\sopen/);
});

test("background-review-agent is several complementary reviewers and cites GitHub's multi-agent review", () => {
  const rec = RECOMMENDATIONS.find((r) => r.id === "background-review-agent");
  assert.ok(rec);
  assert.equal(rec.maturity, "Cutting edge");
  assert.match(rec.text, /several independent, complementary review agents/);
  assert.match(rec.text, /by voting or with an aggregator agent/);
  assert.match(rec.text, /no merge authority/);
  assert.ok(rec.sources?.includes("copilot-multi-agent-review"));
  const ref = FURTHER_READING.flatMap((g) => g.refs).find((r) => r.id === "copilot-multi-agent-review");
  assert.ok(ref);
  assert.equal(ref.date, "30 November 2026");
  assert.match(ref.url, /^https:\/\/github\.blog\/.*more-agents-fewer-blind-spots/);
});

test("measure-factory and harness-evals recommend comparing the factory with one agent (ASF-1)", () => {
  const url = "https://programmingtheloop.com/experiments/software-factory/";
  const ref = ALL_REFERENCES.find((r) => r.id === ("asf-1" as never));
  assert.equal(ref?.url, url);
  assert.equal(ref?.date, "8 November 2026");
  for (const id of ["measure-factory", "harness-evals"]) {
    const rec = RECOMMENDATIONS.find((r) => r.id === id)!;
    assert.match(rec.text, /Cutting edge: /);
    assert.match(rec.text, /ASF-1/);
    assert.ok((rec.sources as string[]).includes("asf-1"));
  }
  assert.ok(FURTHER_READING.some((g) => g.refs.some((r) => r.url === url)));
});

test("prune-unneeded-edits and review-unneeded-edits cite the over-editing study as one study (arXiv 2611.34875)", () => {
  const url = "https://arxiv.org/abs/2611.34875";
  const ref = ALL_REFERENCES.find((r) => r.id === ("goel-over-edit" as never));
  assert.equal(ref?.url, url);
  assert.equal(ref?.date, "25 November 2026");
  const group = FURTHER_READING.find((g) => g.refs.some((r) => r.url === url));
  assert.equal(group?.collapsed, true);
  assert.equal(group?.heading, "Updated November 2026");
  for (const [id, station] of [
    ["prune-unneeded-edits", "bench"],
    ["review-unneeded-edits", "review"],
  ]) {
    const rec = RECOMMENDATIONS.find((r) => r.id === id)!;
    assert.equal(rec.station, station);
    assert.equal(rec.maturity, "Cutting edge");
    assert.match(rec.text, /2611\.34875/);
    assert.match(rec.text, /25 November 2026/);
    assert.match(rec.text, /one empirical study/);
    assert.ok((rec.sources as string[]).includes("goel-over-edit"));
  }
  const prune = RECOMMENDATIONS.find((r) => r.id === "prune-unneeded-edits")!;
  assert.match(prune.text, /not automatically sloppy/);
  assert.match(prune.text, /not automatically waste/);
  const rule = RECOMMENDATIONS.find((r) => r.id === "tests-out-of-reach")!;
  assert.match(rule.text, /edits, skips, or deletes an existing test goes to a person/);
});

test("egress-allowlist and staged-writes cover fetch egress and out-of-context hooks", () => {
  const egress = RECOMMENDATIONS.find((r) => r.id === "egress-allowlist");
  const staged = RECOMMENDATIONS.find((r) => r.id === "staged-writes");
  assert.ok(egress && staged);
  assert.match(egress.text, /web_fetch/);
  assert.match(egress.text, /roll back workspace changes and start a fresh session/);
  assert.match(egress.text, /partial mitigation/);
  assert.match(staged.text, /outside the agent's context/);
  assert.match(staged.text, /fail closed/);
  assert.match(staged.text, /managed settings/);
  assert.match(staged.text, /93%/);
  const group = FURTHER_READING.find((g) => g.heading === "Updated November 2026");
  assert.ok(group);
  assert.equal(group.collapsed, true);
  const urls = group.refs.map((r) => r.url).join(" ");
  assert.match(urls, /cheatsheetseries\.owasp\.org/);
  assert.match(urls, /anthropic\.com/);
});

test("halt-redirect-agent is a dated, sourced Bench recommendation and the audit asks about a halt mechanism", async () => {
  const rec = RECOMMENDATIONS.find((r) => r.id === "halt-redirect-agent");
  assert.ok(rec);
  assert.equal(rec.station, "bench");
  assert.match(rec.text, /cannot override/);
  const refs = FURTHER_READING.flatMap((g) => g.refs).filter((r) => rec.sources.includes(r.id as never));
  assert.ok(refs.some((r) => r.id === "nist-ai-rmf" && r.date === "26 January 2023"));
  assert.ok(refs.some((r) => r.id === "claude-code-hooks"));
  const { AUDIT_EVIDENCE } = await import("./audit.ts");
  assert.ok(AUDIT_EVIDENCE.bench.evidence.some((e) => /halt or interrupt mechanism/.test(e)));
});
