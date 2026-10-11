---
name: postgres
description: "Execute read-only SQL queries against configured PostgreSQL databases (e.g. Supabase). Use when: (1) querying Postgres, (2) exploring schemas/tables, (3) running SELECT queries for data analysis, (4) checking database contents. Blocks all write operations for safety."
license: Apache-2.0
metadata:
  author: sanjay3290
  version: "1.0"
  source: https://github.com/sanjay3290/ai-skills/tree/main/skills/postgres
---

# PostgreSQL Read-Only Query Skill

Execute safe, read-only queries against configured PostgreSQL databases (works with Supabase's Postgres connection string too).

## Requirements

- Python 3.8+
- `pip install -r requirements.txt` (psycopg2-binary)

## Setup

Create `connections.json` in this skill directory or `~/.config/claude/postgres-connections.json`. It contains credentials — never commit it, and restrict its permissions (`chmod 600` on Unix).

```json
{
  "databases": [
    {
      "name": "supabase",
      "description": "Coaching tracker app database - students, sessions, homework, goals",
      "host": "db.<project-ref>.supabase.co",
      "port": 5432,
      "database": "postgres",
      "user": "readonly_user",
      "password": "your-password",
      "sslmode": "require"
    }
  ]
}
```

## Usage

```bash
python3 scripts/query.py --list
python3 scripts/query.py --db supabase --tables
python3 scripts/query.py --db supabase --schema
python3 scripts/query.py --db supabase --query "SELECT * FROM students LIMIT 10"
```

## Safety Features

- Read-only session (`readonly=True` at the connection level — primary protection)
- Only SELECT / SHOW / EXPLAIN / WITH queries accepted; single statement only
- 30-second query timeout, max 10,000 rows, 100-char column cap
- Credential leaks scrubbed from error messages

## Database Selection

Match user intent to a configured database's `description`. If unclear, run `--list` and ask which database to use.

---
Source: adapted from https://github.com/sanjay3290/ai-skills/tree/main/skills/postgres
