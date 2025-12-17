from typing import Optional
from pydantic import BaseModel

from fastapi import APIRouter, Query, HTTPException
from app.db import get_cur


class AllowRetakePayload(BaseModel):
    result_id: int


router = APIRouter(tags=["teacher"])


@router.get("/teacher/results")
def list_results(
        topic: Optional[str] = Query(None, description="Код темы: search / insert / delete"),
        group: Optional[str] = Query(None, description="Код группы, например ИУ6-32Б"),
        student: Optional[str] = Query(None, description="Имя студента")
):
    with get_cur() as (conn, cur):

        sql = """
        SELECT
            tr.id,
            tr.user_id,
            u.first_name,
            u.second_name,
            u.surname,
            u.group_code,
            tr.topic,
            tr.score,
            tr.max_score,
            tr.passed,
            tr.created_at
        FROM test_results tr
        JOIN users u ON u.id = tr.user_id
        WHERE 1=1
        """
        params = []

        if topic:
            sql += " AND tr.topic = %s"
            params.append(topic)

        if group:
            sql += " AND u.group_code ILIKE %s"
            params.append(f"%{group}%")

        if student:
            sql += """
              AND (
                u.first_name ILIKE %s
                OR u.second_name ILIKE %s
                OR u.surname ILIKE %s
              )
            """
            params.extend([f"%{student}%"] * 3)

        sql += " ORDER BY tr.created_at DESC"

        cur.execute(sql, tuple(params))
        return cur.fetchall()


@router.get("/student/results")
def list_student_results(user_id: int = Query(..., description="ID студента")):
    with get_cur() as (conn, cur):
        sql = """
        SELECT
            tr.id,
            tr.user_id,
            tr.topic,
            tr.score,
            tr.max_score,
            tr.passed,
            tr.created_at
        FROM test_results tr
        WHERE tr.user_id = %s
        ORDER BY tr.created_at DESC
        """
        cur.execute(sql, (user_id,))
        return cur.fetchall()

    @router.post("/teacher/allow_retake")
    def allow_retake(payload: AllowRetakePayload):
        result_id = payload.result_id

        with get_cur() as (conn, cur):
            cur.execute(
                """
                SELECT id, passed
                FROM test_results
                WHERE id = %s
                """,
                (result_id,),
            )
            row = cur.fetchone()

            if not row:
                raise HTTPException(404, "Запись о попытке не найдена")

            if row["passed"]:
                raise HTTPException(400, "Тест уже пройден, повтор не разрешается")

            cur.execute("DELETE FROM test_results WHERE id = %s", (result_id,))
            conn.commit()

        return {"ok": True}
