import re
import os
import json
import numpy as np

# Try importing fitz (PyMuPDF)
try:
    import fitz
except ImportError:
    fitz = None

# Try importing sentence-transformers
try:
    from sentence_transformers import SentenceTransformer
    HAS_SENTENCE_TRANSFORMERS = True
except ImportError:
    HAS_SENTENCE_TRANSFORMERS = False

# Import scikit-learn for fallback similarity
try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    HAS_SKLEARN = True
except ImportError:
    HAS_SKLEARN = False

# Global model cache for SentenceTransformer
SIMILARITY_MODEL = None
MODEL_NAME = "all-MiniLM-L6-v2"

# Detailed Regex patterns for standardized skills matching to avoid false positives and catch variations
SKILL_PATTERNS = {
    "Python": r"\bpython\b",
    "Java": r"\bjava\b(?!script|s)",
    "JavaScript": r"\b(javascript|js)\b",
    "R": r"\b[rR]\b",
    "Excel": r"\bexcel\b",
    "SQL": r"\bsql\b",
    "Power BI": r"\bpower\s*bi\b",
    "Tableau": r"\btableau\b",
    "Pandas": r"\bpandas\b",
    "NumPy": r"\bnumpy\b",
    "Scikit-learn": r"\b(scikit[-_\s]*learn|sklearn)\b",
    "TensorFlow": r"\btensorflow\b",
    "PyTorch": r"\bpy[-_\s]*torch\b",
    "Machine Learning": r"\b(machine\s+learning|ml)\b",
    "Deep Learning": r"\b(deep\s+learning|dl)\b",
    "ETL": r"\betl\b",
    "Data Pipeline": r"\bdata\s+pipeline[s]?\b",
    "Apache Spark": r"\b(apache\s+)?spark\b",
    "Airflow": r"\b(apache\s+)?airflow\b",
    "MongoDB": r"\b(mongodb|mongo)\b",
    "MySQL": r"\bmysql\b",
    "PostgreSQL": r"\bpostgres(ql)?\b",
    "React": r"\b(react|react\.js|reactjs)\b",
    "Node.js": r"\b(node|node\.js|nodejs)\b",
    "Express.js": r"\b(express|express\.js|expressjs)\b",
    "HTML": r"\bhtml(5)?\b",
    "CSS": r"\bcss(3)?\b",
    "Tailwind CSS": r"\btailwind(\s*css)?\b",
    "AWS": r"\b(aws|amazon\s+web\s+services)\b",
    "Azure": r"\b(microsoft\s+)?azure\b",
    "Docker": r"\bdocker\b",
    "Git": r"\bgit\b",
    "GitHub": r"\bgithub\b",
    "Linux": r"\blinux\b",
    "Communication": r"\b(communication|communicating|interpersonal|presentation)\b",
    "Problem Solving": r"\b(problem[-_\s]*solving|analytical|troubleshooting)\b",
    "Teamwork": r"\b(teamwork|team\s+work|collaboration|collaborative)\b",
    "Leadership": r"\b(leadership|leading|team\s+lead|management)\b"
}

def load_skills_db():
    """Load skills DB from local JSON."""
    skills_json_path = os.path.join(os.path.dirname(__file__), "skills.json")
    try:
        with open(skills_json_path, "r") as f:
            return json.load(f)
    except Exception as e:
        print(f"Error loading skills.json, using fallback dictionary: {e}")
        return {
            "Programming": ["Python", "Java", "JavaScript", "R"],
            "Data Analysis": ["Excel", "SQL", "Power BI", "Tableau", "Pandas", "NumPy"],
            "Machine Learning": ["Scikit-learn", "TensorFlow", "PyTorch", "Machine Learning", "Deep Learning"],
            "Data Engineering": ["ETL", "Data Pipeline", "Apache Spark", "Airflow", "MongoDB", "MySQL", "PostgreSQL"],
            "Web Development": ["React", "Node.js", "Express.js", "HTML", "CSS", "Tailwind CSS"],
            "Cloud/DevOps": ["AWS", "Azure", "Docker", "Git", "GitHub", "Linux"],
            "Soft Skills": ["Communication", "Problem Solving", "Teamwork", "Leadership"]
        }

def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """Extract text from PDF using PyMuPDF (fitz) and validate readability."""
    if not fitz:
        raise RuntimeError("PyMuPDF (fitz) is not installed in the environment.")
    
    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        text = ""
        for page in doc:
            page_text = page.get_text()
            if page_text:
                text += page_text + "\n"
        
        # Clean text
        text = text.strip()
        
        # Validation for scanned/unreadable files
        # Check if the text is empty or has too few alphabetic characters
        alphanumeric_count = len(re.sub(r'[^a-zA-Z0-9]', '', text))
        if alphanumeric_count < 20:
            raise ValueError(
                "The uploaded PDF appears to be scanned, image-only, or contains no readable text. "
                "Please upload a text-based PDF resume."
            )
            
        return text
    except ValueError as ve:
        raise ve
    except Exception as e:
        raise RuntimeError(f"Error processing PDF file: {str(e)}")

def classify_job_role(job_desc: str) -> str:
    """Classify target job role based on keywords counts."""
    job_desc_lower = job_desc.lower()
    
    role_keywords = {
        "Machine Learning Engineer": ["machine learning", "ml", "tensorflow", "pytorch", "deep learning", "nlp", "computer vision"],
        "Data Scientist": ["data scientist", "data science", "pandas", "numpy", "scikit-learn", "sklearn", "statistical"],
        "Data Engineer": ["data engineer", "data pipeline", "etl", "spark", "airflow", "kafka", "hadoop", "data warehouse"],
        "Frontend Developer": ["frontend", "front-end", "react", "html", "css", "tailwind", "javascript", "vue", "angular"],
        "Backend Developer": ["backend", "back-end", "node", "express", "fastapi", "django", "flask", "postgresql", "mysql", "mongodb"],
        "Full Stack Developer": ["full stack", "fullstack", "frontend and backend", "mern"],
        "DevOps Engineer": ["devops", "docker", "kubernetes", "aws", "azure", "ci/cd", "jenkins", "terraform", "ansible"],
        "Data Analyst": ["data analyst", "power bi", "excel", "tableau", "sql", "dashboard", "reporting"]
    }
    
    scores = {}
    for role, keywords in role_keywords.items():
        score = 0
        for kw in keywords:
            # Count keyword frequencies
            score += len(re.findall(rf"\b{re.escape(kw)}\b", job_desc_lower))
        scores[role] = score
        
    # Check if there is a clear match
    max_role = max(scores, key=scores.get)
    if scores[max_role] > 0:
        return max_role
    return "Software Engineer"

def extract_skills_from_text(text: str, skills_db: dict) -> list:
    """Extract skills matching predefined vocabulary using refined regex."""
    text_lower = text.lower()
    extracted_skills = set()
    
    for category, skills in skills_db.items():
        for skill in skills:
            pattern = SKILL_PATTERNS.get(skill)
            if not pattern:
                # Fallback simple regex escape
                pattern = rf"\b{re.escape(skill.lower())}\b"
            
            if re.search(pattern, text_lower):
                extracted_skills.add(skill)
                
    return sorted(list(extracted_skills))

def get_sentence_transformer():
    """Lazily load SentenceTransformer model."""
    global SIMILARITY_MODEL
    if not HAS_SENTENCE_TRANSFORMERS:
        return None
    if SIMILARITY_MODEL is None:
        try:
            SIMILARITY_MODEL = SentenceTransformer(MODEL_NAME)
        except Exception as e:
            print(f"Error initializing SentenceTransformer ({e}). Falling back to TF-IDF.")
            SIMILARITY_MODEL = None
    return SIMILARITY_MODEL

def calculate_semantic_similarity(resume_text: str, job_desc: str) -> float:
    """Calculate semantic similarity between resume and job description using SentenceTransformers or TF-IDF."""
    model = get_sentence_transformer()
    if model:
        try:
            # Generate embeddings
            embeddings = model.encode([resume_text, job_desc])
            # Cosine similarity
            vec1 = embeddings[0]
            vec2 = embeddings[1]
            dot_product = np.dot(vec1, vec2)
            norm_vec1 = np.linalg.norm(vec1)
            norm_vec2 = np.linalg.norm(vec2)
            similarity = dot_product / (norm_vec1 * norm_vec2)
            # Clip between 0 and 1
            return float(max(0.0, min(1.0, similarity)))
        except Exception as e:
            print(f"SentenceTransformer similarity failed: {e}. Falling back to TF-IDF.")
            
    # TF-IDF Fallback
    if HAS_SKLEARN:
        try:
            vectorizer = TfidfVectorizer(stop_words='english')
            tfidf = vectorizer.fit_transform([resume_text, job_desc])
            similarity = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
            return float(similarity)
        except Exception as e:
            print(f"TF-IDF similarity failed: {e}. Falling back to basic token overlap.")
            
    # Basic token-overlap similarity fallback if all else fails
    r_words = set(re.findall(r'\w+', resume_text.lower()))
    j_words = set(re.findall(r'\w+', job_desc.lower()))
    if not r_words or not j_words:
        return 0.0
    overlap = r_words.intersection(j_words)
    return float(len(overlap) / math.sqrt(len(r_words) * len(j_words)))

def generate_learning_roadmap(missing_skills: list, skills_db: dict) -> list:
    """Generate dynamic weekly learning roadmaps for missing skills based on categories."""
    roadmap = []
    
    # Reverse look-up for skill category
    skill_categories = {}
    for cat, skills in skills_db.items():
        for skill in skills:
            skill_categories[skill] = cat

    for skill in missing_skills:
        cat = skill_categories.get(skill, "General")
        
        if cat == "Programming":
            weeks = [
                f"Week 1: Study fundamental syntax, core data types, and control flows in {skill}.",
                f"Week 2: Solve 10-15 algorithmic coding exercises on LeetCode/HackerRank using {skill}.",
                f"Week 3: Build a functional command-line utility or scripting tool in {skill}.",
                f"Week 4: Publish your project to GitHub, write a clean README, and add {skill} to your resume."
            ]
        elif cat == "Machine Learning":
            weeks = [
                f"Week 1: Learn the mathematical and theoretical concepts of {skill} models & algorithms.",
                f"Week 2: Set up Jupyter Notebook and practice model training using standard packages on Kaggle datasets.",
                f"Week 3: Implement an end-to-end ML project (data cleaning, training, tuning, and evaluation) using {skill}.",
                f"Week 4: Document the project outcomes with visualization charts, host on GitHub, and add to your resume."
            ]
        elif cat == "Cloud/DevOps":
            weeks = [
                f"Week 1: Understand core architecture, services, and cloud/infrastructure patterns of {skill}.",
                f"Week 2: Set up a free sandbox environment and configure basic networking/permissions.",
                f"Week 3: Create a containerized workflow or write infrastructure-as-code scripts using {skill}.",
                f"Week 4: Deploy a sample application to production using {skill}, list repository links on your resume."
            ]
        elif cat == "Data Engineering":
            weeks = [
                f"Week 1: Understand the architecture of {skill} and how data partitions/flows.",
                f"Week 2: Set up a local environment or pipeline to ingest, extract, and load sample datasets.",
                f"Week 3: Build an end-to-end data pipeline processing pipeline, incorporating error logging using {skill}.",
                f"Week 4: Host pipeline configuration scripts on GitHub and showcase in your Resume Projects section."
            ]
        elif cat in ["Data Analysis", "Web Development"]:
            weeks = [
                f"Week 1: Learn the core building blocks, structures, syntax, or UI layouts of {skill}.",
                f"Week 2: Replicate standard dashboards or develop simple responsive page modules in {skill}.",
                f"Week 3: Create a responsive application/dashboard with dynamic components and data integrations using {skill}.",
                f"Week 4: Host the live application on Vercel/Netlify or share Git repository links on your resume."
            ]
        else:  # Soft Skills or General
            weeks = [
                f"Week 1: Read case studies and industry best practices on {skill} within technical teams.",
                f"Week 2: Practice active speaking/problem-framing workshops or collaborative project planning.",
                f"Week 3: Lead or volunteer to coordinate a project sprint/meeting, applying structured {skill}.",
                f"Week 4: Highlight bullet points in your professional experience showcasing measurable {skill} outcomes."
            ]
            
        roadmap.append({
            "skill": skill,
            "category": cat,
            "weeks": weeks
        })
        
    return roadmap

def generate_resume_suggestions(matched_skills: list, missing_skills: list, role: str, score: float) -> list:
    """Generate practical resume improvement recommendations."""
    suggestions = [
        "Include measurable accomplishments in your experience descriptions (e.g., 'reduced page load time by 30%' or 'automated reports saving 5 hours weekly').",
        "Add links to your active GitHub projects, portfolio website, or live applications next to your contact info.",
        "Ensure technical tools and libraries are explicitly mentioned in a dedicated, scannable 'Skills' section.",
        "Refine your professional summary statement at the top of your resume to align with your goal of working as a " + role + "."
    ]
    
    if len(missing_skills) > 0:
        suggestions.append(
            f"Incorporate missing job-relevant keywords into your resume where relevant: {', '.join(missing_skills[:5])}."
        )
    
    if score < 50:
        suggestions.append(
            "Your match score is currently low. Tailor your bullet points specifically to match the requirements of the job description."
        )
    elif score >= 80:
        suggestions.append(
            "Excellent alignment! Focus on brushing up for structural interview questions and coding rounds related to the key stack."
        )
        
    return suggestions

def analyze_resume_and_job(pdf_bytes: bytes, job_desc: str) -> dict:
    """Run full analysis pipeline."""
    # 1. Load skill database
    skills_db = load_skills_db()
    
    # 2. Extract text from PDF
    resume_text = extract_text_from_pdf(pdf_bytes)
    
    # 3. Classify target job role
    job_role = classify_job_role(job_desc)
    
    # 4. Extract skills from both documents
    resume_skills = extract_skills_from_text(resume_text, skills_db)
    job_skills = extract_skills_from_text(job_desc, skills_db)
    
    # 5. Compute matching and missing skills
    matched_skills = sorted(list(set(resume_skills).intersection(set(job_skills))))
    missing_skills = sorted(list(set(job_skills).difference(set(resume_skills))))
    
    # 6. Group missing/matched skills by category
    missing_skills_by_category = {}
    matched_skills_by_category = {}
    skill_category_scores = []
    
    for cat, skills in skills_db.items():
        cat_job_skills = set(skills).intersection(set(job_skills))
        cat_resume_skills = set(skills).intersection(set(resume_skills))
        
        # Missing in this category
        cat_missing = sorted(list(cat_job_skills.difference(cat_resume_skills)))
        if cat_missing:
            missing_skills_by_category[cat] = cat_missing
            
        # Matched in this category
        cat_matched = sorted(list(cat_job_skills.intersection(cat_resume_skills)))
        if cat_matched:
            matched_skills_by_category[cat] = cat_matched
            
        # Calculate coverage score per category
        if len(cat_job_skills) > 0:
            score = (len(cat_matched) / len(cat_job_skills)) * 100
            skill_category_scores.append({
                "category": cat,
                "score": round(score),
                "matched_count": len(cat_matched),
                "required_count": len(cat_job_skills)
            })
            
    # 7. Compute Match Score
    if len(job_skills) > 0:
        skill_match_score = (len(matched_skills) / len(job_skills)) * 100
    else:
        skill_match_score = 100.0
        
    semantic_similarity = calculate_semantic_similarity(resume_text, job_desc)
    semantic_score = semantic_similarity * 100
    
    # Composite score: 70% skill match + 30% semantic similarity
    final_score = (0.7 * skill_match_score) + (0.3 * semantic_score)
    final_score = min(100.0, max(0.0, final_score)) # clamp
    final_score = round(final_score)
    
    # Determine strength level
    if final_score >= 80:
        strength_level = "High"
    elif final_score >= 50:
        strength_level = "Medium"
    else:
        strength_level = "Low"
        
    # 8. Recommended skills (synonymous with missing skills, but prioritizing technical ones)
    recommended_skills = missing_skills
    
    # 9. Roadmaps
    learning_roadmap = generate_learning_roadmap(missing_skills, skills_db)
    
    # 10. Suggestions
    resume_suggestions = generate_resume_suggestions(matched_skills, missing_skills, job_role, final_score)
    
    return {
        "job_role": job_role,
        "match_score": final_score,
        "strength_level": strength_level,
        "resume_skills": resume_skills,
        "job_skills": job_skills,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "missing_skills_by_category": missing_skills_by_category,
        "matched_skills_by_category": matched_skills_by_category,
        "recommended_skills": recommended_skills,
        "skill_category_scores": skill_category_scores,
        "learning_roadmap": learning_roadmap,
        "resume_suggestions": resume_suggestions
    }
