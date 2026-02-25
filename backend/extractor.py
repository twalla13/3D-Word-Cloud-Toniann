import os

import httpx
import trafilatura

REQUEST_TIMEOUT = int(os.getenv("REQUEST_TIMEOUT", "15"))


async def fetch_article_text(url: str) -> str:
    headers = {"User-Agent": "Mozilla/5.0 (compatible; WordCloudBot/1.0)"}
    async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT, follow_redirects=True) as client:
        response = await client.get(url, headers=headers)
        response.raise_for_status()
    return trafilatura.extract(response.text) or ""
