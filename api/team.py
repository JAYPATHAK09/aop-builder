"""Vercel WSGI entry point for the company workspace."""
import os
import sys
from pathlib import Path
from urllib.parse import parse_qs
from django.core.wsgi import get_wsgi_application
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "workspace" / "shared"))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "settings")
os.environ.setdefault("AOP_STATE_DIR", "/tmp/aop-state")
os.environ.setdefault("AOP_HOSTS", "aop-builder-three.vercel.app,.vercel.app")
os.environ.setdefault("AOP_HTTPS", "1")
if os.getenv("AOP_DATABASE_URL"):
    os.environ["DATABASE_URL"] = os.environ["AOP_DATABASE_URL"]
enabled = bool(os.environ.get("AOP_DATABASE_URL") and os.environ.get("AOP_SECRET_KEY"))
application = get_wsgi_application() if enabled else None

def app(environ, start_response):
    if application is None:
        start_response("503 Service Unavailable", [("Content-Type","text/plain")])
        return [b"Company accounts are awaiting hosting configuration. The personal workspace is available at /studio.html."]
    path = parse_qs(environ.get("QUERY_STRING","")).get("entry",[""])[0]
    environ["PATH_INFO"] = "/" + path.lstrip("/")
    environ["wsgi.url_scheme"] = "https"
    return application(environ, start_response)
