# Claude Code skills

Personal skills for running Claude Code as a coordinator that delegates work to subagents, cloud sessions and workflows, plus the tools around it. They work in any project, and OpenCode (V2) loads the same skill folders.

| Skill | What it decides |
| --- | --- |
| [model-mix](model-mix/SKILL.md) | Which model and effort each piece of delegated work gets (Haiku 5.5 for short reading and small mechanical tickets, Sonnet 5.6 for implementation, Opus 5.6 for security, verification and final review), the profile for the plan (Pro, Max, Ultra), and a budget check that paces the weekly limit against the elapsed week, counting banked limit resets. |
| [smart-ultracode](smart-ultracode/SKILL.md) | When a multi-agent workflow is worth it, how wide it should be within the plan's profile, which shape to use, and what to believe of its result. |
| [coordinator-method](coordinator-method/SKILL.md) | How delegated work runs: briefing cloud and local workers with clear limits and what to do at a block, merging only on green checks, safe git, a round of checks after every merge, the budget check before every launch, overnight loops, an acceptance run on the real app for big features, UI changes. Includes `launch.exp`, a launcher for Claude Code cloud sessions, a kickoff prompt for a new project, a UI checklist for workers and the pre-PR screenshot review, and the contracts of the local run tools for projects without CI. |
| [smart-mods](smart-mods/SKILL.md) | When a Claude Code mod is the right extension, how to write, test and install one globally, and how to vet someone else's mod before it runs with your permissions. |
| [cloud-worker](cloud-worker/SKILL.md) | How to launch, follow and collect cloud workers from this machine, Windows included, with `launch.ps1`. |
| [merge-gate](merge-gate/SKILL.md) | The review and merge procedure for a finished PR: review sized to the diff, verified findings applied, merge on the pinned head, then the follow-up: the same mistake searched elsewhere and turned into a check, and the review measured on past bugs. |
| [overnight](overnight/SKILL.md) | Running unattended overnight cheaply and safely: before sleeping, wake design, usage limits, keeping the machine awake, the morning summary. |
| [roadmap-tracker](roadmap-tracker/SKILL.md) | Tracker hygiene for the roadmap: pinned issue, milestones on every issue, labels mapped to the queue, tickets closed with the PR that landed them. |
| [matt-bridge](matt-bridge/SKILL.md) | How Matt Pocock's skills run inside the coordinator method, and which rule wins where they differ. |
| [verified-research](verified-research/SKILL.md) | Researching fast-changing facts with parallel readers, adversarial verifiers and a critic, and reporting them sorted by what survived. |
| [release-watch](release-watch/SKILL.md) | Watches Claude Code, model, price, plan and upstream skill changes with a no-model probe. On a change it verifies the facts, edits the skills on a branch, gets an Opus review and squash-merges fact-only PRs itself; a rule change waits for you. Runs every morning as a cloud routine; the prompt, the state file and the fact-or-rule test are in the folder. |
| [skill-audit](skill-audit/SKILL.md) | Auditing skills for trigger quality, size, duplication, stale facts and token cost, plus a pass on rules written for an older model (keep, delete, rewrite, narrow or enforce), with concrete edits. |
| [context-hygiene](context-hygiene/SKILL.md) | Keeping sessions cheap: what every turn pays, how to measure it, when to compact, clear or hand off. |
| [windows-ops](windows-ops/SKILL.md) | What an agent must know on Windows 11: shells, Git Bash path conversion, long paths, line endings, missing tools, where Claude Code keeps its files. |
| [mod-ui](mod-ui/SKILL.md) | The visual language of the mods: band, pane, chat card, toasts, theme colors, Desktop and terminal differences. |
| [clean-code](clean-code/SKILL.md) | Eight code-quality rules for code Claude writes or reviews (names, small functions, few arguments, no hidden side effects, KISS, DRY, YAGNI, SOLID), each blocking or advisory, with per-project overrides. |
| [git-conventions](git-conventions/SKILL.md) | Default naming for commits, branches, PR titles and merge subjects (Conventional Commits, Conventional Branch), the history and tag rules, and a Node validator with a commit-msg hook for projects with no CI of its own. |
| [shared-machine-checks](shared-machine-checks/SKILL.md) | Running heavy checks from many agents on one machine: one shared lock, memory and disk preflight, a compose project and ports per run, cleanup traps, stopping processes by recorded PID, demos tied to a commit, waiters for background jobs. |
| [adhd-replies](adhd-replies/SKILL.md) | How every reply to a person with ADHD is written: the answer first in one line, a few short bullets, the action last, one question at a time with a recommendation, one small first step for big tasks, no jargon. Risks and costs are never cut for brevity. |
| [assertions-go-red](assertions-go-red/SKILL.md) | Proving that critical test assertions can fail (security, money, data loss, bug-fix regressions): mutate the code, see it red, restore, and map every mutation to its red line in the PR. |
| [agent-evals](agent-evals/SKILL.md) | Building and reading evals for an AI feature in a product (agent, chatbot, prompt, judge): how many cases, code graders before LLM judges, the judge checked against a person, and a before/after comparison with an interval. From two Anthropic articles, with the added defaults marked. |
| [parity-rewrite](parity-rewrite/SKILL.md) | Rewriting or porting a system without changing its behavior: the old version judges the new one on the same inputs, differences are grouped by shape and fixed one group at a time, and the switch keeps a way back. |
| [logic-bug-hunt](logic-bug-hunt/SKILL.md) | Finding logic bugs in a module with no symptom: write its rules, try to prove them, run an input for every gap, report only what was reproduced, leave a test. |
| [project-setup](project-setup/SKILL.md) | One-time setup of a repository for Claude Code and OpenCode: inspect first, then a committed `.claude/settings.json` and `opencode.jsonc` with matching deny rules, `AGENTS.md` as the one instruction file with a `CLAUDE.md` that imports it, the four project facts, official stack skills, these skills kept installed and current for both tools, optionally Matt Pocock's skills, shipped as a chore PR. Run again, it reports drift. |
| [screen-map](screen-map/SKILL.md) | Building and keeping a screen map that every builder follows: lanes per platform, one frame per screen with real copy and a status, arrows for the flow, simulations of real users, the handoff spec to builders, and a project skill generated from the map. |
| [explainer-video](explainer-video/SKILL.md) | Making a narrated motion-graphics explainer with Remotion and an AI voice: questions in rounds, script, style frames, voice with word times, a measured timeline, scenes cued to spoken words, checks on stills, render and loudness master. Includes the timeline, contact-sheet and mastering scripts and a Remotion helper file. |
| [video-3d](video-3d/SKILL.md) | Making a short 3D film (5 to 90 seconds) about any subject from nothing, all in code: the facts, a story told by someone inside it, an independent second opinion, voice, music and effects, one table of times, checks on sheets of frames with fresh reviewers, loudness master and delivery. Includes the picture and sound engine and an example film that runs. Written in Italian. |
| [sales-deck](sales-deck/SKILL.md) | Building a non-technical sales presentation for one small-business client: copy that feels made only for them, a 13-slide structure from the problem to the price, the visual system, real screenshots, a local render check and recomputed numbers before publishing. |
| [always-on-agents](always-on-agents/SKILL.md) | The architecture of an agent that remembers between sessions and acts on its own: event inbox, timers, memory, permissions and outbox, the context cost of every run, a build order and a done list. From Anthropic's articles "Building always-on agents" and "Components of agent memory", with the added defaults marked. |
| [crea-prompt](crea-prompt/SKILL.md) | Turning a rough idea, or an existing prompt, into a complete prompt for Claude that follows Anthropic's guidelines: at most one question, system prompt or single prompt, reasons for the constraints, checkable success criteria, what to do when information is missing, then the assumptions and a test input. It writes the prompt and never runs the task. Written in Italian. |

The skills point to each other instead of repeating themselves. A project's own `AGENTS.md`, `CONTRIBUTING.md` and branch protection always win over them; project facts stay in the project.

## Install

Clone once and link every skill, so a `git pull` updates them. Claude Code reads `~/.claude/skills`; OpenCode reads `~/.claude/skills`, `~/.agents/skills` and `~/.config/opencode/skills`, so the two links below serve both. The loop installs every skill in this repo (all of them are in the table above) and skips a name that already exists:

```bash
git clone https://github.com/emanueledenaro/claude-skills.git ~/.agents/repos/claude-skills \
  && cd ~/.agents/repos/claude-skills \
  && mkdir -p ~/.agents/skills ~/.claude/skills \
  && for f in */SKILL.md; do
       id=${f%/SKILL.md}
       [ -e ~/.agents/skills/$id ] || [ -L ~/.agents/skills/$id ] || ln -s "$PWD/$id" ~/.agents/skills/$id
       [ -e ~/.claude/skills/$id ] || [ -L ~/.claude/skills/$id ] || ln -s ../../.agents/skills/$id ~/.claude/skills/$id
     done
```

Update with `git -C ~/.agents/repos/claude-skills pull --ff-only`. Check that no other copy shadows the repo: OpenCode ranks `~/.config/opencode/skills` above the other two folders, so an old copy or a link into a stale plugin marketplace clone there hides the current skill without a warning. The `project-setup` skill runs this check and fixes it. On Windows, use `windows-ops` for links.

Then add a routing block to your global `~/.claude/CLAUDE.md`, so every project reaches them at the right moment. OpenCode reads `~/.config/opencode/AGENTS.md` and never `CLAUDE.md`, so link it to the same file (`ln -s ~/.claude/CLAUDE.md ~/.config/opencode/AGENTS.md`) or paste the block there too. A link also hands OpenCode the Claude-only lines and the `@` imports of that file, which it does not follow; if you keep those in the global file, use a separate `AGENTS.md` with the block instead:

```markdown
Before launching any agent, cloud session, workflow or review, use `model-mix`. Before writing a workflow script, use `smart-ultracode`. When coordinating delegated work (workers, merges, rounds, overnight loops, UI changes), use `coordinator-method`. Before writing, changing, installing or reviewing a Claude Code mod or any plugin, or when asked for a pane, a band above the prompt, a custom command or a tool-call guard, use `smart-mods`; for what a mod draws, also `mod-ui`.
Launching or steering a cloud worker: `cloud-worker`. Merging a finished PR: `merge-gate`. Going unattended or to sleep: `overnight`. Issues, milestones, the roadmap: `roadmap-tracker`. Running Matt Pocock's skills: `matt-bridge`. Researching facts that change (prices, limits, versions, APIs): `verified-research`. Checking for new releases or models: `release-watch`. Reviewing skills or their cost: `skill-audit`. A heavy or long session: `context-hygiene`. Shell, paths or tools on Windows: `windows-ops`. Writing, refactoring or reviewing code: `clean-code`. Writing a commit message, naming a branch, titling a PR or a merge commit: `git-conventions`. Mapping screens or keeping design and code aligned: `screen-map`. Making a narrated explainer video: `explainer-video`. Making a short film, ad, demo or trailer from nothing in 3D: `video-3d`. Several agents running tests, e2e or containers on one machine: `shared-machine-checks`. Adding or changing test assertions: `assertions-go-red`. Setting up or auditing a repository for Claude Code or OpenCode: `project-setup`. A sales presentation for a client: `sales-deck`. Designing or reviewing an agent that runs unattended, wakes on events or timers and keeps memory: `always-on-agents`. Writing or improving a prompt for Claude: `crea-prompt`. Testing an AI feature, or changing its prompt, model or judge: `agent-evals`. Rewriting or porting code that must keep its behavior: `parity-rewrite`. Looking for bugs in a module with no symptom: `logic-bug-hunt`.
```

Optional: add this line, alone on a line, to the same `~/.claude/CLAUDE.md` if you want `project-setup` to clone, update and link these skills, fix stale copies and add the routing block without asking:

```markdown
claude-skills: auto-sync
```

Without it, `project-setup` only prints what it would do and asks once.

## In a new project

Skills hold no project facts. Paste this into the project's `AGENTS.md` (the one file both Claude Code, through an `@AGENTS.md` import in `CLAUDE.md`, and OpenCode read) and fill the four lines; the project's own rules always win over the skills:

```markdown
## Checks and queue
- Check command: <the one command that runs the full local check>
- Shared lock file: <path of the lock every heavy check runs under>
- Hot files: <agent rules files, shared config, lockfiles that many PRs touch>
- Label strings: <state labels (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix) and category labels (bug, enhancement), as this project spells them>
```

Without Matt Pocock's skills the other skills work alone; `matt-bridge` applies only while one of his skills runs.

## Your plan

Claude Code can tell Pro from Max, but not Max from Ultra (formerly Max 5x and Max 20x). Add one line to the same `~/.claude/CLAUDE.md` and keep it current:

```markdown
Claude plan: Ultra · reserve 10% · banked: weekly reset, expires YYYY-MM-DD
```

- **reserve:** the share of the weekly limit the skills leave for your own use.
- **banked:** the limit resets shown in Settings → Usage, each as `weekly reset, expires YYYY-MM-DD`, `5-hour reset, expires YYYY-MM-DD` (Pro and Max only), or `… reset, no expiry`, separated by `;`. Claude Code cannot read them and only you can redeem them, so delete an entry once you redeem it or it expires.
- **usage file** (optional, terminal only): `usage file: ~/.claude/usage.json`, if your statusline script saves its `rate_limits` there. Desktop sessions read usage directly.

Without the line, the skills ask once and use the Pro profile on Pro, the Max profile on Max or Ultra.

Optional safety net: in the `env` block of `~/.claude/settings.json`, add `"CLAUDE_CODE_SUBAGENT_MODEL": "sonnet"` next to the keys already there; do not replace the block. A general-purpose or workflow agent launched without a model then runs on Sonnet instead of the session's Opus, and an explicit `opus` still wins. It does not reach the built-in Explore and Plan agents, which stay on the session's model, or agents whose definition sets `model:` (including `inherit`), so the skills still name the model on every call. Do not add `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1`: it also overrides the explicit `opus` the verify stages need.

## Launching a cloud worker

From a repository root:

```bash
expect ~/.claude/skills/coordinator-method/launch.exp task.txt rules.txt worker.log sonnet high
```

The prompt is the task file, then the worker brief from `coordinator-method`, then the project's rules file (`-` for none). It prints the cloud session URL. It needs `expect` (macOS, Linux, or WSL on Windows; Git Bash does not ship it). On Windows without WSL, start the cloud session from Claude Desktop instead, or use `cloud-worker`'s `launch.ps1` in a terminal.

## Mods

Two Claude Code mods in [mods/](mods) enforce and route the skills. They need Claude Code 2.1.287 or later in the terminal and 2.1.286 or later in the Desktop app (check with `/status`), and were tested with 2.1.293. They run unsandboxed with your permissions, like every mod: read them first (`claude plugin validate mods/<name>` lists what each one hooks and calls). None calls a model.

| Mod | What it does |
| --- | --- |
| [model-guard](mods/model-guard) | Applies `model-mix` to delegated launches. Agent calls: Sonnet for a general-purpose or Plan agent (or one with no type) launched without a model, an Explore agent without a model on Haiku at medium effort where the `haiku` alias is Haiku 5.5 (Claude Code 2.1.293 or later on the Anthropic API, with `ANTHROPIC_DEFAULT_HAIKU_MODEL` unset or on a Haiku 5.5 id) and on Sonnet elsewhere, the alias itself turned into Sonnet where it is not Haiku 5.5, medium effort added to a Haiku agent that names none, a Haiku 4.5 id turned into Sonnet, Fable turned into Opus, and `isolation: 'remote'` counted as a cloud session. Every spawned agent (Agent calls, teammates, workflow agents, other plugins' spawns) is judged on the model it will run on: a fork, an agent with no model or `model: inherit`, and a custom type with no model run on the session model or may inherit it, so in a Fable session they are refused with the advice to use general-purpose with `model: 'opus'`, and the Haiku rules apply to an inherited model too. Custom agents are judged at spawn: the mod cannot read an agent definition's model, so a custom type with no model in the call is refused in a Fable session until the call names one. Workflow agents on Fable, on the alias where it is not Haiku 5.5 or on Haiku 4.5 are refused, and a run's width is capped by the profile that applied at its first agent; that record is kept in session state, so a reload of the mod keeps it, and a workflow resume while red or on Solo gets the plan's own width. From Bash, PowerShell and Monitor, `claude --cloud`, `-p`, `--bg` and a headless prompt get `--model sonnet` when they name none; Fable, the bare `haiku` alias and Haiku 4.5 are refused there (also as `--fallback-model`, in `launch.exp` and in cloud-worker's `launch.ps1`), so Haiku takes the full id `claude-haiku-5-5`; launches through `Start-Process` or cmd `start`, and `claude` launch flags it cannot read, are refused (run `claude` directly). Routines (`RemoteTrigger`) are cloud sessions: a model named in the body is checked the same way and Solo allows no new one. While the budget is red (or, with `redPolicy` warn, only flagged) or the 5-hour window is paused, new launches are refused (a verified Ultra account has no such window; one that still shows it is paused like Pro and Max). A workflow resume and a local session resume (`--resume`, `--continue` or `--from-pr` with `-p` or `--bg`) pass while red but wait while the 5-hour window is paused, since a resumed run can hit the limit and fail. Messages to workers sent directly with `claude` (`claude -p "<msg>" --cloud <session>` included), git, gh and merges are never blocked; a `claude` word with `-p`, `--cloud` or `--bg` after echo, git, gh, grep, ls, cat and similar programs, or in a comment, is read as text, and only a git command that runs claude itself (`git bisect run claude -p ...`, `git rebase -x claude`) is refused. With no usage reading yet, or a green one older than 10 minutes, the color is unknown and launches pass with one line, also in an unattended session, which a mod cannot tell apart from the Desktop app. A red or yellow reading older than 10 minutes keeps holding: `$.session.usage()` repeats the last figures, and an old reading never loosens the guard. Not covered, and left to the model like the other `model-mix` checks: run cost and the cost of work in flight, the Fable window, usage credits, Solo's one Agent call at most, a configured default subagent model, the effort that goes with Sonnet, and the Haiku stage and context rules (keeping Haiku off verify, judge and security work, sending work above about 100K tokens to Sonnet, the Opus review of the first Haiku ticket), since a mod cannot tell what an agent is for or how much it will read. It is stricter than `model-mix` on Fable: it turns a Fable Agent call into Opus, so the three Fable uses `model-mix` allows are blocked until the mod gets its own change. |
| [skill-router](mods/skill-router) | Smart activation of skills: when your message calls for a skill that is not loaded (for example "vado a dormire" for `overnight`, "controlla le pr" for `merge-gate`), it adds one line telling Claude to load it and shows a dim line in the transcript; before the first workflow, agent, cloud launch, merge or mod edit of a session it asks once for the skills that step needs. Messages sent directly to cloud workers and subagents' own calls are never held; a `claude` launch through `Start-Process` or cmd `start` is held once like a cloud launch. Its gates are nudges and fail open: a gate that fails lets the call through. |

`model-guard` computes the budget color with `budget.js`, which follows `model-mix/budget.md`, from the `Claude plan:` line of your CLAUDE.md. Without that line (or the mod's `planLine` option) it cannot tell Pro, Max and Ultra apart and assumes Max, so on Pro or Ultra add the line.

Install from this repository as a marketplace:

```bash
claude plugin marketplace add emanueledenaro/claude-skills
claude plugin install model-guard@emanueledenaro
claude plugin install skill-router@emanueledenaro
```

To try them first, run `claude --plugin-dir mods/model-guard --plugin-dir mods/skill-router` from a clone. Turn one off in `/plugin` (Desktop: + → Plugins → Manage plugins).

## Checks

Every pull request runs the `check` workflow: no em or en dashes in any file, no stock AI words in Markdown, every `SKILL.md` within 120 lines, and commit subjects and the PR title in the `git-conventions` format. [checks/README.md](checks/README.md) has the commands to run before pushing.

## License

MIT
