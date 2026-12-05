import os
import pymupdf

sample_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sample_resumes")
os.makedirs(sample_dir, exist_ok=True)

pdf_path = os.path.join(sample_dir, "sample_resume_alex_lin.pdf")

doc = pymupdf.open()
page = doc.new_page()

text = """Alex Lin
Software & Data Specialist
alex.lin@example.com | San Francisco, CA | linkedin.com/in/alexlin

PROFESSIONAL SUMMARY
Results-driven software developer and data practitioner with 3+ years of experience building resilient backend APIs and data processing workflows. Proficient in Python, SQL, PostgreSQL, and FastAPI with active focus in machine learning systems.

TECHNICAL SKILLS
Languages: Python, SQL, JavaScript, TypeScript, Bash
Frameworks & Libraries: FastAPI, Pandas, NumPy, Scikit-Learn, React
Databases & Cloud: PostgreSQL, Redis, Docker, Git, CI/CD, Linux

EDUCATION
Bachelor of Science in Computer Science
Graduated Magna Cum Laude

EXPERIENCE
Software Developer | CloudScale Solutions (2022 - Present)
- Engineered scalable microservice endpoints using Python and FastAPI handling 10M+ daily events.
- Structured relational database models and optimized complex queries in PostgreSQL.
- Implemented automated CI/CD deployment pipelines using Docker and Git.

Data Analyst Intern | Horizon Metrics (2021 - 2022)
- Formulated exploratory data analysis pipelines in Python with Pandas and NumPy.
- Generated executive dashboards visualizing operational churn and conversion funnels.
"""

page.insert_text((50, 60), text, fontsize=10, lineheight=1.4)
doc.save(pdf_path)
doc.close()
print(f"Sample resume PDF generated at: {pdf_path}")
