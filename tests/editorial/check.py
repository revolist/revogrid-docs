"""Offline editorial checks. Run with Python 3.10+ and SQLite 3.35+."""
import csv
import hashlib
import io
import json
import re
import sqlite3
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WEIGHTS = (25, 20, 15, 15, 10, 5, 5, 5)
NAMES = ("content-research", "technical-writing", "human-editor", "seo",
         "ai-search", "comparison-writing", "article-review")


def decision(scores, blockers, pending):
    if len(scores) != len(WEIGHTS) or any(
        type(n) is not int or not 0 <= n <= limit
        for n, limit in zip(scores, WEIGHTS)
    ):
        raise ValueError(f"Invalid component scores {scores}")
    if blockers or sum(scores) < 90:
        return "revise"
    return "pending" if pending else "ready"


def verify_sql(article):
    # Execute only a single UPDATE against disposable fixture rows.
    match = re.search(r"```sql\s+(UPDATE order_lines\b.*?)```", article, re.S | re.I)
    if not match:
        raise ValueError("Missing versioned SQL example")
    db = sqlite3.connect(":memory:")
    try:
        db.execute("""CREATE TABLE order_lines(workspace, id, sku, quantity,
                       unitPriceCents, status, version)""")
        db.execute("INSERT INTO order_lines VALUES ('a',3,'X',6,100,'new',4)")
        params = dict(trustedWorkspaceId="a", id=3, sku="X", quantity=9,
                      unitPriceCents=100, status="confirmed", expectedVersion=4)

        def write(**changes):
            return db.execute(match[1], params | changes).fetchall()

        assert not write(trustedWorkspaceId="b")
        assert not write(id=10)
        assert write()
        assert not write(quantity=8)
        assert db.execute("SELECT quantity,version FROM order_lines").fetchone() == (9, 5)
        assert write(quantity=8, expectedVersion=5)
        assert db.execute("SELECT quantity,status,version FROM order_lines").fetchone() == (
            8, "confirmed", 6)
    finally:
        db.close()


def verify_csv(article):
    """Independent reference serialization, without loading a grid or a worker."""
    out = io.StringIO()
    headers = "ID Customer Amount Status Currency Region Note Reference".split()
    csv.writer(out, quoting=csv.QUOTE_ALL).writerow(headers)
    writer = csv.writer(out)
    customers = ["Alpine, Inc.", 'North "Star"', "Élan"]
    for i in range(100_000):
        writer.writerow([
            i + 1, customers[i % 3], str(i / 100).removesuffix(".0"),
            "Paid" if i % 2 else "Pending", "USD", "West",
            None if i % 19 else "First line\nSecond line", f"REF-{i}",
        ])
    # The published bytes use a BOM, quoted headers and no terminal CRLF.
    data = out.getvalue().removesuffix("\r\n").encode("utf-8-sig")
    assert len(data) == 5_397_865 and f"{len(data):,}" in article
    assert hashlib.sha256(data).hexdigest() in article


def main():
    if not __debug__:
        raise RuntimeError("Run without -O so assertions are enabled")
    for suffix in NAMES:
        name = "revogrid-" + suffix
        text = (ROOT / ".agents" / "skills" / name / "SKILL.md").read_text()
        assert text.startswith(f"---\nname: {name}\ndescription: ")
        assert json.loads(text.splitlines()[2].removeprefix("description: "))
        assert text.splitlines()[3] == "---" and len(text.splitlines()) > 7
    config = (ROOT / ".vitepress/config.mts").read_text().split("srcExclude:", 1)[1]
    assert config.count("'.agents/**'") == config.count("'tests/**'") == 2

    assert decision(WEIGHTS, ["broken example"], []) == "revise"
    assert decision(WEIGHTS, [], ["browser"]) == "pending"
    assert decision([15, *WEIGHTS[1:]], [], []) == "ready"
    assert decision([14, *WEIGHTS[1:]], [], []) == "revise"
    scores = json.loads((HERE / "scores.json").read_text())
    for arm, rows in scores.items():
        assert len(rows) == 3
        for i, row in enumerate(rows, 1):
            assert decision(row, [], ["live verification"]) != "ready"
            if arm == "original":
                continue
            draft = (HERE / "drafts" / arm / f"{i}.txt").read_text()
            assert len(re.findall(r"^# .+", draft, re.M)) == 1
            assert re.search(r"^description: .+", draft, re.M)
            assert draft.count("```") % 2 == 0
            if arm == "revised" and i == 2:
                verify_csv(draft)
            if i == 3:
                verify_sql(draft)
        totals = list(map(sum, rows))
        print(arm, totals, f"mean {sum(totals) / len(totals):.1f}")


if __name__ == "__main__":
    main()
