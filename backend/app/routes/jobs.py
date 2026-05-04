# backend/app/routes/jobs.py — Adzuna real-time job API, universal domain support
from fastapi import APIRouter, HTTPException, Query, Depends
import httpx
from app.config.db import settings
from app.utils.auth import get_current_user

router = APIRouter(prefix="/jobs", tags=["Jobs"])

DOMAIN_KEYWORD_MAP = {
    "web development": "web developer", "web developer": "web developer",
    "full stack": "full stack developer", "frontend": "frontend developer",
    "backend": "backend developer", "data science": "data scientist",
    "machine learning": "machine learning engineer", "artificial intelligence": "AI engineer",
    "ai engineer": "AI engineer", "cybersecurity": "cybersecurity analyst",
    "devops": "devops engineer", "cloud computing": "cloud engineer",
    "mobile development": "mobile app developer", "android": "android developer",
    "ios": "ios developer", "blockchain": "blockchain developer",
    "game development": "game developer", "mechanical engineering": "mechanical engineer",
    "civil engineering": "civil engineer", "electrical engineering": "electrical engineer",
    "electronics": "electronics engineer", "chemical engineering": "chemical engineer",
    "aerospace": "aerospace engineer", "automobile": "automobile engineer",
    "manufacturing": "manufacturing engineer", "medical": "doctor physician",
    "mbbs": "medical officer", "nursing": "registered nurse",
    "pharmacy": "pharmacist", "biotech": "biotechnology scientist",
    "business administration": "business analyst", "mba": "management consultant",
    "finance": "financial analyst", "accounting": "accountant",
    "ca": "chartered accountant", "banking": "bank manager",
    "marketing": "marketing manager", "human resources": "HR manager",
    "law": "lawyer", "legal": "legal counsel", "corporate law": "corporate lawyer",
    "graphic design": "graphic designer", "ui ux": "UI UX designer",
    "content writing": "content writer", "photography": "photographer",
    "video editing": "video editor", "animation": "animator",
    "upsc": "government officer IAS", "ssc": "government staff selection",
    "civil services": "civil servant",
}


def _map_domain(domain: str) -> str:
    d = domain.lower().strip()
    if d in DOMAIN_KEYWORD_MAP:
        return DOMAIN_KEYWORD_MAP[d]
    for key, val in DOMAIN_KEYWORD_MAP.items():
        if key in d or d in key:
            return val
    return domain


def _normalize(job: dict) -> dict:
    sal_min, sal_max = job.get("salary_min"), job.get("salary_max")
    if sal_min and sal_max:
        salary = f"${int(sal_min):,} - ${int(sal_max):,}/yr"
    elif sal_min:
        salary = f"From ${int(sal_min):,}/yr"
    elif sal_max:
        salary = f"Up to ${int(sal_max):,}/yr"
    else:
        salary = "Salary not listed"
    desc = job.get("description", "")
    return {
        "id": job.get("id", ""),
        "title": job.get("title", "Unknown Position"),
        "company": job.get("company", {}).get("display_name", "Not Listed"),
        "location": job.get("location", {}).get("display_name", "Not Specified"),
        "description": desc[:300] + "..." if len(desc) > 300 else desc,
        "full_description": desc,
        "salary_display": salary,
        "url": job.get("redirect_url", "#"),
        "contract_type": job.get("contract_type", "Full-time"),
        "posted_at": job.get("created", ""),
        "category": job.get("category", {}).get("label", ""),
        "source": "adzuna",
    }


@router.get("")
async def get_jobs(
    domain: str = Query("software developer"),
    location: str = Query(""),
    page: int = Query(1, ge=1),
    results_per_page: int = Query(10, ge=1, le=20),
    current_user: dict = Depends(get_current_user),
):
    app_id = getattr(settings, "ADZUNA_APP_ID", "")
    app_key = getattr(settings, "ADZUNA_APP_KEY", "")

    if not app_id or not app_key:
        return _fallback(domain)

    keywords = _map_domain(domain)
    url = f"https://api.adzuna.com/v1/api/jobs/gb/search/{page}"
    params = {"app_id": app_id, "app_key": app_key, "what": keywords,
              "results_per_page": results_per_page, "content-type": "application/json"}
    if location:
        params["where"] = location

    try:
        async with httpx.AsyncClient(timeout=15.0) as c:
            res = await c.get(url, params=params)
            res.raise_for_status()
            data = res.json()
        jobs = [_normalize(j) for j in data.get("results", [])]
        return {"jobs": jobs, "total": data.get("count", len(jobs)), "page": page,
                "domain": domain, "keywords_used": keywords, "source": "adzuna"}
    except httpx.HTTPStatusError as e:
        if e.response.status_code == 401:
            raise HTTPException(status_code=401, detail="Invalid Adzuna credentials.")
        return _fallback(domain)
    except Exception:
        return _fallback(domain)


def _fallback(domain: str) -> dict:
    d = domain.lower()
    if any(k in d for k in ["medical","health","nurse","doctor","pharma"]):
        jobs = _medical_jobs()
    elif any(k in d for k in ["law","legal","advocate"]):
        jobs = _law_jobs()
    elif any(k in d for k in ["mechanical","civil","electrical","chemical"]):
        jobs = _engineering_jobs(domain)
    elif any(k in d for k in ["business","finance","mba","account","bank","market"]):
        jobs = _business_jobs()
    elif any(k in d for k in ["design","creative","content","media","art"]):
        jobs = _creative_jobs()
    elif any(k in d for k in ["upsc","ssc","government","civil service"]):
        jobs = _government_jobs()
    else:
        jobs = _it_jobs(domain)
    return {"jobs": jobs, "total": len(jobs), "page": 1, "domain": domain,
            "keywords_used": domain, "source": "sample",
            "note": "Configure ADZUNA_APP_ID and ADZUNA_APP_KEY in .env for real-time jobs."}


def _it_jobs(domain):
    return [
        {"id":"it1","title":f"{domain.title()} Engineer","company":"TechCorp","location":"Remote / Bangalore","description":f"Build scalable {domain} solutions with modern tech.","full_description":f"Full role for {domain} engineer.","salary_display":"$60,000–$120,000/yr","url":"https://www.linkedin.com/jobs","contract_type":"Full-time","posted_at":"2 days ago","category":"IT","source":"sample"},
        {"id":"it2","title":"Senior Software Developer","company":"InnovateTech","location":"Hyderabad / Remote","description":"Design and build high-performance applications with ownership over critical systems.","full_description":"Senior role with cross-functional collaboration.","salary_display":"$80,000–$150,000/yr","url":"https://www.indeed.com","contract_type":"Full-time","posted_at":"1 day ago","category":"IT","source":"sample"},
        {"id":"it3","title":"DevOps Engineer","company":"CloudBase","location":"Mumbai","description":"Manage CI/CD pipelines, cloud infra, and deployment automation with AWS/GCP.","full_description":"DevOps role with cloud focus.","salary_display":"$70,000–$130,000/yr","url":"https://www.naukri.com","contract_type":"Hybrid","posted_at":"3 days ago","category":"IT","source":"sample"},
        {"id":"it4","title":"Data Analyst","company":"Analytics Pro","location":"Pune","description":"Analyze business data, build dashboards, drive data-driven decisions.","full_description":"Data role with Python and SQL.","salary_display":"$50,000–$90,000/yr","url":"https://www.glassdoor.com","contract_type":"Remote","posted_at":"5 days ago","category":"IT","source":"sample"},
        {"id":"it5","title":"UI/UX Designer","company":"DesignFirst","location":"Delhi / Remote","description":"Create intuitive user experiences for web and mobile products.","full_description":"Figma-based design role.","salary_display":"$45,000–$85,000/yr","url":"https://www.linkedin.com/jobs","contract_type":"Full-time","posted_at":"1 week ago","category":"IT","source":"sample"},
    ]

def _medical_jobs():
    return [
        {"id":"med1","title":"Medical Officer","company":"City Hospital","location":"Mumbai","description":"Provide patient care, diagnosis, and treatment in a multi-specialty setting.","full_description":"Full-time medical officer.","salary_display":"$40,000–$80,000/yr","url":"https://www.naukri.com","contract_type":"Full-time","posted_at":"2 days ago","category":"Healthcare","source":"sample"},
        {"id":"med2","title":"Registered Nurse","company":"Apollo Hospitals","location":"Chennai","description":"Patient care, monitoring, and medication in ICU and wards.","full_description":"ICU nursing role.","salary_display":"$25,000–$45,000/yr","url":"https://www.linkedin.com/jobs","contract_type":"Full-time","posted_at":"1 day ago","category":"Healthcare","source":"sample"},
        {"id":"med3","title":"Clinical Research Associate","company":"PharmaResearch","location":"Hyderabad","description":"Conduct clinical trials and ensure GCP compliance.","full_description":"CRO role with travel.","salary_display":"$35,000–$60,000/yr","url":"https://www.indeed.com","contract_type":"Full-time","posted_at":"4 days ago","category":"Healthcare","source":"sample"},
        {"id":"med4","title":"Pharmacist","company":"MedPlus","location":"Bangalore","description":"Dispense medications, counsel patients, manage pharmacy inventory.","full_description":"Retail pharmacy role.","salary_display":"$20,000–$40,000/yr","url":"https://www.naukri.com","contract_type":"Full-time","posted_at":"1 week ago","category":"Healthcare","source":"sample"},
    ]

def _law_jobs():
    return [
        {"id":"law1","title":"Associate Lawyer","company":"Trilegal","location":"Delhi","description":"Handle corporate litigation, contracts, and legal research.","full_description":"Law firm associate.","salary_display":"$30,000–$70,000/yr","url":"https://www.linkedin.com/jobs","contract_type":"Full-time","posted_at":"3 days ago","category":"Legal","source":"sample"},
        {"id":"law2","title":"Legal Counsel","company":"Infosys","location":"Bangalore","description":"In-house legal counsel managing contracts, compliance, and IP.","full_description":"In-house tech company role.","salary_display":"$50,000–$90,000/yr","url":"https://www.naukri.com","contract_type":"Full-time","posted_at":"5 days ago","category":"Legal","source":"sample"},
        {"id":"law3","title":"Compliance Officer","company":"HDFC Bank","location":"Mumbai","description":"Ensure regulatory compliance, manage legal risk, audit processes.","full_description":"Banking compliance role.","salary_display":"$40,000–$75,000/yr","url":"https://www.indeed.com","contract_type":"Full-time","posted_at":"1 week ago","category":"Legal","source":"sample"},
    ]

def _engineering_jobs(domain):
    return [
        {"id":"eng1","title":f"{domain.title()} Engineer","company":"L&T Engineering","location":"Mumbai","description":f"Design, analyze, and optimize {domain} systems.","full_description":f"Senior {domain} role.","salary_display":"$35,000–$70,000/yr","url":"https://www.naukri.com","contract_type":"Full-time","posted_at":"2 days ago","category":"Engineering","source":"sample"},
        {"id":"eng2","title":"Project Engineer","company":"TATA Projects","location":"Delhi","description":"Manage engineering projects from planning to execution.","full_description":"PM role.","salary_display":"$40,000–$80,000/yr","url":"https://www.linkedin.com/jobs","contract_type":"Full-time","posted_at":"4 days ago","category":"Engineering","source":"sample"},
        {"id":"eng3","title":"Design Engineer","company":"Mahindra","location":"Pune","description":"Create and optimize product designs using CAD and simulation tools.","full_description":"R&D design role.","salary_display":"$30,000–$60,000/yr","url":"https://www.indeed.com","contract_type":"Full-time","posted_at":"1 week ago","category":"Engineering","source":"sample"},
    ]

def _business_jobs():
    return [
        {"id":"biz1","title":"Business Analyst","company":"McKinsey & Co","location":"Mumbai / Delhi","description":"Analyze business processes, identify improvements, present findings.","full_description":"Consulting analyst.","salary_display":"$50,000–$100,000/yr","url":"https://www.linkedin.com/jobs","contract_type":"Full-time","posted_at":"1 day ago","category":"Business","source":"sample"},
        {"id":"biz2","title":"Financial Analyst","company":"ICICI Bank","location":"Mumbai","description":"Analyze financial data, prepare reports, support investment decisions.","full_description":"Finance analyst.","salary_display":"$40,000–$80,000/yr","url":"https://www.naukri.com","contract_type":"Full-time","posted_at":"3 days ago","category":"Finance","source":"sample"},
        {"id":"biz3","title":"Marketing Manager","company":"Unilever","location":"Gurgaon","description":"Lead brand strategy, campaigns, and market research.","full_description":"Brand leadership.","salary_display":"$45,000–$85,000/yr","url":"https://www.indeed.com","contract_type":"Full-time","posted_at":"5 days ago","category":"Marketing","source":"sample"},
    ]

def _creative_jobs():
    return [
        {"id":"cre1","title":"Senior UI/UX Designer","company":"Razorpay","location":"Bangalore / Remote","description":"Design intuitive interfaces for fintech products. Figma required.","full_description":"Product design.","salary_display":"$40,000–$80,000/yr","url":"https://www.linkedin.com/jobs","contract_type":"Remote","posted_at":"2 days ago","category":"Design","source":"sample"},
        {"id":"cre2","title":"Content Strategist","company":"Zomato","location":"Delhi","description":"Plan and execute content across digital channels.","full_description":"Content strategy.","salary_display":"$25,000–$50,000/yr","url":"https://www.naukri.com","contract_type":"Hybrid","posted_at":"4 days ago","category":"Content","source":"sample"},
        {"id":"cre3","title":"Motion Graphics Designer","company":"Byju's","location":"Bangalore","description":"Create animations and video content for educational platform.","full_description":"Animation design.","salary_display":"$20,000–$45,000/yr","url":"https://www.indeed.com","contract_type":"Full-time","posted_at":"1 week ago","category":"Design","source":"sample"},
    ]

def _government_jobs():
    return [
        {"id":"gov1","title":"UPSC Civil Services (IAS/IPS/IFS)","company":"Government of India","location":"All India","description":"Prestigious civil services — administer districts, policies, and public services.","full_description":"Apply via UPSC official website.","salary_display":"Pay Level 10-17 (₹56,100+)","url":"https://upsc.gov.in","contract_type":"Government","posted_at":"Annual notification","category":"Government","source":"sample"},
        {"id":"gov2","title":"SSC CGL (Combined Graduate Level)","company":"Staff Selection Commission","location":"All India","description":"Group B and C posts in central government departments.","full_description":"Apply via SSC website.","salary_display":"Pay Level 4-8 (₹25,500+)","url":"https://ssc.nic.in","contract_type":"Government","posted_at":"Annual notification","category":"Government","source":"sample"},
        {"id":"gov3","title":"Bank PO (IBPS/SBI)","company":"IBPS / State Bank of India","location":"All India","description":"Probationary Officer in nationalized banks.","full_description":"Apply via IBPS or SBI website.","salary_display":"₹36,000–₹63,840/month","url":"https://ibps.in","contract_type":"Government","posted_at":"Annual notification","category":"Banking","source":"sample"},
    ]
