# Vercel serverless entrypoint for FastAPI.
# Vercel looks for a file named index.py that exports `app`.
# We simply re-export the FastAPI instance from main.py.
from main import app  # noqa: F401
