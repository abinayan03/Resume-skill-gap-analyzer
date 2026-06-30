# AI Career Skill Gap Analyzer

An AI-powered web application that analyzes a candidate's resume (CV) in PDF format against a target job description. The system extracts relevant technical and soft skills, computes an overall job match score, groups matched & missing skills by category, and generates a personalized 4-week learning roadmap alongside concrete resume optimization recommendations.

Designed as a production-quality portfolio asset, the project features a sleek, dark-themed React dashboard powered by a high-performance Python FastAPI server utilizing advanced text parsing and semantic similarity algorithms.

---

## 🚀 Key Features

- **Digital PDF Parsing**: Extracts text cleanly from uploaded resumes using PyMuPDF.
- **Scanned PDF Safeguard**: Detects image-only, scanned, or empty PDFs and raises clear validation errors.
- **Tailored Job Role Classification**: Dynamically determines the target job role (e.g. Frontend Developer, Machine Learning Engineer) based on keyword occurrences.
- **Dynamic Skill Extraction**: Extracts skills from a predefined catalog across 7 technical categories (Programming, Data Analysis, ML, Data Engineering, Web Development, Cloud/DevOps, Soft Skills).
- **Hybrid Similarity Engine**: Calculates a composite match score:
  - **70% Skill Coverage**: Ratio of matched skills to total job requirements.
  - **30% Semantic Embeddings**: Measures semantic alignment between resume text and job description using SentenceTransformers (`all-MiniLM-L6-v2`) with a robust fallback to Scikit-learn's TF-IDF vectorizer + Cosine Similarity.
- **Interactive Weekly Learning Roadmaps**: Generates custom week-by-week timelines for acquiring missing skills.
- **Resume Action Items**: Provides actionable bullet points (like adding metric accomplishments, tools placement, and keyword inclusions) to improve resume screen pass rates.
- **Data Visualizations**: Implements Recharts rings and bar graphs indicating overall fit, category coverage, and comparative skill gap counts.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 & Vite
- **Styling**: Tailwind CSS v3 (Custom Dark Palette) & Vanilla CSS
- **Animations**: Framer Motion (Staggered list pop-ins & loading transitions)
- **Data Charts**: Recharts (Pie ring, horizontal bars, multi-dataset bars)
- **Icons**: Lucide React
- **Network Requests**: Axios

### Backend
- **Framework**: Python 3.8+ & FastAPI
- **Server**: Uvicorn
- **PDF Extraction**: PyMuPDF (`fitz`)
- **NLP / Similarity**: SentenceTransformers (Optional) & Scikit-learn (TF-IDF fallback)
- **Math Utilities**: NumPy

---

## 📂 Project Structure

```
career-skill-gap-analyzer/
├── backend/
│   ├── main.py                    # FastAPI entrypoint, routing, CORS, and upload handling
│   ├── skill_extractor.py         # PDF processing, skill extraction, similarity, and roadmaps
│   ├── skills.json                # Predefined skills taxonomy database
│   ├── requirements.txt           # Backend python dependencies
│   └── sample_job_description.txt # Pre-written job description for testing
├── frontend/
│   ├── public/                    # Static public assets
│   ├── src/
│   │   ├── components/            # Reusable UI parts
│   │   │   ├── Dashboard.jsx      # Match reports, skill badge grids, roadmaps, suggestions
│   │   │   ├── FileUpload.jsx     # Drag-and-drop PDF upload zone with type checking
│   │   │   ├── Header.jsx         # App navbar with status indicator
│   │   │   └── Visuals.jsx        # Recharts visualizations (ring gauge & coverage bar)
│   │   ├── App.jsx                # Application layout and loading phase controllers
│   │   ├── index.css              # Global styles and tailwind loading layers
│   │   └── main.jsx               # React client mount point
│   ├── index.html                 # Main index document (loads Google Fonts)
│   ├── package.json               # Client dependencies
│   ├── tailwind.config.js         # Custom dark theme configuration
│   └── vite.config.js             # Vite configuration
└── README.md                      # Project documentation
```

---

## ⚙️ Installation & Running Locally

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment (recommended):
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
   *(Optional)* If your machine supports PyTorch and you wish to run advanced SentenceTransformer embeddings:
   ```bash
   pip install sentence-transformers
   ```
4. Start the backend development server using Uvicorn:
   ```bash
   uvicorn main:app --reload
   ```
   The backend will start and listen on `http://127.0.0.1:8000`. You can inspect the interactive OpenAPI documentation at `http://127.0.0.1:8000/docs`.

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Launch the local development server:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to the address shown in the terminal (usually `http://localhost:5173`).

---

## 🔌 API Documentation

### 1. Health Check
* **Endpoint**: `GET /`
* **Description**: Returns server state.
* **Response**:
  ```json
  {
    "status": "online",
    "name": "AI Career Skill Gap Analyzer API",
    "message": "FastAPI server is running. Ready to analyze resumes!"
  }
  ```

### 2. Analyze Document
* **Endpoint**: `POST /analyze`
* **Description**: Receives a resume file and a job description block. Compares parameters and returns structured Gap Analysis JSON.
* **Content-Type**: `multipart/form-data`
* **Form Parameters**:
  - `resume`: File (PDF file only)
  - `job_description`: String (Plaintext job description block)
* **Response JSON Structure**:
  ```json
  {
    "job_role": "Full Stack Developer",
    "match_score": 78,
    "strength_level": "Medium",
    "resume_skills": ["Python", "JavaScript", "React", "HTML", "CSS", "Git", "Communication"],
    "job_skills": ["Python", "JavaScript", "React", "AWS", "Docker", "SQL", "Communication"],
    "matched_skills": ["Python", "JavaScript", "React", "Communication"],
    "missing_skills": ["AWS", "Docker", "SQL"],
    "missing_skills_by_category": {
      "Data Analysis": ["SQL"],
      "Cloud/DevOps": ["AWS", "Docker"]
    },
    "matched_skills_by_category": {
      "Programming": ["Python", "JavaScript"],
      "Web Development": ["React"],
      "Soft Skills": ["Communication"]
    },
    "recommended_skills": ["AWS", "Docker", "SQL"],
    "skill_category_scores": [
      {
        "category": "Programming",
        "score": 100,
        "matched_count": 2,
        "required_count": 2
      },
      {
        "category": "Cloud/DevOps",
        "score": 0,
        "matched_count": 0,
        "required_count": 2
      }
    ],
    "learning_roadmap": [
      {
        "skill": "AWS",
        "category": "Cloud/DevOps",
        "weeks": [
          "Week 1: Understand core architecture, services, and cloud/infrastructure patterns of AWS.",
          "Week 2: Set up a free sandbox environment and configure basic networking/permissions.",
          "Week 3: Create a containerized workflow or write infrastructure-as-code scripts using AWS.",
          "Week 4: Deploy a sample application to production using AWS, list repository links on your resume."
        ]
      }
    ],
    "resume_suggestions": [
      "Include measurable accomplishments in your experience descriptions (e.g., 'reduced page load time by 30%').",
      "Add links to your active GitHub projects or live applications.",
      "Incorporate missing job-relevant keywords into your resume: AWS, Docker, SQL."
    ]
  }
  ```

---

## 📈 Future Improvements

- Add support for parsing Microsoft Word resumes (`.docx`).
- Connect a lightweight local database (e.g., SQLite) to history-track analysis metrics.
- Support resume building with instant PDF exportation of optimized templates.
- Add user authentication to allow saving multiple resumes and comparing against job application deadlines.

---

## 💼 CV Bullet Point

Add this bullet point directly to your professional CV or portfolio site:

> “Built an AI-powered resume and job-description matching system using NLP and sentence embeddings to extract skills, calculate job match scores, identify missing skills, and generate personalized learning roadmaps.”
