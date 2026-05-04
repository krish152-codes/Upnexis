# backend/app/ai/ai_service.py — Powered by Google Gemini (FREE tier)
import json
import re
import httpx
from typing import Any
from fastapi import HTTPException
from app.config.db import settings

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"


def _extract_json(text: str) -> Any:
    text = re.sub(r"```(?:json)?", "", text).strip().rstrip("`").strip()
    return json.loads(text)


async def _gemini(prompt: str, temperature: float = 0.7, max_tokens: int = 2048) -> str:
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY.startswith("your-"):
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY not set in backend/.env")
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": temperature,
            "maxOutputTokens": max_tokens,
        },
    }
    async with httpx.AsyncClient(timeout=30) as client:
        res = await client.post(
            f"{GEMINI_URL}?key={settings.GEMINI_API_KEY}",
            json=payload,
        )
    if res.status_code == 429:
        raise HTTPException(status_code=500, detail="Gemini quota exceeded. Wait a minute and try again.")
    if res.status_code != 200:
        raise HTTPException(status_code=500, detail=f"Gemini API error {res.status_code}: {res.text[:300]}")
    data = res.json()
    try:
        return data["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError):
        raise HTTPException(status_code=500, detail="Unexpected Gemini response format")


async def generate_tasks(domain, skill_level, goal_type, skills, technologies):
    prompt = f"""You are an expert career coach for ALL fields (IT, Engineering, Medical, Law, Business, Creative, Government Exams).
Generate exactly 7 practical tasks for someone learning {domain}.
Context: skill_level={skill_level}, goal={goal_type}, skills={', '.join(skills) if skills else 'beginner in '+domain}, technologies={', '.join(technologies) if technologies else 'standard '+domain+' tools'}
Return ONLY valid JSON array of 7 objects, no markdown:
{{"title":"string","description":"2-3 sentences","difficulty":"easy"|"medium"|"hard","skills":["s1"],"technologies":["t1"],"estimated_time":"string","outcome":"string"}}
Mix: 2 easy, 3 medium, 2 hard. Make progressive and domain-specific."""
    try:
        return _extract_json(await _gemini(prompt, temperature=0.7, max_tokens=2500))
    except HTTPException:
        raise
    except Exception:
        return []


async def generate_skills_for_domain(domain: str) -> list[dict]:
    prompt = f"""You are an industry expert. Generate exactly 12 skills for domain: {domain}
Covers ANY field (IT, Engineering, Medical, Law, Business, Finance, Creative, Government Exams).
Return ONLY valid JSON array of 12 skill objects, beginner to advanced:
{{"name":"string","category":"string","level":"beginner"|"intermediate"|"advanced","description":"1 sentence","relevance":"why it matters for jobs"}}"""
    try:
        return _extract_json(await _gemini(prompt, temperature=0.6, max_tokens=2500))
    except HTTPException:
        raise
    except Exception:
        return []


async def generate_test_questions(domain, task_title, difficulty, skills):
    prompt = f"""Expert examiner for {domain}. Generate exactly 7 test questions.
Domain: {domain}, Task: {task_title}, Difficulty: {difficulty}, Skills: {', '.join(skills) if skills else domain}
Return ONLY valid JSON array of 7 objects, 5 MCQ + 2 subjective:
{{"question":"string","difficulty":"easy"|"medium"|"hard","type":"mcq"|"subjective","options":["A)...","B)...","C)...","D)..."],"correct_answer":"string"}}
For subjective questions, omit the options field."""
    try:
        return _extract_json(await _gemini(prompt, temperature=0.6, max_tokens=2500))
    except HTTPException:
        raise
    except Exception:
        return []


async def explain_concept(concept, domain, level):
    prompt = f"""Explain "{concept}" in the context of {domain} for a {level} learner.
1. Simple definition (1-2 sentences)
2. Why it matters in {domain}
3. Real-world example
4. Key things to remember
Max 300 words."""
    return await _gemini(prompt, temperature=0.5, max_tokens=600)


async def mentor_chat(message: str, history: list[dict], user_domain: str = "", user_skills: list[str] = []) -> str:
    domain_ctx = f"\nUser's field: {user_domain}" if user_domain else ""
    skills_ctx = f"\nUser's skills: {', '.join(user_skills)}" if user_skills else ""
    system = f"""You are Upnexis AI, an expert career mentor for ALL fields:
IT/Software, Core Engineering, Medical, Law, Business/Finance, Creative Arts, Government Exams, and any other domain.{domain_ctx}{skills_ctx}
Provide domain-tailored career guidance, skill roadmaps, project ideas, interview tips, and job market insights.
Be encouraging, specific, actionable. Max 400 words. Use bullets/numbers when listing."""

    history_text = ""
    for h in history[-12:]:
        if h.get("role") in ("user", "assistant") and h.get("content"):
            role_label = "User" if h["role"] == "user" else "Assistant"
            history_text += f"\n{role_label}: {h['content']}"

    full_prompt = f"{system}\n\nConversation so far:{history_text}\n\nUser: {message}\nAssistant:"
    return await _gemini(full_prompt, temperature=0.7, max_tokens=800)


async def generate_career_roadmap(domain, current_skills, goal):
    prompt = f"""Career roadmap for {domain}, goal: {goal}. Current skills: {', '.join(current_skills) if current_skills else 'beginner'}.
Return ONLY valid JSON, no markdown:
{{"title":"Career Roadmap: {domain}","duration":"string","phases":[{{"phase":1,"title":"string","duration":"string","skills":["s1"],"projects":["p1"],"milestones":["m1"]}}],"final_outcome":"string","job_titles":["t1","t2","t3"],"avg_salary":"string"}}
Generate exactly 4 phases."""
    try:
        return _extract_json(await _gemini(prompt, temperature=0.6, max_tokens=2000))
    except HTTPException:
        raise
    except Exception:
        return {}


async def score_resume_ats(resume_text, job_description):
    prompt = f"""ATS analysis (any domain). RESUME: {resume_text[:2000]} JOB: {job_description[:1000]}
Return ONLY valid JSON, no markdown:
{{"ats_score":0-100,"matched_keywords":["k1"],"missing_keywords":["k1"],"suggestions":["s1"],"summary":"brief"}}"""
    try:
        return _extract_json(await _gemini(prompt, temperature=0.4, max_tokens=1000))
    except HTTPException:
        raise
    except Exception:
        return {"ats_score": 0, "matched_keywords": [], "missing_keywords": [], "suggestions": [], "summary": "Analysis failed"}


async def compute_job_match_score(user_skills: list[str], job_description: str) -> dict:
    prompt = f"""Compare user skills vs job description.
USER SKILLS: {', '.join(user_skills) if user_skills else 'None'}
JOB DESCRIPTION: {job_description[:1500]}
Return ONLY valid JSON, no markdown:
{{"match_score":"<int>%","match_percentage":<int 0-100>,"missing_skills":["s1"],"matching_skills":["s1"],"suggestions":"2-3 sentence advice"}}"""
    try:
        return _extract_json(await _gemini(prompt, temperature=0.4, max_tokens=600))
    except HTTPException:
        raise
    except Exception:
        return {"match_score": "0%", "match_percentage": 0, "missing_skills": [], "matching_skills": [], "suggestions": "Could not analyze."}


async def generate_projects(domain, level, goal):
    prompt = f"""Generate exactly 6 real-world projects for {domain} at {level} level. Goal: {goal}.
ANY field supported (IT, Engineering, Medical, Law, Business, Creative, etc).
Return ONLY valid JSON array of 6 objects, no markdown:
{{"title":"string","description":"2-3 sentences","level":"beginner"|"intermediate"|"advanced","tech_stack":["t1"],"outcomes":["o1"],"milestones":["s1","s2","s3","s4"],"estimated_duration":"string","github_template":"repo-name"}}
Mix: 2 beginner, 2 intermediate, 2 advanced."""
    try:
        return _extract_json(await _gemini(prompt, temperature=0.7, max_tokens=3000))
    except HTTPException:
        raise
    except Exception:
        return []