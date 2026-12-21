"""예시 데이터를 Firestore 에 올립니다.

사용법 (backend 폴더에서):
    python -m scripts.seed_firestore           # 없는 문서만 추가
    python -m scripts.seed_firestore --force   # 같은 id 문서를 덮어쓰기
"""

import sys

from app import seed_data
from app.firebase import get_db


def main(force: bool) -> None:
    db = get_db()
    if db is None:
        sys.exit("Firebase 키가 없습니다. backend/.env 의 FIREBASE_CREDENTIALS_PATH 를 확인하세요.")

    for collection, items in (("tools", seed_data.TOOLS), ("faqs", seed_data.FAQS)):
        added = 0
        for item in items:
            data = {k: v for k, v in item.items() if k != "id"}
            ref = db.collection(collection).document(item["id"])
            if force or not ref.get().exists:
                ref.set(data)
                added += 1
        print(f"{collection}: {added}/{len(items)}개 저장")

    added = 0
    for tool_id, html in seed_data.SAMPLE_HTML.items():
        ref = db.collection("tool_html").document(tool_id)
        if force or not ref.get().exists:
            ref.set({"html": html})
            added += 1
    print(f"tool_html: {added}/{len(seed_data.SAMPLE_HTML)}개 저장")


if __name__ == "__main__":
    main(force="--force" in sys.argv)
