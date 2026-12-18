# Changelog

All notable changes to Line are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Line is a live site with no version numbers, so each section is the date the change merged (YYYY-MM-DD, Europe/London).

Research-driven entries say what changed, why, and which sources back it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## 2026-12-14

### Added

- Station 08 (Observe) recommendation `define-slos`: define SLOs on user-facing outcomes and alert on sustained error-budget burn, not raw thresholds. Sources: Google SRE book "Service Level Objectives" (2016), SRE Workbook "Alerting on SLOs" (2018), and DORA "Monitoring and observability" (undated, read 14 December 2026). Tools: none listed, gap named. Guide version bumped by this entry. `audit.ts` already lists SLOs in station 08 evidence, so it is unchanged. ([#76](https://github.com/adamsuk/line/issues/76))

### Changed

- Upgraded `lucide-react` from 0.510 to 1.x (`@vitejs/plugin-react` is already at 6). `package-lock.json` changed: protected path, maintainer review and merge required. ([adamsuk/line#65](https://github.com/adamsuk/line/issues/65))
- The `test` workflow (`.github/workflows/test.yml`) now also runs on push to `main`, so the check reruns on the commit that lands. Same steps (typecheck, lint, `npm run test:factory`); `npm test` stays out (line#62). Protected path (CI config): maintainer review requested. ([adamsuk/software-factory#118](https://github.com/adamsuk/software-factory/issues/118))

## 2026-12-13

### Removed

- Removed the unused `recharts` dependency (`^2.13.0`) from `package.json` and `package-lock.json`, along with the transitive packages only it pulled in. `grep -r recharts src/` finds nothing, so there is no chart code to port to recharts 3. ([#158](https://github.com/adamsuk/line/issues/158))

## 2026-12-13

### Added

- `.github/workflows/pages.yml` now attests the GitHub Pages artifact (`artifact.tar` from `actions/upload-pages-artifact`) with SHA-pinned `actions/attest-build-provenance` (v4.2.2). The step runs only on pushes to main (`github.event_name == 'push'`, so not on `pull_request` or `workflow_dispatch`) and has no `continue-on-error`. The `build` job gets `attestations: write` alongside its existing permissions, and its harden-runner allowlist gains the sigstore and GitHub TUF hosts. The deploy job and artifact retention are unchanged. ([#159](https://github.com/adamsuk/line/issues/159))

## 2026-12-13

### Changed

- Upgraded `@eslint/js` from 9 to 10 to match `eslint` 10. The new recommended config's `preserve-caught-error` rule flagged `scripts/write-atomic.mjs`, so the EXDEV error it rethrows now carries the original error as its `cause`. No rule was switched off and no behaviour changes. ([#156](https://github.com/adamsuk/line/issues/156))

## 2026-12-13

### Changed

- Upgraded `@tanstack/react-table` from 8.21.3 to 9.3.1 (`package.json` and `package-lock.json`), superseding Dependabot PR #162. No source, type or test file in this repo imports the package, so there was no v9 API usage to migrate and behaviour is unchanged. ([#165](https://github.com/adamsuk/line/issues/165))

## 2026-12-13

### Changed

- Upgraded `globals` from 15.15.0 to 17.15.0 (range `^17.15.0`), superseding Dependabot's [#132](https://github.com/adamsuk/line/pull/132). `npm run lint` passes with no config or source changes and no rules disabled. ([#157](https://github.com/adamsuk/line/issues/157))
- Upgraded `@hookform/resolvers` from 5.9.1 to 7.0.13 (range `^7.0.12`), superseding Dependabot's [#163](https://github.com/adamsuk/line/pull/163). No source file imports the package, so no code changes were needed and existing tests cover the build. ([#166](https://github.com/adamsuk/line/issues/166))

## 2026-12-12

### Added

- A new Return recommendation, `blameless-postmortem`, next to `record-what-happened`: after an incident, run a blameless postmortem, and for an agent-caused incident ask which guardrail was missing or bypassed, not who approved the change. It is distinct from `record-what-happened`, which is unchanged. Labelled Cutting edge: the blameless method is long established, but no source found tests it for agents. Source: [Postmortem Culture: Learning from Failure](https://sre.google/sre-book/postmortem-culture/) (Google SRE book, 2016), added to the Earlier, still current further-reading group. `src/factory/audit.ts` was not edited, and no existing assertion changed. The guide version is now 2026-12-12. ([#77](https://github.com/adamsuk/line/issues/77))
- A new Bench recommendation, `halt-redirect-agent`: a person can interrupt or redirect a running coding agent before it finishes a change, at a layer the agent cannot override (the tool's interrupt, a pre-tool hook or permission rule, a run cancel with credential revocation), not only a prompt instruction. Labelled Best practice. No listed tool was checked for it, so the entry names a gap. The station 03 audit evidence now asks whether a halt or interrupt mechanism exists and who may use it. Sources: [NIST AI RMF 1.0](https://nvlpubs.nist.gov/nistpubs/ai/nist.ai.100-1.pdf) (NIST, 26 January 2023), [Hooks reference](https://code.claude.com/docs/en/hooks) (Anthropic, Claude Code docs, undated), and the existing OWASP AI Agent and MCP Security entry. Existing tests: none changed; new tests only. ([#75](https://github.com/adamsuk/line/issues/75))

## 2026-12-07

### Fixed

- Restored the Grok PWA install-page assets the Nitro middleware serves: `public/__grok/icon-180.png` (a neutral 180x180 apple-touch icon) and `public/__grok/install/styles.css` (styles for `scripts/install-page.html`), so `nitro middleware and its bundled assets exist` passes. `scripts/grok-pwa-plugin.test.mjs` now runs in an empty temporary directory: its tests describe the plugin's defaults, but 8 of them read this repo's own `src/lib/og/site.json` (`"title": "Line"`), which overrode the title each test passed in. All 49 tests pass; no assertion changed. `.gitignore` now un-ignores just those two files; the rest of `public/__grok/` stays ignored. ([#142](https://github.com/adamsuk/line/issues/142))

### Added

- A new Observe recommendation, `run-traces`, next to `measure-factory` and `harness-evals`: record each agent run as an append-only execution trace (agent and model version, prompts and tools, each tool call, gate results, approvals, timing, cost) so a person can reconstruct why a change was made. Watch quality and cost from the traces, for example tokens per merged change, and turn a failed production run into a replayed eval, which is where `harness-evals` gets its cases. Labelled Cutting edge with limited evidence: two recent write-ups, no wide-adoption evidence. Sources: [Agentic Pipelines | Quality Gates for AI Coding Agents](https://www.sonarsource.com/resources/library/what-are-agentic-pipelines/) (Prasenjit Sarkar, Sonar, 10 November 2026), [Wiring Trace Capture Infrastructure to a Replay Eval Loop Without a Custom Harness](https://observabilitybrief.com/posts/wiring-trace-capture-infrastructure-to-a-replay-eval-loop-without-a-custom-harne) (Tomás Erhlich, Observability Brief, 13 November 2026). The Sonar further-reading entry, added for #104, now also notes this use; the Observability Brief source has a new entry in the collapsed 13 November 2026 group. The protected audit-cap test was not edited. ([#103](https://github.com/adamsuk/line/issues/103))
- Two Cutting edge recommendations on pruning or flagging unneeded edits after the agent finishes and before review: `prune-unneeded-edits` in Bench, next to `tests-out-of-reach`, and `review-unneeded-edits` in Review, on what a person should look at in an agent patch. Why: in one study, about 11% of agent code units were unneeded and 89% of those changed behaviour, and a harness prune with the visible tests had 67% recall and 46% precision, while the agent's own self-audit had 66% precision and 36% recall. The text also says a larger agent patch is not automatically sloppy (extra lines were mostly tests, 61%, and docs, 13%) and agent-added tests are not automatically waste (68% of injected bugs caught against 77% for task tests, 5% only by agent tests). It is one empirical study, not wide practice. `tests-out-of-reach` is unchanged. Source: [How Much Do Coding Agents Over-Edit, and Why?](https://arxiv.org/abs/2611.34875) (Goel, Steenhoek and Hu, arXiv, 25 November 2026), added to the existing collapsed Updated November 2026 further-reading group, with its own date, 25 November 2026. No existing assertion was changed, and the protected audit-cap test was not edited. ([#123](https://github.com/adamsuk/line/issues/123))

### Removed

- Removed one test from `scripts/write-atomic.test.mjs`, "every hand-over the og skill prints is one this script accepts": it reads `.grok/skills/og/SKILL.md` and `.grok/skills/og/references/`, Grok template docs this repo has never shipped, so it could only fail with ENOENT. The 10 tests of `scripts/write-atomic.mjs` itself are unchanged and pass. ([#143](https://github.com/adamsuk/line/issues/143))
- Removed three tests from `scripts/brand-check.test.mjs` that read `.grok/skills/og/SKILL.md` and `AGENTS.md`, Grok template docs this repo has never shipped (neither file is in its git history), so they could only fail with ENOENT: "SKILL.md and AGENTS.md name the marker path and bound this script uses", "the sections that own the brand-task prohibition never affirm a wait" and "SKILL.md tells the pass to self-check with the flag this CLI accepts". The 26 tests of `scripts/brand-check.mjs` itself are unchanged and pass. ([#141](https://github.com/adamsuk/line/issues/141))
### Changed

- The Review recommendation `measure-review-bot` now also says to test the review bot on real changes that introduced a security flaw, labelled Cutting edge from one new benchmark with no wide-adoption evidence. SecPRBench (265 tasks from nine critical systems such as Firefox, V8 and OpenSSL) found recall of 32.5% to 78.1% across eight models, and in 68% of misses the bot named the right file but the wrong mechanism. Source: [Can Agentic Code Review Catch Vulnerabilities Before They Are Merged?](https://arxiv.org/abs/2610.33509) (Yihan Yang et al., arXiv, 24 October 2026), with a dated entry in the Sep to Oct 2026 further-reading group. The pinned text and sources of `measure-review-bot` in `src/factory/self-audit.test.ts` are updated to match, with the maintainer's approval; no other assertion changed. ([#105](https://github.com/adamsuk/line/issues/105))
- The pull-request `test` check and `agents.test_command` now also run `npm test` (every `scripts/**/*.test.mjs` plus the app-data tests), after the existing typecheck, lint and `test:factory` steps, so failures there stay visible. ([#144](https://github.com/adamsuk/line/issues/144))
- The Source recommendation `egress-allowlist` now covers agent fetch tools such as `web_fetch` and other HTTP GET tools: allowlist their destinations, because a URL can leak secrets or source, and a fetch is not exempt from approval and destination checks. After an untrusted fetch, roll back workspace changes and start a fresh session. A sub-agent returning short snippets is only a partial mitigation. The Bench recommendation `staged-writes` now covers commands and file edits as well as pushes, PRs and comments, says the check runs as a hook outside the agent's context, fails closed and is deployed through managed settings, and says per-action approval prompts are not the main control (Anthropic reports 93% of Claude Code permission prompts are approved). Labels are unchanged. Why: the 28 November 2026 update to the OWASP cheat sheet. Sources: [Secure Coding with AI Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secure_Coding_with_AI_Cheat_Sheet.html) (OWASP, updated 28 November 2026), [How we built Claude Code auto mode](https://www.anthropic.com/engineering/claude-code-auto-mode) (Anthropic, 25 March 2026). The two sources are added to the existing collapsed Updated November 2026 further-reading group, dated 28 November 2026 and 25 March 2026. The protected audit-cap test was not edited. ([#121](https://github.com/adamsuk/line/issues/121))

## 2026-12-05

### Changed

- The Backlog recommendation `untrusted-issues` and the Source recommendations `sandbox-no-secrets`, `per-run-credentials` and `egress-allowlist` now recommend a structural prompt-injection limit, labelled Cutting edge: a session holds at most two of untrusted input, access to private data or secrets, and the ability to change state or reach the outside world. An intake agent that reads issue text gets no secrets and no write access, and a deploy step never consumes raw issue text. They also say to inspect tool output before it re-enters model context, since files and command output can carry instructions. These are recent vendor write-ups, not evidence of wide adoption. Sources: [Agentic Pipelines | Quality Gates for AI Coding Agents](https://www.sonarsource.com/resources/library/what-are-agentic-pipelines/) (Prasenjit Sarkar, Sonar, 10 November 2026), [Securing Agentic Coding: From Prompt to Pull Request](https://www.deepkeep.ai/blog/securing-agentic-coding-from-prompt-to-pull-request) (Yossi Altevet, DeepKeep, 11 November 2026). Both are added to the existing collapsed Updated November 2026 further-reading group. No new section was added. The protected audit-cap test was not edited. ([#104](https://github.com/adamsuk/line/issues/104))

## 2026-12-04

### Changed

- The Observe recommendations `measure-factory` and `harness-evals` now say to measure whether a multi-agent factory beats one coding agent on the same tasks, and at what cost, before expanding the line. Labelled Cutting edge. Why: in ASF-1, 96 runs, a triage, build, review and repair factory passed 55% of hidden acceptance tests against 49% for one agent (not significant), at 5.7x the cost and 8x the wait, and its reviewer approved none of 32 jobs, including 10 that passed every hidden test. It is one controlled experiment, not industry practice. Source: [Does an open-source software factory beat one coding agent? (ASF-1)](https://programmingtheloop.com/experiments/software-factory/) (Garry Meaburn, Programming the Loop, 8 November 2026). The source is added to the existing collapsed Updated November 2026 further-reading group. No new section was added. The protected audit-cap test was not edited. ([#89](https://github.com/adamsuk/line/issues/89))

## 2026-12-02

### Changed

- The Review recommendation `review-capacity` now states how the cap works, and stays Cutting edge. Cap the open agent PRs that are waiting for a person, sized from how many reviewers actually review well in a day. Agents pull new work only while that count is under the cap, and the cap is enforced in tooling, not only in a brief. At the cap, agents finish open work instead of starting new work: fix review comments, self-review, write intent and evidence into the PR, and split oversized changes. Lower the cap when PRs sit unread for a day. Do not raise it just because agents are idle, and AI first-pass review alone does not lift it. Why: the work in process idea is backed by DORA, but applying it to agents rests on a practitioner post and a survey, and no source found shows a cap shortens agent PR wait. Sources: [Capabilities: Work in process limits](https://dora.dev/capabilities/wip-limits/) (DORA, dora.dev, undated, read 2 December 2026), [Why AI Coding Agents Need WIP Limits Too](https://www.dainemawer.com/wip-limits-for-ai-agents) (Daine Mawer, dainemawer.com, 14 September 2026), [Level Up! AI-Driven Challenges and Adaptations to Code Review Practices](https://arxiv.org/abs/2611.18939) (Kaia Newman, Christian Bird, Jenna Butler and Emerson Murphy-Hill, arXiv, 13 November 2026). The 13 November further-reading section starts collapsed. ([#135](https://github.com/adamsuk/line/issues/135))

## 2026-12-02

### Changed

- The Review recommendation `path-risk` now adds a faster human lane for low-risk changes, and stays Cutting edge, Review, Next. Shape the work so risk concentrates: split a feature into small changes that can each clear review quickly, and gather the risky parts into one focused PR. The lane is a faster human approval, not no approval: one person's light spot-check and queue priority. Tier rules are read from the base branch, approval is bound to the exact commit and withdrawn on a new push, and a model may only score while fixed rules decide the lane. Test that classifier on real, labelled PRs and require that no change needing a person lands in the low lane. Why: one vendor's write-up shows this faster lane, and the AWS gated-review post already says a person still approves every tier. The new evidence is one team describing its own setup, not wide adoption, so the label stays Cutting edge. Note, 28 October 2026: Daylight approves its low lane automatically, with no person. Line says a named person approves every change, so Line does not adopt that part. Sources: [Accelerating the Software Factory: Code Review for an AI-Native Team](https://daylight.ai/blog/code-review-for-an-ai-native-team) (Asaf Rosentswaig, Daylight, 28 October 2026), [Building a gated review pipeline for AI coding agents on AWS](https://aws.amazon.com/blogs/devops/building-a-gated-review-pipeline-for-ai-coding-agents-on-aws/) (Owen Hawkins, Chris Williams and Trevor Schiavone, AWS DevOps Blog, 17 November 2026). Existing test: the path-risk expected text and source list in `self-audit.test.ts` now include these sentences and the Daylight source. The assertions stay exact equality. No assertion was removed or weakened. The protected audit-cap test was not edited. ([#137](https://github.com/adamsuk/line/issues/137))

### Added

- A cutting-edge Observe recommendation, `measure-review-wait`, next to measuring change failure rate, rework, and recovery time. Time to first human review runs from the pull request opening, or leaving draft, to the first human review or comment. CI and review bots do not count. Keep the wait before pickup apart from active review time. Report the tail beside the median. That tail advice is this guide's own, not a claim from the sources. Split agent-authored and human-authored pull requests. The Review recommendation `review-capacity` now points at this row. Why: "time to first review" without a definition can count bots, mix a capacity wait with review time, and hide a queue behind the median. It stays Cutting edge because the evidence is one vendor benchmark and one paper on public repositories, not evidence that teams widely measure review wait this way. Sources: [2026 Software Engineering Benchmarks Report](https://assets.linearb.io/image/upload/v1777392920/resources/LinearB_2026_Software_Engineering_Benchmarks_Report.pdf) (LinearB, 2026), summarised on [The AI code review bottleneck: why AI code waits 5x longer](https://linearb.io/resources/ai-code-review-bottleneck) (LinearB, page updated November 2026); [Not All Agents Are Equal: Code Quality and Post-Merge Maintenance Across Five Autonomous Coding Agents in the Wild](https://arxiv.org/abs/2609.17598) (Obada Kraishan, arXiv, 12 September 2026). DX Q3 2026 is already cited on `review-capacity` and is context only. ([#136](https://github.com/adamsuk/line/issues/136))

## 2026-12-01

### Changed

- The Review recommendation `background-review-agent` now describes several independent, complementary reviewers whose findings are merged into one review, by voting or with an aggregator agent. It stays Cutting edge, and the bot still has no merge authority. Why: one vendor's benchmark found several smaller complementary reviewers beat one stronger reviewer, but it is one production system, not evidence of wide adoption. Sources: [More agents, fewer blind spots: Inside GitHub Copilot code review](https://github.blog/ai-and-ml/github-copilot/more-agents-fewer-blind-spots-inside-github-copilot-code-review/) (GitHub, GitHub Blog, 30 November 2026). Existing test: one id list in `self-audit.test.ts` gained the new reference, as approved by the maintainer. ([#122](https://github.com/adamsuk/line/issues/122))

### Added

- A cutting-edge Observe recommendation, `cheap-model-routing`: route grunt work, such as bulk file reads and boilerplate generation, to a cheaper model, keep the frontier model for judgment, and enforce the routing with a hook, for example a PreToolUse hook that blocks an oversized read and redirects it. Why: a routing rule written only in agent config or CLAUDE.md was advisory and got ignored, and Line had no advice on model routing or on enforcing it outside the prompt. The card stays Cutting edge because the evidence is one engineering write-up and open plugins, with no wide-adoption evidence. Sources: [Portal by Spotify cut my Claude Code token usage by 90%](https://engineering.atspotify.com/2026/9/portal-by-spotify-cut-my-claude-code-token-usage-by-90) (Dimitri Mazmanov, Spotify Engineering, 3 September 2026), [portal-ai-plugins](https://github.com/spotify/portal-ai-plugins/) (Spotify, GitHub, undated). ([#124](https://github.com/adamsuk/line/pull/124))

## 2026-11-28

### Changed

- The Review card `measure-review-bot` now says to keep the review bot advisory, not a required merge check, until it has been measured on known defects. A new Review card, `helpers-not-clearance`, says author-spawned helper agents do not count as independent clearance, including a review panel the author started. The Review question on sending a change back now links both cards. Both stay Cutting edge because the evidence is one operator write-up, not wide adoption. Source: [How We Run Our Software Factory (and What Broke)](https://thegrowthproject.com/blog/how-we-run-our-software-factory/) (Daniel Vacic, The Growth Project, 7 November 2026). ([#88](https://github.com/adamsuk/line/issues/88))

## 2026-11-26

### Changed

- The factory's intake station may now triage Line's issues: `.github/factory.yml` lists `intake` in `agents.roles` next to `builder` and `reviewer`. Why: intake refuses to triage a repo without that role, so Line's `factory:triage` issues could only reach `factory:ready` by hand. Merging stays with a person (`agents.merge: false`).

### Removed

- The sign-in scaffolding from the app-builder template Line started from: `src/lib/auth/`, the Better Auth schema in `migrations/auth/`, the dev-only `/auth/popup` and `/__app-env` routes, `npm run check:auth`, the sign-out and auth-invariant scripts with their tests, and the `better-auth`, `jose` and `kysely` dependencies. The cross-site request guard that connector calls still use moved to `src/lib/app-data/isolation.server.ts`. Why: Line has no sign-in. The GitHub Pages site never loaded this code, and the dev server shipped it switched off, yet it kept raising Better Auth upgrades (#85) that broke nothing a visitor could reach. ([#116](https://github.com/adamsuk/line/pull/116))

## 2026-11-23

### Changed

- The cutting-edge Source recommendation on per-run credentials now says the sandbox does not hold the cleartext credential. A proxy or broker outside the sandbox adds the real credential only to an allowed request, and the sandbox sees a placeholder or no key. A run still gets a fresh sandbox, a task-scoped token that expires within about an hour, nothing carried into the next run, and a policy check on every tool call. Why: a short-lived token that sits inside the sandbox can still be read or spent by a prompt injection on a channel that is already allowed. Three practitioner and vendor write-ups from 16 to 18 November 2026 describe keeping the real credential outside the sandbox. That is not evidence that teams widely do this, so the label stays Cutting edge. Sources: [External sandboxes for coding agents](https://blog.primeradiant.com/external-sandboxes-for-coding-agents/) (Simon Willison, Primeradiant, 16 November 2026), [Introducing Islo: the safe way to run enterprise software factories](https://islo.dev/blog/launching-islo-enterprise-software-factories/) (Adam Gold, Islo, 17 November 2026), [Coding Agent Sandboxes That Contain Prompt Injection](https://pastagi.com/guides/coding-agent-sandboxes-egress-guide/) (Rachel Brennan, PastAGI, 18 November 2026). The earlier citations still back the fresh sandbox, the task-scoped token, and the policy check: [How We Gave AI Agents the Keys to Production and Still Sleep at Night](https://engineering.monday.com/how-we-gave-ai-agents-the-keys-to-production-and-still-sleep-at-night/) (monday AI engineering, 26 October 2026), [Secure Coding with AI Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secure_Coding_with_AI_Cheat_Sheet.html) (OWASP Cheat Sheet Series, Undated). ([#113](https://github.com/adamsuk/line/pull/113))

## 2026-11-21

### Added

- A cutting-edge Backlog recommendation, `approve-spec-before-code`: a person approves the work order's specification before any coding agent writes code. The specification covers intent, acceptance checks, constraints, and out of scope. After that approval, agents may build. The agent that writes the change still does not grade its own work. A new Backlog audit question asks whether a person approves that specification before generation, and the station's audit evidence records the same check. No listed product requires a person to accept the specification before a coding agent writes code, so the card names that gap. The card stays Cutting edge because the evidence is two practitioner posts from 17 November 2026, not wide adoption. Sources: [Specs, Not Prompts: Putting Machine-Readable Intent Back at the Center of the Development Lifecycle](https://www.computer.org/publications/tech-news/research/specification-driven-agentic-software) (Ashif Anwar, IEEE Computer Society, 17 November 2026), [Building a gated review pipeline for AI coding agents on AWS](https://aws.amazon.com/blogs/devops/building-a-gated-review-pipeline-for-ai-coding-agents-on-aws/) (Owen Hawkins, Chris Williams and Trevor Schiavone, AWS DevOps Blog, 17 November 2026). ([#109](https://github.com/adamsuk/line/issues/109))
- A cutting-edge Review recommendation: classify a change's risk from the paths and files it touches, not from what the author or agent declares. Review related changes together, so a high-risk edit cannot be split into low-risk pieces. CI and deploy configuration, secrets, authentication, IAM, and migrations stay with a person and get a deeper review. The Review question on scaling depth now links this card alongside small-PR review and review capacity. No listed product classifies risk from the paths touched and keeps related changes in one review, so the card names that gap. Why it stays Cutting edge: the evidence is two practitioner posts from 17 and 20 November 2026, and one team, after measuring disagreement, also lets an agent merge some low-risk changes. Line takes path-based risk and a person who still approves. It does not treat that AI-only merge as best practice, and human approval stays as it is. Sources: [Building a gated review pipeline for AI coding agents on AWS](https://aws.amazon.com/blogs/devops/building-a-gated-review-pipeline-for-ai-coding-agents-on-aws/) (Owen Hawkins, Chris Williams and Trevor Schiavone, AWS DevOps Blog, 17 November 2026), [Building a Software Factory](https://runway.com/news/engineering/building-a-software-factory) (Alejandro Alvarez, Runway, 20 November 2026). ([#112](https://github.com/adamsuk/line/pull/112))

## 2026-11-12

### Changed

- Harden-Runner now blocks egress in the `pages.yml` deploy job, with `allowed-endpoints` copied from the insights of main run [43043623745](https://github.com/adamsuk/line/actions/runs/43043623745) (`api.github.com:443`). `src/factory/egress.test.ts` no longer exempts it, so only `links.yml` stays on `audit` (adamsuk/software-factory#373).
- Harden-Runner now blocks egress in `changelog.yml`, `codeql.yml` (both jobs), `test.yml` and the `pages.yml` build job, with `allowed-endpoints` copied from each job's recommended policy (port 443 only, no wildcards). The `pages.yml` deploy job (no list until a main run where it ran) and `links.yml` (checks arbitrary external URLs) stay on `audit`, each commented in the workflow. A new `src/factory/egress.test.ts`, run by `npm run test:factory`, fails on any other Harden-Runner step that is `audit`, has no list, uses a wildcard or lists a non-443 endpoint (adamsuk/software-factory#370).
- The Pages deploy workflow now pins `actions/checkout`, `actions/setup-node`, `actions/configure-pages`, `actions/upload-pages-artifact` and `actions/deploy-pages` by full commit SHA with a version comment, as the other workflows already do. A new `src/factory/workflows.test.ts`, run by `npm run test:factory`, fails on any non-local `uses:` that is not pinned to 40 hex (adamsuk/software-factory#353).

## 2026-11-11

### Added

- A `size-label.yml` workflow that calls gh-factory's reusable size-label workflow, pinned by full commit SHA, so every pull request here gets a `size/XS` to `size/XL` label and the reviewer can escalate large ones (adamsuk/software-factory#339).

## 2026-11-06

### Changed

- The Changelog and Test workflows now also trigger on `merge_group`, so required checks report on a merge queue's temporary branch. Without this, enabling the queue would leave every required check pending and stall merges (adamsuk/software-factory#312).

### Added

- Six cutting-edge recommendations for practices the station prose already described but the audit never scored: the triage agent drops duplicates and routes issues (Backlog), small work orders labelled for the factory and a separate QA agent (Bench), a background adversarial review agent (Review), a monitoring agent that turns alerts into work orders (Observe), and a record agent that writes down what happened (Return). Each station's audit evidence has a matching line, so the audit prompt asks for it. Why: Line audits only what `guide.json` lists as a recommendation. Sources: the pieces the guide already cites for each station (Iusztin, Osmani, Savkin, DORA small batches, CRBugBench).
- Two best-practice recommendations for gaps the audit evidence already asked about but no recommendation covered: protect the default branch with a required pull request, passing checks and review (Source), and build the artifact once and promote the same digest through every environment instead of rebuilding (Artifact, and it closes the matching gap in Release's "promotion moves the same bytes" prose too). Sources: [About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) (GitHub Docs, Undated), [AI governance for coding agents: policies and enforcement](https://www.coderabbit.ai/guides/ai-governance-coding-agents) (Brandon Gubitosa, CodeRabbit, 23 June 2026), [Immutable Artifacts](https://beyond.minimumcd.org/docs/pipeline/immutable-artifacts/) (MinimumCD and DojoConsortium, last updated 8 October 2026), [Build Once, Promote Everywhere: Stop Rebuilding Artifacts per Environment](https://oneuptime.com/blog/post/2026-07-28-build-once-promote-everywhere/view) (Nawaz Dhandala, OneUptime, 28 July 2026).
- A coverage report, `docs/coverage-report-2026-11-04.md`, with findings per station and per category. Four gaps were filed as sub-issues of #73; [#74](https://github.com/adamsuk/line/issues/74) was resolved earlier by [#81](https://github.com/adamsuk/line/pull/81) (`clean-runner-merge-queue`), while [#75](https://github.com/adamsuk/line/issues/75), [#76](https://github.com/adamsuk/line/issues/76), and [#77](https://github.com/adamsuk/line/issues/77) still need a credible source.
- A test that fails when a station's audit evidence or access is empty, or missing from the audit prompt or `guide.json`.
- `npm run check:links` and a weekly, non-required `links.yml` workflow that check every source and tool URL resolves. It caught one dead link in review before this merged (a GitLab docs page), which is why `protect-default-branch` cites GitHub rulesets alone. (adamsuk/line#73)

## 2026-11-05

### Added

- A required `Target repository` field at the top of the Task issue form, prefilled with `Target repo: owner/repo`, so every form-filed task names the single repository it lands in before station 01 marks it ready. It matches the gh-factory baseline form. (adamsuk/software-factory#110)

## 2026-11-04

### Added

- A Best practice Backlog recommendation, `ask-before-building`: when a ticket is ambiguous or its done-checks are missing, the triage agent asks the owner targeted questions, ideally as quick multiple-choice answers, and records the answers on the ticket before it is marked ready. It does not guess. The Backlog audit question on refusing work now assesses clarification as well as checks, so it only counts as covered when an ambiguous ticket is sent back for the owner's answers first, and the question on treating issue text as data now counts writing those answers to the ticket as a controlled write, not as taking orders from the issue. The Backlog audit evidence asks whether triage has a clarifying-questions step and whether questions and answers are recorded on the issue. GitHub Spec Kit's `/clarify` command is a partial fit: it asks and records answers, but in the spec, not the ticket. Why: nothing in the guide told the triage agent to raise ambiguity with the owner, so the audit could never flag its absence, and the rubric had to catch up once it could. Stored audit answers are cleared because the rubric change can flip what an existing answer means. Sources: [Ambig-SWE: Interactive Agents to Overcome Underspecificity in Software Engineering](https://arxiv.org/abs/2502.13069) (arXiv, 18 February 2025), [ClarifyGPT: Empowering LLM-based Code Generation with Intention Clarification](https://arxiv.org/abs/2310.10996) (arXiv, 17 October 2023). (#72)
- A Gate recommendation: run the required checks on a fresh runner from the snapshot, not in the agent's sandbox, and use a merge queue so each change is checked against the latest base and the changes queued ahead of it before it merges. GitHub's merge queue, Trunk Merge Queue and Mergify are a partial fit: they do not run checks on a clean runner. The Gate audit evidence already asks which checks are required and whether a merge queue is used, and now also asks about a clean runner, so `audit.ts` records `clean-runner-merge-queue` in its gate-refuse recommendations. Why: the Gate's thesis names a clean machine, but no card covered it or the queue. Sources: [Managing a merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue) (GitHub Docs, Undated), [GitHub-hosted runners](https://docs.github.com/en/actions/concepts/runners/github-hosted-runners) (GitHub Docs, Undated), [Capabilities: Continuous integration](https://dora.dev/capabilities/continuous-integration/) (DORA, Undated). (adamsuk/line#74)

## 2026-11-03

### Changed

- Pinned `step-security/harden-runner` (v2.22.3, `egress-policy: audit`) as the first step of every job in the test, pages (build and deploy), CodeQL and changelog workflows, at the same commit as gh-factory's `ci.yml`. Audit mode records outbound traffic without blocking it. (adamsuk/software-factory#223)

### Added

- A cutting-edge Observe recommendation: before merge, record the behaviour the change should produce as a small check, such as a request and the response it should return, then run that same check after the deploy and close the work order only when it passes. A green run, a closed issue, or a finished deploy does not by itself show the change works. The Observe question on a missed outcome reopening the work order now links this card as well as factory measurement. No product feature was found for that close rule, so the card names the gap. Why: a green run, a closed issue, or a finished deploy can all report success while the change is broken. Source: [AI coding agent mistakes: what broke and the lessons learned](https://www.andrewconnell.com/articles/ai-coding-agent-mistakes-lessons-learned/) (andrewconnell.com, 30 October 2026). ([#68](https://github.com/adamsuk/line/pull/68))
- A cutting-edge Source recommendation: each agent run gets a fresh sandbox and a token scoped only to the repos that task needs. The token expires within about an hour, and nothing from the run carries into the next one. Every tool call is seen by a policy check, and there is no general-purpose shell, HTTP, or eval tool that can bypass that check. No listed product does all three, so the card names that gap. The Source audit question on production secrets now links to it as well as the sandbox with no production secrets. Why: one engineering post, plus the OWASP guidance on ephemeral credentials already in Line, is not enough to call it best practice. Sources: [How We Gave AI Agents the Keys to Production and Still Sleep at Night](https://engineering.monday.com/how-we-gave-ai-agents-the-keys-to-production-and-still-sleep-at-night/) (monday AI engineering, 26 October 2026), [Secure Coding with AI Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secure_Coding_with_AI_Cheat_Sheet.html) (OWASP Cheat Sheet Series, Undated). ([#69](https://github.com/adamsuk/line/pull/69))

## 2026-10-27

### Added

- A pull-request check named `test` that runs typecheck, lint and the factory tests, and a factory config that records that command for later builders. `npm test` stays out of CI until the failures tracked in #62 are fixed. The check runs with `persist-credentials: false`, and the empty catch in the token-hashing fallback now explains why it ignores an unparseable payload, so lint passes. Why: the Pages build ran the factory tests, but a builder had no recorded command for typecheck, lint and those tests together.

### Changed

- The changelog check now skips Dependabot pull requests, because dependency bumps carry no changelog entry and were all failing CI.

## 2026-10-26

### Added

- A cutting-edge Review recommendation: start review from a short record, not the diff. It names the agreed behaviour, the checks that ran on this commit, any behaviour nobody asked for, and how far a mistake would reach. No tool builds it yet, so the card names that gap. The Review audit question on what evidence the reviewer reads now links to it. Why: two independent October pieces converge on evidence-first review as agents outpace reviewers, and the audit question had no recommendation behind it. Sources: [Code Review After Code Gets Cheap](https://www.oreilly.com/radar/code-review-after-code-gets-cheap/) (O'Reilly Radar, 16 October 2026), [Redesign how your team ships software with AI agents](https://about.gitlab.com/blog/redesign-how-your-team-ships-software-with-ai-agents/) (GitLab Blog, 20 October 2026). ([#48](https://github.com/adamsuk/line/pull/48))

## 2026-10-25

### Added

- A cutting-edge Review recommendation: let agents open only as many PRs as people can read, track time to first review and reviewer load, and slow the agents before review turns into silent approval. DX and Swarmia are partial tools. Why: agents now write faster than people review, and the queue grows quietly. Sources: [State of AI Impact in Engineering: Q3 Report](https://getdx.com/report/state-of-ai-impact-in-engineering-q3-report/) (DX, Q3 2026 data), [AI Writes Faster Than Humans Can Review](https://arxiv.org/abs/2607.01904) (2 July 2026), and as a counterpoint [Mockus and others, ESEM 2026](https://drops.dagstuhl.de/storage/00lipics/lipics-vol394-esem2026/LIPIcs.ESEM.2026.93/LIPIcs.ESEM.2026.93.pdf) (September 2026). ([#46](https://github.com/adamsuk/line/pull/46))
- A cutting-edge Bench recommendation: keep tests out of the agent's reach. A change that edits, skips, or deletes an existing test goes to a person, and the gate counts a skipped test as a fail. CODEOWNERS and GitHub rulesets are partial tools. Why: agents pass by changing the tests that judge them, and their summaries still read green. Sources: [ImpossibleBench](https://arxiv.org/abs/2510.20270) (23 October 2025), [hacktrace](https://arxiv.org/abs/2610.03055) (2 October 2026), [Who Holds the Pen?](https://arxiv.org/abs/2609.29921) (24 September 2026). ([#46](https://github.com/adamsuk/line/pull/46))
- An audit question at Release: how long does a rollback take, measured? A gap opens progressive release and the human release gate. Why: the audit asked whether anyone can roll back, not how fast. ([#46](https://github.com/adamsuk/line/pull/46))
- Five new sources in Further reading, each dated. ([#46](https://github.com/adamsuk/line/pull/46))
- A homepage that leads with the thesis: a change moves only on evidence, never on a claim, and when a station fails it, people fix the line, not just the change. It has a short why a line paragraph and two ways in: Walk the line (unchanged) and Audit your setup. Line now opens on the homepage, and Start over returns to the walk. Why: the site opened straight into the walk and never said what it argues. ([#42](https://github.com/adamsuk/line/pull/42))
- Audit your setup: five setup questions (intent, outcome signal, harness, instruction files, who can stop the line), then two to four questions per station, each with a covered, partial and gap rule. A gap opens that station's existing recommendations and tools. A summary scores each station and names the weakest. Answers stay in this browser's localStorage, with no sharing or export. Why: Scott wanted a way to check a real setup against Line. The questions reuse the recommendations already in the guide, so nothing is added or copied. ([#42](https://github.com/adamsuk/line/pull/42))

### Changed

- The Gate audit's first question now asks whether merge reads the required checks' result from CI, not the agent's summary or the PR text, and a skipped check counts as red. The Review audit's scale question now also asks about time to first review, reviewer load and a cap on agent PRs. Both are folded into existing questions because each station keeps two to four. Why: an agent's summary can read done when the checks did not pass. ([#46](https://github.com/adamsuk/line/pull/46))
- Three tabs instead of five: Home, Walk the line and The guide. The parts now sit on Home below the hero, and Audit your setup is a labelled section at the end of the guide, with an entry card at the top. The view is kept in the URL hash, and #parts and #audit open the section where that content now lives. Why: Scott found too many options, and on a phone the tab bar wrapped to two rows. It now fits one row at 390px and up. ([#44](https://github.com/adamsuk/line/pull/44))
- The guide's recommendation cards now list suggested tools, the same list the station cards in the walk show. Why: Scott asked for suggested tools in the guide, and only the walk had them. ([#40](https://github.com/adamsuk/line/pull/40))

## 2026-10-24

### Added

- Assess your setup with an LLM: a collapsed section in the guide with a read-only audit prompt, a scoring rubric, and MCP servers to connect. The site now serves guide.json, llms.txt, and llms-full.txt, built from the page's data and versioned by this changelog. Cutting edge. Sources: [MCP specification 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28), [llms.txt v2](https://llmstxt.org/). ([#36](https://github.com/adamsuk/line/pull/36))
- A cutting-edge Return recommendation to audit the whole setup with a read-only agent over MCP, with GitHub MCP Server and Datadog MCP Server as partial tools. ([#36](https://github.com/adamsuk/line/pull/36))
- A collapsed Changelog section on the site, built from this file at build time so it never drifts. The latest three dates show, with older ones behind a second toggle. ([#32](https://github.com/adamsuk/line/pull/32))
- This changelog, backfilled from the merged PRs. Every PR now adds an entry, with a PR template checkbox and a CI check (skip with the `skip-changelog` label). ([#30](https://github.com/adamsuk/line/pull/30))

### Changed

- The audit prompt's per-station lists read mid-sentence: each item starts lowercase unless it is a name like CI or GitHub. ([#38](https://github.com/adamsuk/line/pull/38))
- The Tools section marks each tool with the stations it covers, full or partial, and filters by station to show how each tool helps there. Ratings come from the existing per-recommendation fits, so no new claims. ([#34](https://github.com/adamsuk/line/pull/34))

## 2026-10-23

### Added

- Link the blog post on how Line was researched from the README. ([#22](https://github.com/adamsuk/line/pull/22))

## 2026-10-22

Research update.

### Added

- Artifact and Release recommendations: attest each build's provenance (cutting edge), progressive release and a human release gate (best practice). ([#24](https://github.com/adamsuk/line/pull/24))
- A Tools section on the site and in the README, with every link re-checked on 22 Oct 2026. ([#24](https://github.com/adamsuk/line/pull/24))
- A View on GitHub link in the header. ([#20](https://github.com/adamsuk/line/pull/20))
- The footer shows the deployed commit's date and sha. ([#28](https://github.com/adamsuk/line/pull/28))

### Changed

- Review bot benchmarking moved back from best practice to cutting edge. Factory measurement now cites DORA 2025, DORA ROI, DX LXD3 2026 and the post-merge fate study, and drops CRBugBench. ([#24](https://github.com/adamsuk/line/pull/24))
- Split two broad recommendations into smaller ones (spec sign-off and checks; self-healing CI into triage, fix as PR, cap the fix loop, and hand off to a person). Labels and sources kept. ([#24](https://github.com/adamsuk/line/pull/24))
- Each station's recommendation cards show their tools, and the bottom tools list is slimmer. ([#26](https://github.com/adamsuk/line/pull/26))

## 2026-10-21

Research update: Line became a guide to bringing agents into a software factory, with labelled, sourced recommendations.

### Added

- The guide: which bot to bring in at each station, at which stage (Start, Next, Later), and where a person stays in the loop. ([#10](https://github.com/adamsuk/line/pull/10))
- Each recommendation is labelled best practice or cutting edge, with a Guardrails stage and a Further reading list. Best practice needs at least two sources. ([#12](https://github.com/adamsuk/line/pull/12))
- Credit the software factory pieces Line is built on. ([#6](https://github.com/adamsuk/line/pull/6))
- Deploy Line to GitHub Pages, and link the live site from the README. ([#2](https://github.com/adamsuk/line/pull/2), [#4](https://github.com/adamsuk/line/pull/4))

### Changed

- Four cutting-edge recommendations tightened from October sources, with five dated sources added to Further reading. ([#16](https://github.com/adamsuk/line/pull/16))
- Review bot benchmarking promoted to best practice (IronBee added). Harness evals stay cutting edge, now citing PACE-Bench and Cortex. ([#18](https://github.com/adamsuk/line/pull/18))
- Built on and Further reading are collapsed by default, so the page stays easy to read. ([#14](https://github.com/adamsuk/line/pull/14))
- The gate runs before review, and agents build. ([#8](https://github.com/adamsuk/line/pull/8))

## 2026-10-08

### Added

- Line, a walkable software factory: one work order moving through nine stations.
