---
name: assertions-go-red
description: "Proving that critical test assertions can fail (security, money, data loss, bug-fix regressions): break the code on purpose, run the test, see it red, restore, and name each mutation in the PR body. Use when writing, changing or reviewing tests on critical code, when a green test might be checking nothing, or when a test starts processes, in any project."
---

A test that cannot fail proves nothing. Before a PR is done, every critical assertion it adds or changes has been seen red. Critical means it guards security, permissions, money or data loss, it is the regression test of a bug fix, or there is a concrete reason to doubt that it checks anything. A red run already seen while writing the test first counts. Other assertions need no mutation, because proving each one costs more than it catches. `tdd` writes the test first; `clean-code` holds the code rules; this skill checks that the finished assertions bite. The project's standards win over it.

## 1. Mutate and record

For each new or changed critical assertion:

1. Break the code under test on purpose: flip a condition, drop a line, return a wrong value. This is a mutation.
2. Run the test. It must go red on the assertion you are checking.
3. Copy the red line for the PR body. No separate evidence file is needed.
4. Restore the code and run the test again. It must be green, and `git diff` must show no trace of the mutation.

The PR body lists each mutation and the red line it produced, one row per critical assertion: mutation, test, red line. For a red run seen while writing the test first, put "test first" in the mutation column.

A red line goes into the PR body and the run into logs, so its output holds no secrets: a failure message never prints the environment or a variable's value (no env dumps, `repr=False` on env fields, no `--showlocals`). Why: on 2026-11-13 a worker's first red run printed the whole environment, a personal access token included, into a log and its own output. If it happens: delete the log, check git history, the PR body and any saved log for the value without printing it (`grep -rcF -- "$VAR"` with the variable's name, never the literal value on a command line), and tell the person to rotate the token.

## 2. A mutation can mask another

- When an earlier line goes red first, the test stops there and the later assertion is still unproven.
- Record a mutation that reaches the later assertion: keep the earlier lines passing, break only what the later one checks.
- If no mutation can reach it, the assertion adds nothing: drop it.

## 3. Setup guards are exempt

A guard that fails only when the test itself is broken (the fixture loaded, the server answered) needs no mutation. Write this exemption in the project's standards, so reviewers do not ask for it.

## 4. Tests that start processes

- A test that starts a process, a server or a container stops it: record the process group when it starts, and kill that group in `afterEach` or `finally`, even when the test fails.
- Stop by the recorded PID or group only (`shared-machine-checks` §5).
- The mutation run shows nothing is left running: after the red run, list the processes and containers the test started. The list must be empty.

## 5. Review

A reviewer treats a critical assertion with no red line in the PR body as unproven, and a mutation row as a claim that can be tested (`merge-gate`). Removed or weakened assertions follow the same rule as any weakened test.

## Done when

- Every new or changed critical assertion has a red run in the PR body, or is a named setup guard.
- The PR body maps each mutation to its red line.
- Masked critical assertions got their own mutation or were dropped.
- The code was restored after each mutation, and no test left a process or container running.
