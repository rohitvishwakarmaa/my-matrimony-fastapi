from fastapi import APIRouter, UploadFile, File, HTTPException
import shutil
import os
import uuid
from app.core.config import settings

router = APIRouter(tags=["Uploads"])

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    if not (file.content_type.startswith('image/') or file.content_type.startswith('video/')):
        raise HTTPException(status_code=400, detail="File must be an image or video")
    
    # Generate unique filename
    file_extension = os.path.splitext(file.filename)[1]
    filename = f"{uuid.uuid4()}{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Could not save file: {e}")
        
    # Construct URL (Assuming local dev environment mostly)
    # In prod, this might be S3. For now, serve from /uploads
    # We need the base URL. For simplicity, we'll return a relative path or full ID if known.
    # But usually frontend needs full URL.
    # settings.API_V1_STR is usually /api/v1. Uploads are served at /uploads (root).
    
    # We will return the full URL assuming standard dev port 8000
    # Ideally should use Request to get base_url but hardcoding for dev is fine or using a setting.
    
    return {"url": f"http://127.0.0.1:8000/uploads/{filename}"}
