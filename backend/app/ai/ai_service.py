# backend/app/ai/ai_service.py — Universal AI Career Platform
import json
import re
from typing import Any
from openai import AsyncOpenAI
from fastapi import HTTPException
from app.config.db import settings

if not settings.OPENAI_API_KEY or settings.OPENAI_API_KEY.startswith("sk-your"):
    raise RuntimeError(
        "❌ OPENAI_API_KEY is not set or is still the placeholder. "
        "Open backend/.env and set OPENAI_API_KEY=sk-<your real key>."
    )

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)


def _extract_json(text: str) -> Any:
    text = re.sub(r"```(?:json)?", "", text).strip().rstrip("`").strip()
    return json.loads(text)


async def generate_tasks(domain, skill_level, goal_type, skills, technologies):
    prompt = f"""You are an expert career coach for ALL fields (IT, Engineering, Medical, Law, Business, Creative, Government Exams).
Generate exactly 7 practical tasks for someone learning {domain}.
Context: skill_level={skill_level}, goal={goal_type}, skills={', '.join(skills) if skills else 'beginner in '+domain}, technologies={', '.join(technologies) if technologies else 'standard '+domain+' tools'}
Return ONLY valid JSON array of 7 objects, no markdown:
{{"title":"string","description":"2-3 sentences","difficulty":"easy"|"medium"|"hard","skills":["s1"],"technologies":["t1"],"estimated_time":"string","outcome":"string"}}
Mix: 2 easy, 3 medium, 2 hard. Make progressive and domain-specific."""
    response = await client.chat.completions.create(model="gpt-3.5-turbo", messages=[{"role":"user","content":prompt}], temperature=0.7, max_tokens=2500)
    try: return _extract_json(response.choices[0].message.content)
    except: return []


async def generate_skills_for_domain(domain: str) -> list[dict]:
    prompt = f"""You are an industry expert. Generate exactly 12 skills for domain: {domain}
Covers ANY field (IT, Engineering, Medical, Law, Business, Finance, Creative, Government Exams).
Return ONLY valid JSON array of 12 skill objects, beginner to advanced:
{{"name":"string","category":"string","level":"beginner"|"intermediate"|"advanced","description":"1 sentence","relevance":"why it matters for jobs"}}"""
    response = await client.chat.completions.create(model="gpt-3.5-turbo", messages=[{"role":"user","content":prompt}], temperature=0.6, max_tokens=2500)
    try: return _extract_json(response.choices[0].message.content)
    except: return []


async def generate_test_questions(domain, task_title, difficulty, skills):
    prompt = f"""Expert examiner for {domain}. Generate exactly 7 test questions.
Domain: {domain}, Task: {task_title}, Difficulty: {difficulty}, Skills: {', '.join(skills) if skills else domain}
Return ONLY valid JSON array of 7 objects, 5 MCQ + 2 subjective:
{{"question":"string","difficulty":"easy"|"medium"|"hard","type":"mcq"|"subjective","options":["A)...","B)...","C)...","D)..."],"correct_answer":"string"}}
For subjective, omit options."""
    response = await client.chat.completions.create(model="gpt-3.5-turbo", messages=[{"role":"user","content":prompt}], temperature=0.6, max_tokens=2500)
    try: return _extract_json(response.choices[0].message.content)
    except: return []


async def explain_concept(concept, domain, level):
    prompt = f"""Explain "{concept}" in the context of {domain} for a {level} learner.
1. Simple definition (1-2 sentences)
2. Why it matters in {domain}
3. Real-world example
4. Key things to remember
Max 300 words."""
    response = await client.chat.completions.create(model="gpt-3.5-turbo", messages=[{"role":"user","content":prompt}], temperature=0.5, max_tokens=600)
    return response.choices[0].message.content


async def mentor_chat(message: str, history: list[dict], user_domain: str = "", user_skills: list[str] = []) -> str:
    domain_ctx = f"\nUser's field: {user_domain}" if user_domain else ""
    skills_ctx = f"\nUser's skills: {', '.join(user_skills)}" if user_skills else ""
    system = f"""You are Upnexis AI, an expert career mentor for ALL fields:
IT/Software, Core Engineering, Medical, Law, Business/Finance, Creative Arts, Government Exams, and any other domain.{domain_ctx}{skills_ctx}
Provide domain-tailored career guidance, skill roadmaps, project ideas, interview tips, and job market insights.
Be encouraging, specific, actionable. Max 400 words. Use bullets/numbers when listing."""
    msgs = [{"role":"system","content":system}]
    for h in history[-12:]:
        if h.get("role") in ("user","assistant") and h.get("content"):
            msgs.append({"role":h["role"],"content":h["content"]})
    # Always append the current user message last (frontend no longer duplicates it)
    msgs.append({"role": "user", "content": message})
    try:
        response = await client.chat.completions.create(model="gpt-3.5-turbo", messages=msgs, temperature=0.7, max_tokens=800)
        return response.choices[0].message.content
    except Exception as e:
        err = str(e)
        if "401" in err or "invalid_api_key" in err or "Incorrect API key" in err:
            raise HTTPException(status_code=500, detail="OpenAI API key is invalid. Update OPENAI_API_KEY in backend/.env")
        raise HTTPException(status_code=500, detail=f"AI mentor error: {err}")


async def generate_career_roadmap(domain, current_skills, goal):
    prompt = f"""Career roadmap for {domain}, goal: {goal}. Current skills: {', '.join(current_skills) if current_skills else 'beginner'}.
Return ONLY valid JSON:
{{"title":"Career Roadmap: {domain}","duration":"string","phases":[{{"phase":1,"title":"string","duration":"string","skills":["s1"],"projects":["p1"],"milestones":["m1"]}}],"final_outcome":"string","job_titles":["t1","t2","t3"],"avg_salary":"string"}}
Generate exactly 4 phases."""
    response = await client.chat.completions.create(model="gpt-3.5-turbo", messages=[{"role":"user","content":prompt}], temperature=0.6, max_tokens=2000)
    try: return _extract_json(response.choices[0].message.content)
    except: return {}


async def score_resume_ats(resume_text, job_description):
    prompt = f"""ATS analysis (any domain). RESUME: {resume_text[:2000]} JOB: {job_description[:1000]}
Return ONLY valid JSON: {{"ats_score":0-100,"matched_keywords":["k1"],"missing_keywords":["k1"],"suggestions":["s1"],"summary":"brief"}}"""
    response = await client.chat.completions.create(model="gpt-3.5-turbo", messages=[{"role":"user","content":prompt}], temperature=0.4, max_tokens=1000)
    try: return _extract_json(response.choices[0].message.content)
    except: return {"ats_score":0,"matched_keywords":[],"missing_keywords":[],"suggestions":[],"summary":"Analysis failed"}


async def compute_job_match_score(user_skills: list[str], job_description: str) -> dict:
    prompt = f"""Compare user skills vs job description.
USER SKILLS: {', '.join(user_skills) if user_skills else 'None'}
JOB DESCRIPTION: {job_description[:1500]}
Return ONLY valid JSON:
{{"match_score":"<int>%","match_percentage":<int 0-100>,"missing_skills":["s1"],"matching_skills":["s1"],"suggestions":"2-3 sentence advice"}}"""
    response = await client.chat.completions.create(model="gpt-3.5-turbo", messages=[{"role":"user","content":prompt}], temperature=0.4, max_tokens=600)
    try: return _extract_json(response.choices[0].message.content)
    except: return {"match_score":"0%","match_percentage":0,"missing_skills":[],"matching_skills":[],"suggestions":"Could not analyze."}


async def generate_projects(domain, level, goal):
    prompt = f"""Generate exactly 6 real-world projects for {domain} at {level} level. Goal: {goal}.
ANY field supported (IT, Engineering, Medical, Law, Business, Creative, etc).
Return ONLY valid JSON array of 6 objects:
{{"title":"string","description":"2-3 sentences","level":"beginner"|"intermediate"|"advanced","tech_stack":["t1"],"outcomes":["o1"],"milestones":["s1","s2","s3","s4"],"estimated_duration":"string","github_template":"repo-name"}}
Mix: 2 beginner, 2 intermediate, 2 advanced."""
    response = await client.chat.completions.create(model="gpt-3.5-turbo", messages=[{"role":"user","content":prompt}], temperature=0.7, max_tokens=3000)
    try: return _extract_json(response.choices[0].message.content)
    except: return []