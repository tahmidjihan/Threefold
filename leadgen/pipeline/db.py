from contextlib import contextmanager
import os
import psycopg2
import psycopg2.extras

from pipeline.config import DATABASE_URL

@contextmanager
def get_conn(url: str | None = None):
    conn = psycopg2.connect(url or DATABASE_URL)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

@contextmanager
def get_cursor(url: str | None = None):
    with get_conn(url) as conn:
        with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
            yield cur

def ensure_schema():
    """Run sql/schema.sql if leads table missing."""
    path = os.path.join(os.path.dirname(__file__), "..", "sql", "schema.sql")
    if not os.path.exists(path):
        return
    with open(path, "r") as f:
        sql = f.read()
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(sql)
