import os
import sys
import unittest
import json
import io

backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from fastapi.testclient import TestClient
from app.main import app
from app.core.database import SessionLocal
from app.models.models import User, UserProfile, UserSkill, JobRole, Roadmap, WhatIfScenario

class TestSmartCareerMentor(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.test_email = "alex.tester@careertech.io"
        cls.test_password = "SecurePassword123!"
        cls.token = None

    def test_01_health_and_root(self):
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["status"], "healthy")

    def test_02_registration(self):
        res = self.client.post("/api/v1/auth/register", json={
            "full_name": "Alex Tester",
            "email": self.test_email,
            "password": self.test_password,
            "confirm_password": self.test_password
        })
        # If user exists from previous run, that's fine; otherwise expect 200
        if res.status_code == 200:
            data = res.json()
            self.assertIn("access_token", data)
            TestSmartCareerMentor.token = data["access_token"]
        else:
            self.assertEqual(res.status_code, 400)

    def test_03_login(self):
        res = self.client.post("/api/v1/auth/login", json={
            "email": self.test_email,
            "password": self.test_password
        })
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("access_token", data)
        TestSmartCareerMentor.token = data["access_token"]

    def test_04_profile_persistence_and_update(self):
        headers = {"Authorization": f"Bearer {self.token}"}
        # Fetch current profile
        res = self.client.get("/api/v1/profile", headers=headers)
        self.assertEqual(res.status_code, 200)
        prof = res.json()
        self.assertEqual(prof["email"], self.test_email)

        # Update profile
        update_res = self.client.put("/api/v1/profile", json={
            "education": "M.S. in Machine Learning & Statistics",
            "qualifications": "AWS Certified Machine Learning - Specialty",
            "career_goals": "Senior AI Architect in 2 years",
            "experience_level": "Mid Level",
            "about": "Passionate data and machine learning practitioner."
        }, headers=headers)
        self.assertEqual(update_res.status_code, 200)
        updated = update_res.json()
        self.assertEqual(updated["experience_level"], "Mid Level")
        self.assertGreater(updated["profile_completion"], 30)

    def test_05_skills_management(self):
        headers = {"Authorization": f"Bearer {self.token}"}
        # Add skills
        skills_to_add = ["Python", "SQL", "Machine Learning", "FastAPI"]
        for s in skills_to_add:
            r = self.client.post("/api/v1/profile/skills", json={"skill_name": s, "proficiency": "Advanced"}, headers=headers)
            self.assertEqual(r.status_code, 200)

        # Verify listed
        res = self.client.get("/api/v1/profile/skills", headers=headers)
        self.assertEqual(res.status_code, 200)
        skill_names = [item["skill_name"] for item in res.json()]
        for s in skills_to_add:
            self.assertIn(s, skill_names)

    def test_06_career_recommendations_engine(self):
        headers = {"Authorization": f"Bearer {self.token}"}
        res = self.client.get("/api/v1/recommendations", headers=headers)
        self.assertEqual(res.status_code, 200)
        recs = res.json()
        self.assertGreater(len(recs), 0)
        # Check alignment score format
        top_rec = recs[0]
        self.assertIn("alignment_score", top_rec)
        self.assertIn("matched_skills", top_rec)
        self.assertIn("missing_skills", top_rec)
        self.assertIn("score_explanation", top_rec)
        self.assertIn("Python", top_rec["matched_skills"])

    def test_07_skill_gap_analysis(self):
        headers = {"Authorization": f"Bearer {self.token}"}
        res = self.client.get("/api/v1/skill-gap?role_slug=data-scientist", headers=headers)
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["role_title"], "Data Scientist")
        self.assertIn("existing_skills", data)
        self.assertIn("missing_skills", data)
        # Verify priority structure
        if len(data["missing_skills"]) > 0:
            first_gap = data["missing_skills"][0]
            self.assertIn("priority", first_gap)
            self.assertIn("practice_suggestions", first_gap)

    def test_08_learning_resources_and_saving(self):
        headers = {"Authorization": f"Bearer {self.token}"}
        res = self.client.get("/api/v1/resources", headers=headers)
        self.assertEqual(res.status_code, 200)
        resources = res.json()
        self.assertGreater(len(resources), 0)

        first_id = resources[0]["id"]
        # Save resource
        save_res = self.client.post(f"/api/v1/resources/{first_id}/save", headers=headers)
        self.assertEqual(save_res.status_code, 200)
        self.assertTrue(save_res.json()["is_saved"])

        # Mark completed
        comp_res = self.client.put(f"/api/v1/resources/{first_id}/complete", headers=headers)
        self.assertEqual(comp_res.status_code, 200)
        self.assertTrue(comp_res.json()["is_completed"])

    def test_09_personalized_roadmap_progress(self):
        headers = {"Authorization": f"Bearer {self.token}"}
        res = self.client.get("/api/v1/roadmap?role_slug=data-scientist", headers=headers)
        self.assertEqual(res.status_code, 200)
        roadmap = res.json()
        self.assertIn("tasks_by_stage", roadmap)
        self.assertIn("Beginner", roadmap["tasks_by_stage"])

        # Toggle first task
        beginner_tasks = roadmap["tasks_by_stage"]["Beginner"]
        if len(beginner_tasks) > 0:
            task_id = beginner_tasks[0]["id"]
            toggle_res = self.client.put(f"/api/v1/roadmap/tasks/{task_id}/toggle", headers=headers)
            self.assertEqual(toggle_res.status_code, 200)
            self.assertTrue(toggle_res.json()["is_completed"])

    def test_10_what_if_career_simulation(self):
        headers = {"Authorization": f"Bearer {self.token}"}
        sim_res = self.client.post("/api/v1/simulator/simulate", json={
            "target_role_slug": "ai-engineer",
            "added_skills": ["Large Language Models", "PyTorch", "Vector Databases"],
            "removed_skills": [],
            "hypothetical_projects": ["RAG Documentation Assistant"]
        }, headers=headers)
        self.assertEqual(sim_res.status_code, 200)
        sim = sim_res.json()
        self.assertIn("baseline_score", sim)
        self.assertIn("simulated_score", sim)
        self.assertGreaterEqual(sim["simulated_score"], sim["baseline_score"])

        # Save simulation scenario
        save_scen = self.client.post("/api/v1/simulator/scenarios", json={
            "scenario_name": "Q3 AI Specialist Pivot",
            "target_role_slug": "ai-engineer",
            "added_skills": ["Large Language Models", "PyTorch"]
        }, headers=headers)
        self.assertEqual(save_scen.status_code, 200)
        self.assertEqual(save_scen.json()["scenario_name"], "Q3 AI Specialist Pivot")

    def test_11_theme_preference_persistence(self):
        headers = {"Authorization": f"Bearer {self.token}"}
        res = self.client.put("/api/v1/profile/preferences", json={"theme": "dark"}, headers=headers)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["theme"], "dark")

        # Verify saved
        get_res = self.client.get("/api/v1/profile/preferences", headers=headers)
        self.assertEqual(get_res.status_code, 200)
        self.assertEqual(get_res.json()["theme"], "dark")

if __name__ == "__main__":
    unittest.main()
