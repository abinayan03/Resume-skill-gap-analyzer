from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from skill_extractor import analyze_resume_and_job

app = FastAPI(
    title="AI Career Skill Gap Analyzer API",
    description="Backend API for parsing resumes, mapping job skills, and generating learning roadmaps.",
    version="1.0.0"
)

# Configure CORS so the React frontend can talk to the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for local portfolio development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def get_root():
    """Simple API health check endpoint."""
    return {
        "status": "online",
        "name": "AI Career Skill Gap Analyzer API",
        "message": "FastAPI server is running. Ready to analyze resumes!"
    }

@app.post("/analyze")
async def analyze_documents(
    resume: UploadFile = File(...),
    job_description: str = Form(...)
):
    """
    Analyzes an uploaded resume PDF against a job description.
    
    Inputs:
    - resume: A PDF file containing the user's resume/CV.
    - job_description: Text block describing the target role requirements.
    
    Returns:
    JSON gap analysis report containing scores, roadmaps, and suggestions.
    """
    # 1. Validate file extension
    filename = resume.filename or ""
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Invalid file format. Please upload a PDF document (.pdf)."
        )
        
    # 2. Read resume file bytes
    try:
        pdf_bytes = await resume.read()
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to read uploaded resume file: {str(e)}"
        )
        
    # 3. Validate job description input
    job_description = job_description.strip()
    if not job_description:
        raise HTTPException(
            status_code=400,
            detail="Job description cannot be empty. Please paste a valid job description."
        )
        
    # 4. Perform document analysis
    try:
        analysis_result = analyze_resume_and_job(pdf_bytes, job_description)
        return analysis_result
    except ValueError as ve:
        # Catch scanned/blank PDF errors raised by extractor
        raise HTTPException(
            status_code=400,
            detail=str(ve)
        )
    except RuntimeError as re:
        # Catch extraction pipeline runtime errors
        raise HTTPException(
            status_code=500,
            detail=str(re)
        )
    except Exception as e:
        # Catch generic errors
        raise HTTPException(
            status_code=500,
            detail=f"An unexpected error occurred during analysis: {str(e)}"
        )
    finally:
        # Ensure file handle is closed
        await resume.close()

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
