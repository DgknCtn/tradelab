---
name: finishing-a-development-branch
description: Use when a feature/bugfix branch is implemented and ready to be merged, PR'd, or wrapped up
---

# Finishing a Development Branch

## Overview

**Core principle:** Verify tests → Detect environment → Present options → Execute choice → Clean up.

**Announce at start:** "I'm using the finishing-a-development-branch skill to complete this work."

## Step 1: Verify Tests

Run the project's full test suite (`npm test` / `npx vitest run` / `npx playwright test`).

**If tests fail**, report the failures and stop — the menu comes after a green suite.

**If tests pass:** continue to Step 2.

## Step 2: Detect Environment

```bash
GIT_DIR=$(cd "$(git rev-parse --git-dir)" 2>/dev/null && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" 2>/dev/null && pwd -P)
WORKTREE_PATH=$(git rev-parse --show-toplevel)
```

| State | Menu | Cleanup |
|-------|------|---------|
| `GIT_DIR == GIT_COMMON` (normal repo) | Standard 3 options | No worktree to clean up |
| `GIT_DIR != GIT_COMMON`, named branch | Standard 3 options | Provenance-based (see Step 6) |
| `GIT_DIR != GIT_COMMON`, detached HEAD | Reduced 2 options (no merge) | Externally managed — leave in place |

## Step 3: Determine Base Branch

The base branch is whatever this work forked from — usually `master`/`main`, the plan, or the branch's upstream. If not already known, ask and confirm before merging.

## Step 4: Present Options

**Normal repo and named-branch worktree — present exactly these 3 options:**

```
Implementation complete. What would you like to do?

1. Merge back to <base-branch> locally
2. Push and create a Pull Request
3. Keep the branch as-is (I'll handle it later)

Which option?
```

**Detached HEAD — present exactly these 2 options:**

```
Implementation complete. You're on a detached HEAD (externally managed workspace).

1. Push as new branch and create a Pull Request
2. Keep as-is (I'll handle it later)

Which option?
```

Wait for the answer; the integration decision is the human's. Discarding the work happens only in response to an explicit request.

## Step 5: Execute Choice

### Option 1: Merge Locally

```bash
MAIN_ROOT=$(git -C "$(git rev-parse --git-common-dir)/.." rev-parse --show-toplevel)
cd "$MAIN_ROOT"
git checkout <base-branch>
git pull
git merge <feature-branch>
<test command>
```

If tests fail on the merged result: stop, leave the worktree and branch in place, and investigate.

Once green: clean up the worktree (Step 6), then delete the branch:

```bash
git branch -d <feature-branch>
```

### Option 2: Push and Create PR

```bash
git push -u origin <feature-branch>
```

Create the PR with `gh pr create` following repo conventions, and report the URL. Keep the worktree.

### Option 3: Keep As-Is

Report: "Keeping branch <name>."

### If asked to discard the work

Confirm first with an explicit list of what will be deleted. Only the typed word `discard` authorizes deletion. Then:

```bash
git branch -D <feature-branch>
```

## Step 6: Cleanup Workspace

Runs for Option 1 and confirmed discards only. Options 2 and 3 always preserve the worktree.

- If `GIT_DIR == GIT_COMMON`: normal repo, nothing to clean up.
- If under `.worktrees/` or `worktrees/`: safe to `git worktree remove` (never `--force` without asking).
- Otherwise: leave it — the host environment owns it.

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "Tests passed earlier this session" | Run the suite on the tree you are about to integrate. |
| "They obviously want it merged" | Integration is the human's decision. Present the menu and wait. |
| "'Yeah, get rid of it' counts as confirmation" | Only the typed word `discard` authorizes deletion. |
| "The base branch is obviously main" | Confirm the fork point or ask. |
| "The push was rejected — force-push will fix it" | Investigate; force-push only on explicit request. |

---
Source: adapted from https://github.com/obra/superpowers/tree/main/skills/finishing-a-development-branch
