import psycopg2, psycopg2.extras
from psycopg2.extras import RealDictCursor
from contextlib import contextmanager
from app.core.config import settings


@contextmanager
def get_conn():
    conn = psycopg2.connect(settings.DATABASE_URL)
    try:
        yield conn
    finally:
        conn.close()


@contextmanager
def get_cur():
    conn = psycopg2.connect(settings.DATABASE_URL, cursor_factory=RealDictCursor)
    try:
        cur = conn.cursor()
        yield conn, cur
    finally:
        cur.close()
        conn.close()
