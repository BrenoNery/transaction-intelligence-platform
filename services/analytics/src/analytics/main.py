"""HTTP entry point of the analytics service."""

from fastapi import FastAPI

app = FastAPI(title="Transaction Intelligence Platform: Analytics API")


@app.get("/healthz")
def healthz() -> dict[str, str]:
    return {"status": "ok"}
