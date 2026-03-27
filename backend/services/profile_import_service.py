import httpx
import json
import logging
from typing import Dict, Any, List
from ai.config import get_ai_client_and_model

logger = logging.getLogger(__name__)

async def fetch_github_profile(username: str) -> Dict[str, Any]:
    """Fetch GitHub profile information via GitHub public API."""
    url = f"https://api.github.com/users/{username}"
    # Setting an arbitrary user-agent because GitHub requires one
    headers = {"User-Agent": "Smart-AI-Job-Tracker"}
    
    async with httpx.AsyncClient() as client:
        response = await client.get(url, headers=headers)
        if response.status_code != 200:
            raise Exception(f"Failed to fetch from GitHub: {response.text}")
        return response.json()

async def fetch_github_repositories(username: str) -> List[Dict[str, Any]]:
    """Fetch user's public GitHub repositories."""
    url = f"https://api.github.com/users/{username}/repos?sort=updated&per_page=100"
    headers = {"User-Agent": "Smart-AI-Job-Tracker"}
    
    async with httpx.AsyncClient() as client:
        response = await client.get(url, headers=headers)
        if response.status_code != 200:
            raise Exception(f"Failed to fetch repositories: {response.text}")
        return response.json()

def extract_top_languages(repos: List[Dict[str, Any]]) -> List[str]:
    """Calculate the most used languages based on public repositories."""
    language_counts = {}
    for repo in repos:
        lang = repo.get("language")
        if lang:
            language_counts[lang] = language_counts.get(lang, 0) + 1
            
    # Sort by count desc
    sorted_langs = sorted(language_counts.items(), key=lambda item: item[1], reverse=True)
    return [lang[0] for lang in sorted_langs[:5]]

async def process_github_import(github_url: str) -> Dict[str, Any]:
    """Process a complete GitHub import URL or username."""
    # Extract username if URL
    username = str(github_url)
    if "github.com/" in username:
        username = username.split("github.com/")[-1].strip("/")
    
    profile_data = await fetch_github_profile(username)
    repos = await fetch_github_repositories(username)
    
    # Filter for top repos by stargazers count
    sorted_repos = sorted(repos, key=lambda x: x.get("stargazers_count", 0), reverse=True)
    top_repos = []
    
    # Extract basic projects
    for repo in sorted_repos[:5]:
        top_repos.append({
            "name": repo.get("name"),
            "description": repo.get("description", ""),
            "url": repo.get("html_url"),
            "stars": repo.get("stargazers_count", 0),
            "language": repo.get("language", "")
        })
        
    languages = extract_top_languages(repos)
    
    return {
        "profile": {
            "login": profile_data.get("login"),
            "name": profile_data.get("name"),
            "avatar_url": profile_data.get("avatar_url"),
            "bio": profile_data.get("bio"),
            "public_repos": profile_data.get("public_repos"),
            "followers": profile_data.get("followers")
        },
        "top_repositories": top_repos,
        "languages": languages
    }

async def parse_linkedin_profile(profile_text: str) -> Dict[str, Any]:
    """Parse LinkedIn resume text export or raw text using AI."""
    if not profile_text:
        raise Exception("No LinkedIn text data provided for parsing.")
        
    client, model = get_ai_client_and_model()

    prompt = f"""
You are an expert AI extraction tool. 
Analyze the following raw LinkedIn profile text or resume export and extract structured career information.

You MUST return a valid JSON object matching exactly this structure:
{{
    "name": "Full Name",
    "headline": "Current Job Title / Headline",
    "skills": ["Skill 1", "Skill 2"],
    "experience": [
        {{
            "company": "Company Name",
            "title": "Job Title",
            "date_range": "e.g., Jan 2020 - Present",
            "description": "Brief summary of role"
        }}
    ],
    "education": [
        {{
            "school": "University Name",
            "degree": "Degree and Major",
            "date_range": "e.g., 2016-2020"
        }}
    ],
    "ai_insights": {{
        "top_skills": ["Primary skill category"],
        "recommended_roles": ["Role 1", "Role 2"],
        "skill_gaps": ["Area that could be improved"]
    }}
}}

Raw LinkedIn Text:
{profile_text}
"""
    try:
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a JSON profile extractor. Only respond with valid raw JSON object, without markdown blocks."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=2000,
            temperature=0.3
        )
        
        json_output = response.choices[0].message.content.strip()
        if json_output.startswith("```json"):
            json_output = json_output.replace("```json", "").replace("```", "").strip()
        elif json_output.startswith("```"):
            json_output = json_output.replace("```", "").strip()
            
        return json.loads(json_output)
    except Exception as e:
        logger.error(f"Failed to parse LinkedIn with AI: {e}")
        raise Exception(f"AI Parsing Failed: {str(e)}")
