import asyncio
from services.profile_import_service import process_github_import

async def test_github():
    username = "octocat"
    try:
        print(f"Testing GitHub import for: {username}")
        result = await process_github_import(username)
        print("Success! Data extracted:")
        print(f"Name: {result['profile']['name']}")
        print(f"Bio: {result['profile']['bio']}")
        print(f"Top 5 Repos: {[repo['name'] for repo in result['top_repositories']]}")
        print(f"Top Languages: {result['languages']}")
    except Exception as e:
        print(f"GitHub testing failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_github())
