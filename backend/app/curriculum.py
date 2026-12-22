"""2022 개정 교육과정. 출처 및 가공 내역은 STANDARDS.md 참조."""
import json
from pathlib import Path

STANDARDS = {row["key"]: row for row in json.loads(
    Path(__file__).with_name("standards.json").read_text(encoding="utf-8")
)}
