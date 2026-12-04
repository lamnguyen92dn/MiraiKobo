"""CLI vận hành demo: python -m app.cli [seed|embed|status]"""
from __future__ import annotations

import json
import sys

from . import llm


def main(argv: list[str]) -> None:
    cmd = argv[0] if argv else "status"
    if cmd == "seed":
        from .seed import seed
        print(json.dumps(seed(), ensure_ascii=False))
    elif cmd == "embed":
        from .services.policy import embed_all
        print(json.dumps(embed_all(), ensure_ascii=False))
    elif cmd == "status":
        print(json.dumps(llm.status(), ensure_ascii=False))
    else:
        raise SystemExit(f"Lệnh không hỗ trợ: {cmd}")


if __name__ == "__main__":
    from .db import close_pool
    try:
        main(sys.argv[1:])
    finally:
        close_pool()
