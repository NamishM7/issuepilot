import os 
from pathlib import Path
import httpx
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_DIR / ".env")

GITHUB_API_URL = "https://api.github.com"

def fetch_github_issues(
        owner:str,
        repo:str,
        state:str="all",
        per_page:int=30,
        page:int=1,
):
    token=os.getenv("GITHUB_TOKEN")
    if not token:
        raise ValueError("GITHUB_TOKEN is not configured in backend/.env")

    headers = {
        "Accept": "application/vnd.github+json",
        "Authorization": f"Bearer {token}",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    url = f"{GITHUB_API_URL}/repos/{owner}/{repo}/issues"

    params = {
        "state": state,
        "per_page": per_page,
        "page": page,
    }

    with httpx.Client(timeout=20.0) as client:
        response = client.get(url, headers=headers, params=params)
        response.raise_for_status()

    github_items = response.json()

    # GitHub's Issues API also returns pull requests.
    # Keep only actual issues.
    issues = [
        item for item in github_items
        if "pull_request" not in item
    ]

    return issues



def fetch_all_github_issues(
    owner: str,
    repo: str,
    state: str = "all",
):
    token = os.getenv("GITHUB_TOKEN")

    if not token:
        raise ValueError("GITHUB_TOKEN is not configured in backend/.env")

    headers = {
        "Accept": "application/vnd.github+json",
        "Authorization": f"Bearer {token}",
        "X-GitHub-Api-Version": "2022-11-28",
    }

    url = f"{GITHUB_API_URL}/repos/{owner}/{repo}/issues"

    all_issues = []
    page = 1
    per_page = 100

    with httpx.Client(timeout=30.0) as client:

        while True:
            params = {
                "state": state,
                "per_page": per_page,
                "page": page,
            }

            response = client.get(
                url,
                headers=headers,
                params=params,
            )

            response.raise_for_status()

            github_items = response.json()

            # Stop when GitHub has no more results.
            if not github_items:
                break

            # Exclude pull requests.
            actual_issues = [
                item for item in github_items
                if "pull_request" not in item
            ]

            all_issues.extend(actual_issues)

            # Use raw GitHub response length here.
            # Pull requests must not affect pagination.
            if len(github_items) < per_page:
                break

            page += 1

    return all_issues
