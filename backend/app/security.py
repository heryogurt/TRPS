from argon2 import PasswordHasher

ph = PasswordHasher()


def hash_pw(password: str) -> str:
    return ph.hash(password)


def verify_pw(password: str, hash: str) -> bool:
    try:
        return ph.verify(hash, password)
    except:
        return False
