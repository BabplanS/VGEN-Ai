from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from backend.app.config import get_settings


class Base(DeclarativeBase):
    pass


def normalize_database_url(database_url: str) -> str:
    parsed = urlsplit(database_url)
    scheme = parsed.scheme
    if scheme in ("postgres", "postgresql"):
        scheme = "postgresql+psycopg"

    query = parse_qsl(parsed.query, keep_blank_values=True)
    is_local = parsed.hostname in ("localhost", "127.0.0.1", "::1")
    if not is_local and not any(key == "sslmode" for key, _ in query):
        query.append(("sslmode", "require"))

    return urlunsplit((scheme, parsed.netloc, parsed.path, urlencode(query), parsed.fragment))


engine = create_engine(normalize_database_url(get_settings().database_url), pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

