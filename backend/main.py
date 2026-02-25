# FastAPI backend for the 3D Word Cloud application. Provides an endpoint to analyze a given URL, fetches the article text, and extracts keywords with their weights for visualization in the frontend. CORS is configured to allow requests from specified origins, which can be set via the CORS_ORIGINS environment variable.




import os

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl


from extractor import fetch_article_text
from nlp import extract_keywords

app = FastAPI()

_cors_env = os.getenv("CORS_ORIGINS", "http://localhost:5173")
cors_origins = [o.strip() for o in _cors_env.split(",")] if _cors_env else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    url: HttpUrl


class WordWeight(BaseModel):
    word: str
    weight: float

# The /analyze endpoint accepts a POST request with a JSON body containing the URL to analyze. It fetches the article text, extracts keywords, and returns a list of words with their corresponding weights. If fetching or extraction fails, appropriate HTTP exceptions are raised with relevant status codes and messages.
@app.post("/analyze", response_model=list[WordWeight])
async def analyze(req: AnalyzeRequest):
    try:
        text = await fetch_article_text(str(req.url))
    except httpx.HTTPStatusError as e:
        # 400 rather than propagating the upstream status code directly
        raise HTTPException(status_code=400, detail=f"Failed to fetch article: HTTP {e.response.status_code}")
    except Exception as e:
        raise HTTPException(status_code=400, detail="Could not retrieve article")

    if not text.strip():
        raise HTTPException(status_code=422, detail="No readable text found at URL")

    return extract_keywords(text)
