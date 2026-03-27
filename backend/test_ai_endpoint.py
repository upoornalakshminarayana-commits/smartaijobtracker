import requests
import json

url = "http://localhost:8000/ai/job-match"
payload = {
    "resume_text": "Software Engineer with 5 years of experience in React and Node.js.",
    "job_description": "Looking for a Senior Frontend Developer with 10 years of experience in Vue.js and Python."
}
headers = {"Content-Type": "application/json"}

try:
    response = requests.post(url, json=payload, headers=headers)
    print(f"Status Code: {response.status_code}")
    print("Response Body:")
    print(json.dumps(response.json(), indent=2))
except Exception as e:
    print(f"Error: {e}")
