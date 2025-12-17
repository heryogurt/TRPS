from fastapi import APIRouter, HTTPException, Query
from app.db import get_cur
import random
from pydantic import BaseModel
from typing import Dict, List

router = APIRouter(tags=["tests"])


class SubmitPayload(BaseModel):
    user_id: int
    answers: Dict[int, List[int]]
    question_ids: List[int]


@router.get("/tests/{topic_code}")
def get_random_test(
    topic_code: str,
    user_id: int = Query(..., description="ID студента"),
):
    topic_code = topic_code.lower()
    allowed = {"search", "insert", "delete"}

    if topic_code not in allowed:
        raise HTTPException(400, "Неизвестная тема (ожидается: search / insert / delete)")

    with get_cur() as (conn, cur):
        cur.execute(
            """
            SELECT id, score, max_score, passed, created_at
            FROM test_results
            WHERE user_id = %s AND topic = %s
            ORDER BY created_at DESC
            LIMIT 1
            """,
            (user_id, topic_code),
        )
        attempt = cur.fetchone()

        if attempt:
            if attempt["passed"]:
                raise HTTPException(
                    403,
                    "Вы уже прошли тест по этой теме. Повторное прохождение не допускается."
                )
            else:
                raise HTTPException(
                    403,
                    "Вы уже проходили этот тест и не набрали проходной балл. "
                    "Попросите преподавателя разрешить повторную попытку."
                )

        cur.execute(
            """
            SELECT t.id AS test_id
            FROM tests t
            JOIN topics tp ON tp.id = t.topic_id
            WHERE tp.type = %s
            """,
            (topic_code,),
        )
        row = cur.fetchone()

        if not row:
            raise HTTPException(404, "Тест для этой темы не найден")

        test_id = row["test_id"]

        cur.execute(
            """
            SELECT
                q.id           AS q_id,
                q.text         AS q_text,
                q.qtype        AS q_type,
                q.difficulty   AS q_difficulty,
                a.id           AS a_id,
                a.text         AS a_text,
                a.is_correct   AS a_is_correct
            FROM questions q
            LEFT JOIN answers a ON a.question_id = q.id
            WHERE q.test_id = %s
            ORDER BY q.id, a.id
            """,
            (test_id,),
        )

        rows = cur.fetchall()

    if not rows:
        raise HTTPException(404, "Вопросы для этого теста не найдены")

    questions_map: Dict[int, Dict] = {}
    for r in rows:
        q_id = r["q_id"]
        if q_id not in questions_map:
            questions_map[q_id] = {
                "id": q_id,
                "text": r["q_text"],
                "type": r["q_type"],
                "difficulty": r["q_difficulty"],
                "answers": [],
            }

        if r["a_id"] is not None:
            questions_map[q_id]["answers"].append(
                {
                    "id": r["a_id"],
                    "text": r["a_text"],
                }
            )

    all_questions = list(questions_map.values())
    easy_questions = [q for q in all_questions if q["difficulty"] == "easy"]
    medium_questions = [q for q in all_questions if q["difficulty"] == "medium"]
    hard_questions = [q for q in all_questions if q["difficulty"] == "hard"]

    def take_random(src: List[Dict], n: int) -> List[Dict]:
        if len(src) <= n:
            return src[:]
        return random.sample(src, n)

    selected: List[Dict] = []
    selected += take_random(easy_questions, 4)
    selected += take_random(medium_questions, 4)
    selected += take_random(hard_questions, 2)

    random.shuffle(selected)

    selected_ids = [q["id"] for q in selected]

    return {
        "topic": topic_code,
        "test_id": test_id,
        "total_questions_available": len(all_questions),
        "count": len(selected),
        "question_ids": selected_ids,
        "questions": selected,
    }


@router.post("/tests/{topic_code}/submit")
def submit_test(topic_code: str, payload: SubmitPayload):
    topic_code = topic_code.lower()
    allowed = {"search", "insert", "delete"}

    if topic_code not in allowed:
        raise HTTPException(400, "Неизвестная тема (ожидается: search / insert / delete)")

    with get_cur() as (conn, cur):
        cur.execute(
            """
            SELECT t.id AS test_id, t.pass_score AS pass_score
            FROM tests t
            JOIN topics tp ON tp.id = t.topic_id
            WHERE tp.type = %s
            """,
            (topic_code,),
        )
        row = cur.fetchone()
        if not row:
            raise HTTPException(404, "Тест для этой темы не найден")

        test_id = row["test_id"]
        pass_score = row["pass_score"]

        score = 0
        question_ids = payload.question_ids or []
        for qid in question_ids:
            cur.execute(
                """
                SELECT id
                FROM answers
                WHERE question_id = %s AND is_correct = true
                ORDER BY id
                """,
                (qid,),
            )
            correct_ids = [r["id"] for r in cur.fetchall()]

            user_ids = payload.answers.get(qid, [])

            if correct_ids and sorted(user_ids) == sorted(correct_ids):
                score += 1

        max_score = len(question_ids)
        passed = score >= pass_score

        cur.execute(
            """
            INSERT INTO test_results (user_id, topic, score, max_score, passed)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING id, created_at
            """,
            (payload.user_id, topic_code, score, max_score, passed),
        )
        saved = cur.fetchone()
        conn.commit()

    return {
        "topic": topic_code,
        "test_id": test_id,
        "score": score,
        "max_score": max_score,
        "pass_score": pass_score,
        "passed": passed,
        "result_id": saved["id"] if saved else None,
        "created_at": saved["created_at"].isoformat() if saved and saved["created_at"] else None,
    }