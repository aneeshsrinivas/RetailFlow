"""Load only the dedicated local demonstration database."""

from pathlib import Path

SQL = (
    Path(__file__).resolve().parents[1]
    / "backend/src/test/resources/synthetic-history.sql"
)


def populate(port=5432):
    import os
    import psycopg

    with psycopg.connect(
        host="127.0.0.1",
        port=port,
        dbname="retailflow_history",
        user="retailflow",
        password=os.environ.get("POSTGRES_PASSWORD", ""),
        connect_timeout=5,
    ) as conn:
        conn.execute("SELECT pg_advisory_xact_lock(5432365)")
        if (
            conn.execute("SELECT current_database()").fetchone()[0]
            != "retailflow_history"
        ):
            raise RuntimeError("Only the history demo database can be seeded.")
        exists = conn.execute("SELECT id FROM stores WHERE code='SIM-365'").fetchone()
        if not exists:
            conn.execute("SET LOCAL retailflow.synthetic='disposable'")
            conn.execute(SQL.read_text(encoding="utf-8"))
            conn.execute(
                """UPDATE organizations SET settings=coalesce(settings,'{}'::jsonb)
                            || '{"currency":"INR"}'::jsonb WHERE slug='retailflow'"""
            )
        row = conn.execute(
            """SELECT b.id, count(distinct p.id), count(distinct s.id)
            FROM stores b JOIN products p ON p.store_id=b.id JOIN sale_items i ON i.product_id=p.id
            JOIN sales s ON s.id=i.sale_id AND s.store_id=b.id WHERE b.code='SIM-365' GROUP BY b.id"""
        ).fetchone()
        if not row or row[1] < 30 or row[2] < 10950:
            raise RuntimeError("Unexpected demo data. No changes committed.")
        print(
            f"SIM-365 verified: {row[1]} products and {row[2]} historical sales.",
            flush=True,
        )
        return str(row[0])
