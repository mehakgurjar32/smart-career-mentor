import json
from sqlalchemy.orm import Session
from app.models.models import JobRole, RoleSkill, Skill, LearningResource, Project

JOB_ROLES_DATA = [
    {
        "slug": "data-scientist",
        "title": "Data Scientist",
        "category": "Data & AI",
        "description": "Designs statistical models, machine learning algorithms, and experiments to solve complex business problems from large-scale data.",
        "responsibilities": json.dumps([
            "Formulate predictive modeling frameworks and feature pipelines",
            "Perform exploratory data analysis and hypothesis testing on production datasets",
            "Develop, validate, and tune machine learning models for inference",
            "Communicate data-driven insights and uncertainty bounds to stakeholders"
        ]),
        "required_skills": json.dumps([
            "Python", "SQL", "Machine Learning", "Statistics", "Pandas", "Scikit-Learn", "Data Visualization"
        ]),
        "preferred_skills": json.dumps([
            "Deep Learning", "NLP", "PyTorch", "Docker", "MLflow", "A/B Testing", "BigQuery"
        ]),
        "tools": json.dumps(["Jupyter", "Git", "VS Code", "PostgreSQL", "Docker"]),
        "technologies": json.dumps(["Python", "Scikit-Learn", "TensorFlow / PyTorch", "Pandas", "SQL"]),
        "learning_requirements": json.dumps([
            "Strong foundation in multivariable calculus, linear algebra, and probability theory",
            "Proficiency in data wrangling and SQL querying",
            "Supervised and unsupervised learning techniques",
            "Model deployment and monitoring patterns"
        ]),
        "related_paths": json.dumps(["machine-learning-engineer", "data-analyst", "ai-engineer"]),
        "average_salary_range": "$115,000 - $165,000"
    },
    {
        "slug": "data-analyst",
        "title": "Data Analyst",
        "category": "Data & Analytics",
        "description": "Translates numbers into actionable business insights by querying databases, building dashboards, and analyzing performance trends.",
        "responsibilities": json.dumps([
            "Extract, clean, and transform data using complex SQL queries",
            "Build interactive BI dashboards and operational KPI reporting",
            "Conduct root cause analysis on customer behavior and operational trends",
            "Partner with business leaders to define measurable metrics"
        ]),
        "required_skills": json.dumps([
            "SQL", "Excel", "Data Visualization", "Tableau", "Power BI", "Data Cleaning", "Statistics"
        ]),
        "preferred_skills": json.dumps([
            "Python", "Pandas", "R", "Google Analytics", "Business Intelligence", "Storytelling with Data"
        ]),
        "tools": json.dumps(["Tableau", "Power BI", "Excel", "PostgreSQL", "Metabase"]),
        "technologies": json.dumps(["SQL", "DAX", "Power Query", "Python (Pandas, Matplotlib)"]),
        "learning_requirements": json.dumps([
            "Advanced relational database querying and indexing concepts",
            "Dashboard UX and metric architecture",
            "Descriptive statistics and regression basics",
            "Executive reporting and data narrative presentation"
        ]),
        "related_paths": json.dumps(["business-intelligence-analyst", "product-analyst", "data-scientist"]),
        "average_salary_range": "$75,000 - $110,000"
    },
    {
        "slug": "ai-engineer",
        "title": "AI Engineer",
        "category": "Data & AI",
        "description": "Architects, fine-tunes, and integrates generative AI, large language models (LLMs), and neural systems into reliable enterprise applications.",
        "responsibilities": json.dumps([
            "Build LLM retrieval-augmented generation (RAG) pipelines and vector databases",
            "Fine-tune foundation models on domain-specific datasets with PEFT/LoRA",
            "Design low-latency inference APIs with guardrails and evaluation benchmarks",
            "Optimize token economics, context caching, and semantic caching"
        ]),
        "required_skills": json.dumps([
            "Python", "Large Language Models", "PyTorch", "NLP", "Vector Databases", "Prompt Engineering", "FastAPI"
        ]),
        "preferred_skills": json.dumps([
            "LangChain", "LlamaIndex", "Hugging Face", "CUDA", "Docker", "Kubernetes", "Fine-Tuning"
        ]),
        "tools": json.dumps(["Hugging Face", "Qdrant / Pinecone", "Docker", "Ollama", "Weights & Biases"]),
        "technologies": json.dumps(["Python", "PyTorch", "Transformers", "FastAPI", "PostgreSQL pgvector"]),
        "learning_requirements": json.dumps([
            "Transformer architecture and attention mechanisms",
            "Embedding generation, semantic search, and hybrid retrieval",
            "Agent orchestration patterns and tool calling",
            "Safety, alignment, and evaluation protocols (RAGAS / TruLens)"
        ]),
        "related_paths": json.dumps(["machine-learning-engineer", "data-scientist", "software-developer"]),
        "average_salary_range": "$135,000 - $190,000"
    },
    {
        "slug": "machine-learning-engineer",
        "title": "Machine Learning Engineer",
        "category": "Data & AI",
        "description": "Bridges the gap between data science research and production software engineering, scaling ML training and serving pipelines.",
        "responsibilities": json.dumps([
            "Productionize machine learning models into robust, low-latency microservices",
            "Construct automated CI/CD and MLOps retraining pipelines",
            "Monitor data drift, concept drift, and model performance metrics in production",
            "Optimize model inference runtime with TensorRT, ONNX, and quantization"
        ]),
        "required_skills": json.dumps([
            "Python", "Machine Learning", "Deep Learning", "Docker", "MLOps", "Git", "Software Engineering"
        ]),
        "preferred_skills": json.dumps([
            "Kubernetes", "TensorFlow", "PyTorch", "Kafka", "Feature Stores", "CI/CD", "AWS / GCP"
        ]),
        "tools": json.dumps(["Docker", "Kubernetes", "MLflow", "KServe", "Airflow"]),
        "technologies": json.dumps(["Python", "C++", "PyTorch", "FastAPI", "Triton Inference Server"]),
        "learning_requirements": json.dumps([
            "Production software engineering patterns and clean code",
            "Distributed model training and data parallelism",
            "Model packaging, containerization, and automated testing",
            "Feature engineering pipelines and latency optimization"
        ]),
        "related_paths": json.dumps(["ai-engineer", "data-engineer", "data-scientist"]),
        "average_salary_range": "$130,000 - $185,000"
    },
    {
        "slug": "data-engineer",
        "title": "Data Engineer",
        "category": "Data & Infrastructure",
        "description": "Constructs and maintains scalable data architectures, ETL/ELT pipelines, data lakes, and warehouses for analytics and modeling.",
        "responsibilities": json.dumps([
            "Design and orchestrate distributed batch and real-time streaming data pipelines",
            "Model high-performance analytical data warehouses using star/snowflake schemas",
            "Enforce data governance, schema validation, and pipeline observability",
            "Manage infrastructure for storage, partition pruning, and cluster compute"
        ]),
        "required_skills": json.dumps([
            "Python", "SQL", "Data Modeling", "ETL", "Apache Spark", "Data Warehousing", "Git"
        ]),
        "preferred_skills": json.dumps([
            "Apache Kafka", "Airflow", "dbt", "Snowflake", "Docker", "AWS / GCP", "Scala"
        ]),
        "tools": json.dumps(["Airflow", "dbt", "Snowflake", "BigQuery", "Docker"]),
        "technologies": json.dumps(["Python", "SQL", "Apache Spark", "Kafka", "PostgreSQL"]),
        "learning_requirements": json.dumps([
            "Relational and non-relational database internals",
            "Distributed systems compute principles (MapReduce, Spark DAGs)",
            "Data ingestion patterns: CDC, idempotency, backfilling",
            "Orchestration, data contracts, and data quality testing"
        ]),
        "related_paths": json.dumps(["software-developer", "data-scientist", "data-analyst"]),
        "average_salary_range": "$120,000 - $170,000"
    },
    {
        "slug": "software-developer",
        "title": "Software Developer",
        "category": "Engineering",
        "description": "Architects, codes, and maintains resilient web applications, REST/GraphQL APIs, and distributed cloud services.",
        "responsibilities": json.dumps([
            "Write modular, tested, and maintainable backend or full-stack software",
            "Design database schemas, indexes, and transactional queries",
            "Integrate third-party APIs, authentication protocols, and payment gateways",
            "Participate in code reviews, sprint planning, and architectural refinements"
        ]),
        "required_skills": json.dumps([
            "Python", "JavaScript", "TypeScript", "SQL", "Git", "REST APIs", "Data Structures & Algorithms"
        ]),
        "preferred_skills": json.dumps([
            "React", "Node.js", "Docker", "PostgreSQL", "CI/CD", "System Design", "Cloud Services"
        ]),
        "tools": json.dumps(["Git", "VS Code", "Postman", "Docker", "GitHub Actions"]),
        "technologies": json.dumps(["Python / TypeScript", "FastAPI / Node.js", "React", "PostgreSQL", "Redis"]),
        "learning_requirements": json.dumps([
            "Object-oriented and functional programming paradigms",
            "Asynchronous I/O, concurrency, and event-driven architecture",
            "Database normalization, transaction isolation, and caching",
            "Automated unit, integration, and end-to-end testing"
        ]),
        "related_paths": json.dumps(["data-engineer", "ai-engineer", "machine-learning-engineer"]),
        "average_salary_range": "$105,000 - $155,000"
    },
    {
        "slug": "business-analyst",
        "title": "Business Analyst",
        "category": "Business & Strategy",
        "description": "Serves as the vital bridge between business stakeholders and technical teams, translating business goals into requirements and specs.",
        "responsibilities": json.dumps([
            "Elicit, analyze, and document functional and technical product requirements",
            "Map current-state vs future-state business workflows and gap analyses",
            "Create user stories, acceptance criteria, and process flow diagrams",
            "Analyze financial feasibility, operational risk, and return on investment"
        ]),
        "required_skills": json.dumps([
            "Requirements Gathering", "Process Modeling", "Agile", "Excel", "Data Analysis", "Stakeholder Management", "Jira"
        ]),
        "preferred_skills": json.dumps([
            "SQL", "Tableau", "BPMN", "User Stories", "Financial Modeling", "Communication"
        ]),
        "tools": json.dumps(["Jira", "Confluence", "Lucidchart", "Excel", "Trello"]),
        "technologies": json.dumps(["BPMN 2.0", "UML", "SQL", "PowerPoint", "Miro"]),
        "learning_requirements": json.dumps([
            "Business process re-engineering and flowchart modeling",
            "Requirement documentation (PRDs, BRDs, User Stories with INVEST criteria)",
            "Cost-benefit analysis and strategic KPI tracking",
            "Scrum / Kanban methodology and cross-functional facilitation"
        ]),
        "related_paths": json.dumps(["product-analyst", "business-intelligence-analyst", "data-analyst"]),
        "average_salary_range": "$80,000 - $115,000"
    },
    {
        "slug": "product-analyst",
        "title": "Product Analyst",
        "category": "Product & Growth",
        "description": "Evaluates user journeys, feature adoption, funnel retention, and experiment telemetry to guide product development strategy.",
        "responsibilities": json.dumps([
            "Formulate and evaluate product feature A/B tests and multivariate experiments",
            "Analyze user onboarding funnels, drop-off rates, and cohort retention",
            "Define product telemetry events and tracking specifications for engineering",
            "Synthesize quantitative product analytics into strategic roadmap guidance"
        ]),
        "required_skills": json.dumps([
            "SQL", "A/B Testing", "Product Analytics", "Data Analysis", "Python", "Data Visualization", "User Behavior Analysis"
        ]),
        "preferred_skills": json.dumps([
            "Mixpanel", "Amplitude", "Hypothesis Testing", "Cohort Analysis", "Statistics", "Figma"
        ]),
        "tools": json.dumps(["Amplitude", "Mixpanel", "Tableau", "PostgreSQL", "Google Analytics"]),
        "technologies": json.dumps(["SQL", "Python", "Experimentation Platforms", "Segment / RudderStack"]),
        "learning_requirements": json.dumps([
            "Experimentation design, sample size calculations, and statistical power",
            "Funnel, cohort, and retention curve modeling",
            "Product growth loops and viral metrics (CAC, LTV, Churn)",
            "Cross-functional translation into actionable UX and feature iterations"
        ]),
        "related_paths": json.dumps(["data-analyst", "business-analyst", "data-scientist"]),
        "average_salary_range": "$90,000 - $130,000"
    },
    {
        "slug": "business-intelligence-analyst",
        "title": "Business Intelligence Analyst",
        "category": "Data & Analytics",
        "description": "Constructs enterprise reporting layers, semantic models, and automated executive dashboards that drive company decisions.",
        "responsibilities": json.dumps([
            "Architect semantic data models and governed reporting datasets",
            "Develop, refresh, and maintain mission-critical executive dashboards",
            "Implement row-level security and self-service analytics frameworks",
            "Audit data lineage and resolve reporting discrepancies across systems"
        ]),
        "required_skills": json.dumps([
            "Power BI", "Tableau", "SQL", "Data Modeling", "Business Intelligence", "DAX", "Data Warehousing"
        ]),
        "preferred_skills": json.dumps([
            "Python", "dbt", "Snowflake", "ETL", "Excel", "Data Governance"
        ]),
        "tools": json.dumps(["Power BI Service", "Tableau Server", "Snowflake", "SQL Server", "Excel"]),
        "technologies": json.dumps(["SQL", "DAX", "Power Query M", "Dimensional Modeling (Kimball)"]),
        "learning_requirements": json.dumps([
            "Kimball dimensional modeling: star schemas, bridge tables, SCD types",
            "Advanced DAX calculation logic and calculation groups",
            "Data warehouse architecture and semantic aggregation layers",
            "Data storytelling, UI design for analytics, and stakeholder enablement"
        ]),
        "related_paths": json.dumps(["data-analyst", "data-engineer", "business-analyst"]),
        "average_salary_range": "$85,000 - $125,000"
    }
]

LEARNING_RESOURCES_DATA = [
    # Python
    {
        "title": "Python for Everybody Specialization",
        "description": "Comprehensive introduction to programming using Python, covering data structures, networked APIs, and database fundamentals.",
        "skill_name": "Python",
        "difficulty": "Beginner",
        "provider_source": "Coursera",
        "url": "https://www.coursera.org/specializations/python",
        "duration": "20 hours",
        "resource_type": "Course"
    },
    {
        "title": "Python 3 Official Tutorial and Documentation",
        "description": "Official reference covering syntax, language internals, standard library modules, and object-oriented patterns.",
        "skill_name": "Python",
        "difficulty": "Intermediate",
        "provider_source": "Python.org",
        "url": "https://docs.python.org/3/tutorial/",
        "duration": "12 hours",
        "resource_type": "Documentation"
    },
    # SQL
    {
        "title": "SQL Tutorial: Full Course for Beginners",
        "description": "Hands-on guide to relational database schema design, queries, aggregations, joins, and indexing strategies.",
        "skill_name": "SQL",
        "difficulty": "Beginner",
        "provider_source": "freeCodeCamp",
        "url": "https://www.freecodecamp.org/news/sql-and-databases-full-course/",
        "duration": "8 hours",
        "resource_type": "Interactive Tutorial"
    },
    {
        "title": "PostgreSQL Official Documentation & Architecture",
        "description": "In-depth guide to query execution plans (EXPLAIN ANALYZE), window functions, CTEs, and transactional concurrency.",
        "skill_name": "SQL",
        "difficulty": "Advanced",
        "provider_source": "PostgreSQL.org",
        "url": "https://www.postgresql.org/docs/current/tutorial.html",
        "duration": "15 hours",
        "resource_type": "Documentation"
    },
    # Machine Learning
    {
        "title": "Machine Learning Specialization by Andrew Ng",
        "description": "Gold standard foundational curriculum in supervised learning, neural networks, decision trees, and recommender systems.",
        "skill_name": "Machine Learning",
        "difficulty": "Beginner",
        "provider_source": "Coursera",
        "url": "https://www.coursera.org/specializations/machine-learning-introduction",
        "duration": "30 hours",
        "resource_type": "Course"
    },
    {
        "title": "Scikit-Learn User Guide and API Reference",
        "description": "Official practical guide to estimator APIs, cross-validation, preprocessing transformers, and ensemble models.",
        "skill_name": "Scikit-Learn",
        "difficulty": "Intermediate",
        "provider_source": "Scikit-Learn.org",
        "url": "https://scikit-learn.org/stable/user_guide.html",
        "duration": "16 hours",
        "resource_type": "Documentation"
    },
    # AI & LLMs
    {
        "title": "DeepLearning.AI: Building Systems with the ChatGPT API",
        "description": "Learn to automate complex workflows with chain-of-thought prompting, input/output validation, and system evaluations.",
        "skill_name": "Large Language Models",
        "difficulty": "Intermediate",
        "provider_source": "DeepLearning.AI",
        "url": "https://www.deeplearning.ai/short-courses/building-systems-with-chatgpt/",
        "duration": "4 hours",
        "resource_type": "Course"
    },
    {
        "title": "Hugging Face NLP Course",
        "description": "Comprehensive course on transformer architectures, tokenizers, fine-tuning pretrained models, and dataset management.",
        "skill_name": "NLP",
        "difficulty": "Intermediate",
        "provider_source": "Hugging Face",
        "url": "https://huggingface.co/learn/nlp-course/chapter1/1",
        "duration": "24 hours",
        "resource_type": "Interactive Tutorial"
    },
    # PyTorch
    {
        "title": "Deep Learning with PyTorch: A 60 Minute Blitz",
        "description": "Official crash course covering PyTorch tensors, autograd differentiation, neural network modules, and GPU acceleration.",
        "skill_name": "PyTorch",
        "difficulty": "Intermediate",
        "provider_source": "PyTorch.org",
        "url": "https://pytorch.org/tutorials/beginner/deep_learning_60min_blitz.html",
        "duration": "6 hours",
        "resource_type": "Tutorial"
    },
    # Data Visualization & BI
    {
        "title": "Tableau for Data Science and Business Analytics",
        "description": "Master visual analytics, calculated fields, parameters, interactive actions, and executive storyboards in Tableau.",
        "skill_name": "Tableau",
        "difficulty": "Beginner",
        "provider_source": "Tableau.com",
        "url": "https://www.tableau.com/learn/training",
        "duration": "12 hours",
        "resource_type": "Course"
    },
    {
        "title": "Microsoft Power BI Guided Learning",
        "description": "Official Microsoft training modules for data modeling, DAX measure creation, Power Query ETL, and published report administration.",
        "skill_name": "Power BI",
        "difficulty": "Beginner",
        "provider_source": "Microsoft Learn",
        "url": "https://learn.microsoft.com/en-us/training/powerplatform/power-bi",
        "duration": "18 hours",
        "resource_type": "Course"
    },
    # Docker & MLOps
    {
        "title": "Docker Curriculum: A Hands-On Guide for Developers",
        "description": "Practical introduction to containerization, Dockerfiles, multi-stage builds, volumes, networking, and docker-compose.",
        "skill_name": "Docker",
        "difficulty": "Beginner",
        "provider_source": "DockerCurriculum.com",
        "url": "https://docker-curriculum.com/",
        "duration": "5 hours",
        "resource_type": "Interactive Tutorial"
    },
    # Apache Spark & Data Engineering
    {
        "title": "PySpark Documentation & Quickstart Tutorials",
        "description": "Official guide to resilient distributed datasets (RDDs), Spark DataFrames, Catalyst optimizer, and Spark SQL.",
        "skill_name": "Apache Spark",
        "difficulty": "Intermediate",
        "provider_source": "Apache.org",
        "url": "https://spark.apache.org/docs/latest/api/python/getting_started/index.html",
        "duration": "10 hours",
        "resource_type": "Documentation"
    },
    # A/B Testing & Product Analytics
    {
        "title": "Udacity A/B Testing by Google",
        "description": "Industry course on selecting evaluation metrics, calculating statistical sample size, and interpreting A/B test variations.",
        "skill_name": "A/B Testing",
        "difficulty": "Intermediate",
        "provider_source": "Udacity",
        "url": "https://www.udacity.com/course/ab-testing--ud257",
        "duration": "15 hours",
        "resource_type": "Course"
    },
    # Git
    {
        "title": "Pro Git Book by Scott Chacon and Ben Straub",
        "description": "Free complete reference book on Git branching strategies, rebasing, remotes, git hooks, and internals.",
        "skill_name": "Git",
        "difficulty": "Beginner",
        "provider_source": "Git-SCM.com",
        "url": "https://git-scm.com/book/en/v2",
        "duration": "8 hours",
        "resource_type": "Book"
    }
]

PROJECTS_DATA = [
    {
        "title": "E-Commerce Customer Lifetime Value & Churn Predictor",
        "description": "Construct an end-to-end machine learning pipeline analyzing transaction logs, calculating RFM scores, and training an XGBoost model to predict customer churn probability.",
        "required_skills": json.dumps(["Python", "Machine Learning", "Pandas", "Scikit-Learn", "SQL"]),
        "tools": json.dumps(["Jupyter", "Scikit-Learn", "PostgreSQL", "Matplotlib"]),
        "difficulty": "Intermediate",
        "learning_outcome": "Master feature engineering from transactional relational tables, handle class imbalance via SMOTE/focal loss, and generate actionable business risk deciles.",
        "role_category": "Data & AI"
    },
    {
        "title": "Interactive Executive Sales & Revenue Performance Dashboard",
        "description": "Transform messy multi-regional sales records into a clean star schema with date dimensions, then build an interactive Power BI dashboard featuring dynamic YoY growth metrics.",
        "required_skills": json.dumps(["SQL", "Power BI", "Data Modeling", "DAX", "Data Cleaning"]),
        "tools": json.dumps(["Power BI", "Excel", "PostgreSQL"]),
        "difficulty": "Beginner",
        "learning_outcome": "Demonstrate proficiency in dimensional star-schema modeling, DAX time-intelligence formulas (SAMEPERIODLASTYEAR), and clean executive layout design.",
        "role_category": "Data & Analytics"
    },
    {
        "title": "RAG-Powered Technical Documentation Assistant",
        "description": "Build a production-grade question-answering agent that indexes developer documentation into a vector database and performs hybrid retrieval with context-aware citations.",
        "required_skills": json.dumps(["Python", "Large Language Models", "Vector Databases", "NLP", "FastAPI"]),
        "tools": json.dumps(["FastAPI", "Qdrant / ChromaDB", "Hugging Face", "Docker"]),
        "difficulty": "Advanced",
        "learning_outcome": "Gain deep hands-on mastery of chunking strategies, embedding distance thresholds, reciprocal rank fusion (RRF), and hallucination prevention guardrails.",
        "role_category": "Data & AI"
    },
    {
        "title": "Real-Time Streaming Sensor Pipeline with Spark & Kafka",
        "description": "Ingest simulated IoT telemetry streams using Apache Kafka, process rolling averages and threshold anomalies in micro-batches with PySpark, and sink into an analytical warehouse.",
        "required_skills": json.dumps(["Python", "Apache Spark", "SQL", "Data Warehousing", "Docker"]),
        "tools": json.dumps(["Apache Kafka", "PySpark", "Docker", "PostgreSQL"]),
        "difficulty": "Advanced",
        "learning_outcome": "Understand structured streaming semantics, event-time watermarking, exactly-once checkpointing, and analytical data partitioning.",
        "role_category": "Data & Infrastructure"
    },
    {
        "title": "Full-Stack Task & Workflow Management API with Auth",
        "description": "Develop a secure RESTful API featuring JWT authentication, role-based access control (RBAC), database transaction rollbacks, and interactive Swagger documentation.",
        "required_skills": json.dumps(["Python", "SQL", "REST APIs", "Git", "Software Engineering"]),
        "tools": json.dumps(["FastAPI", "PostgreSQL", "Docker", "Git"]),
        "difficulty": "Beginner",
        "learning_outcome": "Solidify core software engineering practices: relational database migrations, clean layered architecture, secure password hashing, and unit testing.",
        "role_category": "Engineering"
    },
    {
        "title": "Mobile App Onboarding Funnel & Experimentation Analysis",
        "description": "Analyze user conversion funnels from clickstream event tables to evaluate a feature experiment. Compute conversion drop-offs and statistical significance p-values.",
        "required_skills": json.dumps(["SQL", "A/B Testing", "Product Analytics", "Statistics", "Data Visualization"]),
        "tools": json.dumps(["PostgreSQL", "Python", "Tableau / Mixpanel"]),
        "difficulty": "Intermediate",
        "learning_outcome": "Master funnel analysis, two-tailed z-tests, minimum detectable effect (MDE) validation, and translating statistical outcomes into executive product choices.",
        "role_category": "Product & Growth"
    }
]

def seed_database(db: Session):
    # 1. Seed Job Roles and Role Skills
    for role_info in JOB_ROLES_DATA:
        existing = db.query(JobRole).filter(JobRole.slug == role_info["slug"]).first()
        if not existing:
            role = JobRole(
                slug=role_info["slug"],
                title=role_info["title"],
                category=role_info["category"],
                description=role_info["description"],
                responsibilities=role_info["responsibilities"],
                required_skills=role_info["required_skills"],
                preferred_skills=role_info["preferred_skills"],
                tools=role_info["tools"],
                technologies=role_info["technologies"],
                learning_requirements=role_info["learning_requirements"],
                related_paths=role_info["related_paths"],
                average_salary_range=role_info["average_salary_range"]
            )
            db.add(role)
            db.flush()

            # Seed RoleSkills
            req_skills = json.loads(role_info["required_skills"])
            for s in req_skills:
                db.add(RoleSkill(role_id=role.id, skill_name=s, is_required=True, importance_weight=1.5))
            
            pref_skills = json.loads(role_info["preferred_skills"])
            for s in pref_skills:
                db.add(RoleSkill(role_id=role.id, skill_name=s, is_required=False, importance_weight=1.0))

    # 2. Seed Skills Catalog
    all_skills_set = set()
    for role_info in JOB_ROLES_DATA:
        for s in json.loads(role_info["required_skills"]):
            all_skills_set.add(s)
        for s in json.loads(role_info["preferred_skills"]):
            all_skills_set.add(s)
    
    for s_name in sorted(all_skills_set):
        existing_skill = db.query(Skill).filter(Skill.name == s_name).first()
        if not existing_skill:
            db.add(Skill(name=s_name, category="Technical", description=f"Professional proficiency in {s_name}."))

    # 3. Seed Learning Resources
    for res in LEARNING_RESOURCES_DATA:
        existing_res = db.query(LearningResource).filter(LearningResource.title == res["title"]).first()
        if not existing_res:
            db.add(LearningResource(**res))

    # 4. Seed Projects
    for proj in PROJECTS_DATA:
        existing_proj = db.query(Project).filter(Project.title == proj["title"]).first()
        if not existing_proj:
            db.add(Project(**proj))

    db.commit()
