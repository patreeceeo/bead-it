import sqlite3
from contextlib import contextmanager
import os
import secrets
from typing import TypedDict, Unpack
import json

DB_PATH = os.environ.get("DATABASE_PATH", "app.db")


class NotFoundError(Exception):
    """Something the caller asked for doesn't exist. The message is shown to API clients."""


@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH)
    try:
        with conn:
            conn.row_factory = sqlite3.Row
            conn.execute("pragma foreign_keys = on")
            yield conn
    finally:
        conn.close()


with get_db() as db:
    db.executescript("""
    create table if not exists design (
        id          text primary key,
        name        text not null default 'Untitled',
        created_at  integer not null default (unixepoch())
    ) strict;

    create table if not exists design_state (
        id          integer primary key autoincrement,
        design_id   text not null references design(id) on delete cascade,
        width       integer not null check (width between 1 and 500),
        height      integer not null check (height between 1 and 500),
        beads       text    not null check (json_valid(beads) and json_array_length(beads) = width * height),
        color_names text    not null check (json_valid(color_names)),
        created_at  integer not null default (unixepoch())
    ) strict;

    create index if not exists design_state_by_design on design_state (design_id, id);
    """)


def insert_design(name: str | None) -> str:
    id = secrets.token_urlsafe(16)
    with get_db() as db:
        db.execute(
            """
            insert into design (id, name) values (?, ?);
        """,
            (id, name),
        )
    return id


def require_design(db: sqlite3.Connection, design_id: str) -> None:
    cursor = db.execute("select 1 from design where id = ?", (design_id,))
    if cursor.fetchone() is None:
        raise NotFoundError("Design not found")


def get_design_name(design_id: str) -> str:
    with get_db() as db:
        cursor = db.execute("select name from design where id = ?", (design_id,))
        row = cursor.fetchone()
        if row is None:
            raise NotFoundError("Design not found")
        return row["name"]


def update_design_name(design_id: str, name: str) -> None:
    with get_db() as db:
        cursor = db.execute(
            "update design set name = ? where id = ?", (name, design_id)
        )
        if cursor.rowcount == 0:
            raise NotFoundError("Design not found")


def delete_design(design_id: str) -> None:
    """Also deletes the design's states, through the foreign key."""
    with get_db() as db:
        cursor = db.execute("delete from design where id = ?", (design_id,))
        if cursor.rowcount == 0:
            raise NotFoundError("Design not found")


class DesignState(TypedDict):
    width: int
    height: int
    beads: list[int]
    color_names: list[str]


class SavedDesignState(DesignState):
    id: int


def insert_design_state(design_id: str, **state: Unpack[DesignState]) -> int:
    with get_db() as db:
        require_design(db, design_id)
        cursor = db.execute(
            """
            insert into design_state (design_id, width, height, beads, color_names)
            values (:design_id, :width, :height, :beads, :color_names)
            returning id
            """,
            {
                **state,
                "design_id": design_id,
                "beads": json.dumps(state["beads"]),
                "color_names": json.dumps(state["color_names"]),
            },
        )
        return cursor.fetchone()["id"]


def delete_design_state(design_id: str, state_id: int) -> None:
    with get_db() as db:
        cursor = db.execute(
            "delete from design_state where design_id = ? and id = ?",
            (design_id, state_id),
        )
        if cursor.rowcount == 0:
            raise NotFoundError("State not found")


def get_design_history(design_id: str) -> list[SavedDesignState]:
    with get_db() as db:
        require_design(db, design_id)
        cursor = db.execute(
            """
            select id, width, height, beads, color_names
            from design_state where design_id = ? order by id
            """,
            (design_id,),
        )

        return [
            {
                "id": row["id"],
                "width": row["width"],
                "height": row["height"],
                "beads": json.loads(row["beads"]),
                "color_names": json.loads(row["color_names"]),
            }
            for row in cursor
        ]
