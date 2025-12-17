from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Annotated
from pydantic import StringConstraints
from app.db import get_cur
from app.security import hash_pw, verify_pw

from app.core.config import settings

router = APIRouter()

PasswordStr = Annotated[
    str,
    StringConstraints(
        min_length=6,
        max_length=72,
        pattern=r'^[A-Za-z0-9!@#$%^&*()_+\-=\[\]{};:"\\|,.<>\/?~`]+$'
    )
]


class RegisterStudent(BaseModel):
    first_name: str
    second_name: str
    group_code: str
    email: str
    password: PasswordStr


class RegisterTeacher(BaseModel):
    first_name: str
    second_name: str
    surname: str
    invite_code: str
    email: str
    password: PasswordStr


class Login(BaseModel):
    email: str
    password: PasswordStr


# ----------------------------- HELPERS ------------------------------------

def find_user(cur, email: str):
    cur.execute("""
        SELECT id, role, email, password_hash, first_name, second_name, surname, group_code
        FROM users WHERE email = %s
    """, (email,))
    return cur.fetchone()


def to_dict(row):
    return {
        "id": row["id"],
        "role": row["role"],
        "email": row["email"],
        "first_name": row["first_name"],
        "second_name": row["second_name"],
        "surname": row["surname"],
        "group_code": row["group_code"],
    }


# ------------------------------- ROUTES ------------------------------------

@router.post("/auth/register/student")
def register_student(data: RegisterStudent):
    with get_cur() as (conn, cur):
        if find_user(cur, data.email):
            raise HTTPException(400, "Email уже используется")

        hashed = hash_pw(data.password)

        cur.execute("""
            INSERT INTO users (role, email, password_hash, first_name, second_name, surname, group_code)
            VALUES ('student', %s, %s, %s, %s, NULL, %s)
            RETURNING id, role, email, password_hash, first_name, second_name, surname, group_code
        """, (data.email, hashed, data.first_name, data.second_name, data.group_code))

        row = cur.fetchone()
        conn.commit()

    return to_dict(row)


@router.post("/auth/register/teacher")
def register_teacher(data: RegisterTeacher):
    with get_cur() as (conn, cur):
        if find_user(cur, data.email):
            raise HTTPException(400, "Email уже используется")

        hashed = hash_pw(data.password)

        if data.invite_code != settings.TEACHER_INVITE_CODE:
            raise HTTPException(403, "Неверный код приглашения")

        cur.execute("""
            INSERT INTO users (role, email, password_hash, first_name, second_name, surname, group_code)
            VALUES ('teacher', %s, %s, %s, %s, %s, NULL)
            RETURNING id, role, email, password_hash, first_name, second_name, surname, group_code
        """, (data.email, hashed, data.first_name, data.second_name, data.surname))

        row = cur.fetchone()
        conn.commit()

    return to_dict(row)


@router.post("/auth/login")
def login(data: Login):
    with get_cur() as (conn, cur):
        row = find_user(cur, data.email)
        if not row:
            raise HTTPException(400, "Неверный email или пароль")

        if not verify_pw(data.password, row["password_hash"]):
            raise HTTPException(400, "Неверный email или пароль")

    return to_dict(row)
