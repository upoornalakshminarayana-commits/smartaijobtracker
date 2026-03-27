import asyncio
from dotenv import load_dotenv
load_dotenv()
from services.profile_import_service import parse_linkedin_profile

async def test_linkedin():
    text = "John Doe - Senior Software Engineer at Google. Skills: Python, React, AI."
    try:
        print("Testing LinkedIn AI parsing...")
        result = await parse_linkedin_profile(text)
        print("Success!")
        print(result)
    except Exception as e:
        print(f"LinkedIn testing failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_linkedin())
