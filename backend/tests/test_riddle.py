import pytest

from app.services import riddle, textbook
from app.services.arena import Match

BOOK = """주제: 물질의 상태 변화
후보: 융해, 응고, 기화, 액화, 승화(고체→기체), 승화(기체→고체)
정답: 액화
질문: 처음 상태가 고체인가요? / 융해, 승화(고체→기체)
질문: 처음 상태가 기체인가요? / 액화, 승화(기체→고체)
질문: 나중 상태가 액체인가요? / 융해, 액화
질문: 액체를 거치지 않고 바로 변하나요? / 승화(고체→기체), 승화(기체→고체)
해설: 처음이 기체이고 나중이 액체인 변화는 액화뿐입니다.
질문 수: 2"""


def test_built_in_rounds_can_be_solved_within_three_questions():
    for row in riddle.ROUNDS:
        assert all(set(yes) <= set(row["options"]) for _, yes in row["questions"])
        assert riddle.fewest(row) is not None and riddle.fewest(row) <= riddle.LIMIT


def test_textbook_rounds_keep_their_own_question_limit():
    book = textbook.parse("riddle", BOOK)
    assert book[0]["limit"] == 2
    row = textbook.standalone("riddle", book)[0]
    assert row["evidence"] == ["아니요", "예", "예", "아니요"] and row["answer"] == [3]


@pytest.mark.parametrize("change, message", [
    (("정답: 액화", "정답: 물"), "후보에 없습니다"),
    (("질문 수: 2", "질문 수: 1"), "질문을 2개 해야"),
    (("/ 융해, 액화", "/ 융해, 얼음"), "후보에 없는 ‘얼음’"),
])
def test_textbook_rounds_that_cannot_be_solved_are_refused(change, message):
    with pytest.raises(ValueError, match=message):
        textbook.parse("riddle", BOOK.replace(*change))


def test_live_match_scores_fewer_questions_higher():
    room = Match("riddle", "solo", 60, textbook.parse("riddle", BOOK))
    first, second = room.join("가"), room.join("나")
    room.control("start", 0, "lobby")
    room.submit(first, 1, [3])
    room.control("ask-1", 1, "play")
    room.control("ask-2", 1, "play")
    with pytest.raises(Exception):
        room.control("ask-0", 1, "play")  # 질문 수 2를 넘김
    room.submit(second, 1, [3])
    room.control("reveal", 1, "play")
    assert [r["gain"] for r in room.results.values()] == [10, 6]
    assert room.problem["evidence"][1] == "예"
