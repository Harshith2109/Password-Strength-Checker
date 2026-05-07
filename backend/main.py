from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from analyzer import PasswordAnalyzer
import uvicorn
import os

app = FastAPI(title="Password Strength Checker")

# Path configuration
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(os.path.dirname(BASE_DIR), "frontend")
INDEX_PATH = os.path.join(FRONTEND_DIR, "index.html")

# Mount static files
app.mount("/static", StaticFiles(directory=os.path.join(FRONTEND_DIR, "static")), name="static")


class PasswordRequest(BaseModel):
    password: str

@app.get("/")
async def read_root():
    return FileResponse(INDEX_PATH)

@app.post("/analyze")
async def analyze_password(data: PasswordRequest):
    result = PasswordAnalyzer.get_strength_and_suggestions(data.password)
    return result

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
