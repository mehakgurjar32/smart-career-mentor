import os
import re
from typing import List, Dict, Any, Tuple
import pymupdf  # PyMuPDF
import docx

# Comprehensive taxonomy of technical, analytical, engineering, and soft skills
KNOWN_SKILLS_TAXONOMY = {
    "Programming": [
        "python", "javascript", "typescript", "java", "c++", "c#", "go", "golang", "r", "rust",
        "ruby", "php", "scala", "swift", "kotlin", "bash", "shell", "powershell", "html", "css"
    ],
    "Data & Databases": [
        "sql", "postgresql", "mysql", "mongodb", "redis", "elasticsearch", "sqlite", "cassandra",
        "oracle", "snowflake", "bigquery", "dynamodb", "data modeling", "etl", "data warehousing",
        "data cleaning", "database design", "dbt", "apache spark", "pyspark", "apache kafka", "hadoop"
    ],
    "Machine Learning & AI": [
        "machine learning", "deep learning", "nlp", "natural language processing", "computer vision",
        "pytorch", "tensorflow", "keras", "scikit-learn", "pandas", "numpy", "scipy", "xgboost",
        "lightgbm", "large language models", "llm", "transformers", "hugging face", "vector databases",
        "prompt engineering", "langchain", "llamaindex", "fine-tuning", "rag", "reinforcement learning"
    ],
    "Analytics & BI": [
        "data analysis", "data visualization", "tableau", "power bi", "excel", "dax", "power query",
        "statistics", "a/b testing", "hypothesis testing", "business intelligence", "google analytics",
        "product analytics", "amplitude", "mixpanel", "cohort analysis", "eda", "looker", "metabase"
    ],
    "Cloud & DevOps": [
        "docker", "kubernetes", "aws", "amazon web services", "gcp", "google cloud", "azure",
        "git", "github", "gitlab", "ci/cd", "terraform", "linux", "mlflow", "kserve", "airflow"
    ],
    "Software Engineering": [
        "fastapi", "flask", "django", "react", "next.js", "vue", "angular", "node.js", "express",
        "rest apis", "graphql", "microservices", "system design", "data structures & algorithms",
        "unit testing", "pytest", "jest", "agile", "scrum", "jira"
    ],
    "Business & Product": [
        "requirements gathering", "process modeling", "stakeholder management", "user stories",
        "bpmn", "product management", "financial modeling", "user behavior analysis", "communication"
    ]
}

def extract_text_from_pdf(file_path: str) -> str:
    """Extracts text from PDF using PyMuPDF (fitz)."""
    text_parts = []
    with pymupdf.open(file_path) as doc:
        for page in doc:
            page_text = page.get_text()
            if page_text:
                text_parts.append(page_text)
    return "\n".join(text_parts)

def extract_text_from_docx(file_path: str) -> str:
    """Extracts text from DOCX using python-docx."""
    doc = docx.Document(file_path)
    text_parts = [para.text for para in doc.paragraphs if para.text.strip()]
    for table in doc.tables:
        for row in table.rows:
            row_text = " | ".join([cell.text.strip() for cell in row.cells if cell.text.strip()])
            if row_text:
                text_parts.append(row_text)
    return "\n".join(text_parts)

def preprocess_text(text: str) -> str:
    """Cleans text while preserving word boundaries."""
    text = re.sub(r'[\r\t]', ' ', text)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def extract_skills_from_text(text: str) -> List[str]:
    """Matches text against normalized skill taxonomy using word-boundary regex."""
    clean_text = " " + text.lower() + " "
    # Replace common punctuation with spaces for robust matching, keeping +, #, -
    clean_text = re.sub(r'[,/\\:;()\[\]{}]', ' ', clean_text)
    
    extracted = set()
    for category, skill_list in KNOWN_SKILLS_TAXONOMY.items():
        for skill in skill_list:
            # Escape regex special characters in skill (like c++, c#, a/b)
            escaped_skill = re.escape(skill)
            # Match with word boundaries or space boundaries
            pattern = rf'(?:^|[\s,.\-_/]){escaped_skill}(?:$|[\s,.\-_/])'
            if re.search(pattern, clean_text, re.IGNORECASE):
                # Standardize title casing
                if skill in ["sql", "etl", "llm", "rag", "eda", "nlp", "aws", "gcp", "dax"]:
                    standard_name = skill.upper()
                elif skill in ["c++", "c#"]:
                    standard_name = skill.upper()
                elif skill in ["fastapi", "react", "scikit-learn", "power bi", "pandas", "numpy", "pytorch", "tableau"]:
                    standard_name = " ".join(w.capitalize() for w in skill.split())
                    if standard_name == "Scikit-learn": standard_name = "Scikit-Learn"
                    if standard_name == "Power Bi": standard_name = "Power BI"
                    if standard_name == "Fastapi": standard_name = "FastAPI"
                else:
                    standard_name = " ".join(word.capitalize() for word in skill.split())
                extracted.add(standard_name)

    return sorted(list(extracted))

def extract_education(text: str) -> List[str]:
    """Extracts degree and academic qualifications using pattern recognition."""
    education_patterns = [
        r'(?:bachelor|master|doctor|b\.s\.|m\.s\.|b\.tech|m\.tech|b\.e\.|bca|mca|bba|mba|ph\.d\.|associate|diploma)[\s\w\.,\'-]+(?:computer science|information technology|engineering|mathematics|statistics|data science|business|physics|analytics)?',
        r'(?:university|institute|college|academy|school of)[\s\w\.,\'-]+',
        r'(?:b\.?sc|m\.?sc|b\.?a|m\.?a)[\s\w\.,\'-]+'
    ]
    found = []
    for pattern in education_patterns:
        matches = re.finditer(pattern, text, re.IGNORECASE)
        for m in matches:
            line = m.group(0).strip()
            # Clean up line length
            if 6 < len(line) < 120 and line not in found:
                found.append(line.strip(' ,.-'))
    
    # Return top 3 distinct found education items or empty list
    return found[:3]

def extract_experience(text: str) -> List[str]:
    """Extracts job titles and experience milestones using pattern heuristics."""
    roles_pattern = r'(?:senior|junior|lead|principal|staff|associate)?\s*(?:software engineer|software developer|data scientist|data analyst|machine learning engineer|ai engineer|data engineer|business analyst|product analyst|bi analyst|intern|consultant)'
    found = []
    matches = re.finditer(roles_pattern, text, re.IGNORECASE)
    for m in matches:
        title = m.group(0).strip().title()
        if title not in found:
            found.append(title)
    return found[:4]

def parse_resume_document(file_path: str) -> Dict[str, Any]:
    """Parses PDF or DOCX resume document and extracts structured data."""
    ext = os.path.splitext(file_path)[1].lower()
    if ext == ".pdf":
        raw_text = extract_text_from_pdf(file_path)
    elif ext in [".docx", ".doc"]:
        raw_text = extract_text_from_docx(file_path)
    else:
        raise ValueError(f"Unsupported file format: {ext}. Please upload a .pdf or .docx document.")

    clean_text = preprocess_text(raw_text)
    skills = extract_skills_from_text(clean_text)
    education = extract_education(clean_text)
    experience = extract_experience(clean_text)

    return {
        "raw_text": raw_text,
        "clean_text": clean_text,
        "skills": skills,
        "education": education,
        "experience": experience,
        "text_preview": clean_text[:400] + ("..." if len(clean_text) > 400 else "")
    }
