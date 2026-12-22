"""Local prototype for immutable plan snapshots. Callers authenticate separately."""
import json
import sqlite3
from contextlib import closing
from pathlib import Path

def connection(path: Path):
    db = sqlite3.connect(path)
    db.execute("PRAGMA foreign_keys=ON")
    return db

def initialize(path: Path):
    with closing(connection(path)) as db, db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS snapshots(
            org TEXT NOT NULL,
            plan TEXT NOT NULL,
            revision INTEGER NOT NULL CHECK(revision > 0),
            payload TEXT NOT NULL,
            PRIMARY KEY(org,plan,revision));
        CREATE TRIGGER IF NOT EXISTS prevent_update BEFORE UPDATE ON snapshots
        BEGIN SELECT RAISE(ABORT,'immutable revision'); END;
        """)

def append(path: Path, org: str, plan: str, expected_revision: int, payload: dict):
    encoded = json.dumps(payload, allow_nan=False)
    with closing(connection(path)) as db, db:
        db.execute("BEGIN IMMEDIATE")
        latest = db.execute("SELECT COALESCE(MAX(revision),0) FROM snapshots WHERE org=? AND plan=?",(org,plan)).fetchone()[0]
        if latest != expected_revision:
            raise ValueError("Stale revision")
        db.execute("INSERT INTO snapshots VALUES(?,?,?,?)",(org,plan,latest+1,encoded))
        return latest+1

def read(path: Path, org: str, plan: str, revision: int):
    with closing(connection(path)) as db:
        row = db.execute("SELECT payload FROM snapshots WHERE org=? AND plan=? AND revision=?",(org,plan,revision)).fetchone()
        if row is None:
            raise KeyError("Unknown revision")
        return json.loads(row[0])
