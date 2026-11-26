
from datetime import datetime
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.issue import Issue


def sync_github_issues(
    db: Session,
    owner: str,
    repo: str,
    github_issues: list[dict],
):
    repository_name = f"{owner}/{repo}"

    created_count = 0
    updated_count = 0

    try:
        for github_issue in github_issues:

            github_id = github_issue["id"]

            # Check whether this GitHub issue already exists.
            statement = select(Issue).where(
                Issue.github_issue_id == github_id
            )

            existing_issue = db.scalar(statement)

            # Extract GitHub labels.
            labels = [
                label["name"]
                for label in github_issue.get("labels", [])
            ]

            # GitHub issue descriptions can be null.
            body = github_issue.get("body") or ""

            if existing_issue:
                # Update the existing imported issue.
                existing_issue.title = github_issue["title"]
                existing_issue.body = body
                existing_issue.repository = repository_name
                existing_issue.labels = labels
                existing_issue.state = github_issue["state"]
                existing_issue.github_issue_number = github_issue["number"]
                existing_issue.github_updated_at = datetime.fromisoformat(
                    github_issue["updated_at"].replace("Z", "+00:00")
                )
                updated_count += 1

            else:
                # Convert GitHub's timestamp into a Python datetime.
                created_at = datetime.fromisoformat(
                    github_issue["created_at"].replace("Z", "+00:00")
                )

                new_issue = Issue(
                    title=github_issue["title"],
                    body=body,
                    repository=repository_name,
                    labels=labels,
                    state=github_issue["state"],
                    github_issue_id=github_id,
                    github_issue_number=github_issue["number"],
                    created_at=created_at,
                    github_updated_at=datetime.fromisoformat(
                        github_issue["updated_at"].replace("Z", "+00:00")
                    ),
                )

                db.add(new_issue)
                created_count += 1

        # Save all changes in one transaction.
        db.commit()

        return {
            "repository": repository_name,
            "fetched": len(github_issues),
            "created": created_count,
            "updated": updated_count,
            "message": "GitHub issues synchronized successfully",
        }

    except Exception:
        db.rollback()
        raise
