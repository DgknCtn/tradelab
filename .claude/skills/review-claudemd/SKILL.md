---
name: review-claudemd
description: Review recent conversation history to find improvements for CLAUDE.md/AGENTS.md files (global and project-local)
---

# Review CLAUDE.md from conversation history

Analyze recent conversations to improve both the global (`~/.claude/CLAUDE.md`) and local (project `CLAUDE.md`/`AGENTS.md`) files.

## Step 1: Find conversation history

Project conversation history lives under `~/.claude/projects/`, named after the project path with slashes replaced by dashes.

```bash
PROJECT_PATH=$(pwd | sed 's|/|-|g' | sed 's|^-||')
CONVO_DIR=~/.claude/projects/-${PROJECT_PATH}
ls -lt "$CONVO_DIR"/*.jsonl | head -20
```

## Step 2: Extract recent conversations

Extract the 15-20 most recent conversations (excluding the current one) to a scratch directory, pulling user/assistant text out of the JSONL.

## Step 3: Spin up subagents

Launch parallel agents to analyze conversations against both CLAUDE.md/AGENTS.md files. Each agent should read:
- Global CLAUDE.md
- Local CLAUDE.md/AGENTS.md
- A batch of conversation files

Ask each agent to find:
1. Instructions that exist but were violated (need reinforcement or rewording)
2. Patterns that should be added to the LOCAL file (project-specific)
3. Patterns that should be added to the GLOBAL file (applies everywhere)
4. Anything in either file that seems outdated or unnecessary

Batch by size: large (>100KB) 1-2 per agent, medium (10-100KB) 3-5 per agent, small (<10KB) 5-10 per agent.

## Step 4: Aggregate findings

Combine results into a summary with:

1. **Instructions violated** — existing rules that weren't followed
2. **Suggested additions - LOCAL** — project-specific patterns
3. **Suggested additions - GLOBAL** — patterns that apply everywhere
4. **Potentially outdated** — items that may no longer be relevant

Present as bullet points, then ask the user if they want the edits drafted — never edit CLAUDE.md/AGENTS.md without confirmation.

---
Source: adapted from https://github.com/ykdojo/claude-code-tips/tree/main/skills/review-claudemd
