from pydantic import BaseSettings, Field

class Settings(BaseSettings):
    DATABASE_URL: str = Field(
        "postgresql+psycopg2://postgres:postgres@db:5432/ai_program",
        env="DATABASE_URL",
    )
    APP_NAME: str = Field("AI Program Intelligence - Backend", env="APP_NAME")
    SENTRY_DSN: str | None = Field(None, env="SENTRY_DSN")
    GEMINI_API_KEY: str | None = Field(None, env="GEMINI_API_KEY")
    GROQ_API_KEY: str | None = Field(None, env="GROQ_API_KEY")

    class Config:
        env_file = ".env"

settings = Settings()
