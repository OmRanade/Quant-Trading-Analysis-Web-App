import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
JWT_SECRET = os.getenv("JWT_SECRET")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

if not all([MONGO_URI, JWT_SECRET, OPENROUTER_API_KEY]):
    raise Exception("Missing environment variables")