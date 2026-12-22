import os
import secrets
from pathlib import Path
from urllib.parse import urlsplit, unquote

BASE = Path(__file__).resolve().parent
STATE = Path(os.getenv("AOP_STATE_DIR", str(Path.home()/".aop-shared")))
STATE.mkdir(parents=True, exist_ok=True, mode=0o700)
HTTPS = os.getenv("AOP_HTTPS", "0") == "1"
SECRET_KEY = os.getenv("AOP_SECRET_KEY")
if not SECRET_KEY:
    if HTTPS:
        raise RuntimeError("Set AOP_SECRET_KEY for hosted deployments.")
    secret_file = STATE/"session.key"
    if not secret_file.exists():
        with open(os.open(secret_file, os.O_CREAT|os.O_EXCL|os.O_WRONLY, 0o600),"w") as f:
            f.write(secrets.token_urlsafe(64))
    SECRET_KEY = secret_file.read_text()
ALLOWED_HOSTS = os.getenv("AOP_HOSTS","localhost,127.0.0.1").split(",")
ROOT_URLCONF = "routes"
INSTALLED_APPS = ["django.contrib.auth","django.contrib.contenttypes","django.contrib.sessions","studio"]
MIDDLEWARE = ["django.middleware.security.SecurityMiddleware","django.contrib.sessions.middleware.SessionMiddleware","django.middleware.csrf.CsrfViewMiddleware","django.contrib.auth.middleware.AuthenticationMiddleware","django.middleware.clickjacking.XFrameOptionsMiddleware"]
TEMPLATES = [{"BACKEND":"django.template.backends.django.DjangoTemplates","DIRS":[BASE/"templates"],"OPTIONS":{"context_processors":["django.template.context_processors.request"]}}]
DATABASES = {"default":{"ENGINE":"django.db.backends.sqlite3","NAME":STATE/"workspace.sqlite3","OPTIONS":{"transaction_mode":"IMMEDIATE","timeout":15}}}
if os.getenv("DATABASE_URL"):
    u=urlsplit(os.environ["DATABASE_URL"])
    if u.scheme not in ("postgres","postgresql"):
        raise RuntimeError("DATABASE_URL must be PostgreSQL")
    DATABASES["default"]={"ENGINE":"django.db.backends.postgresql","CONN_MAX_AGE":60,"CONN_HEALTH_CHECKS":True,"NAME":unquote(u.path.lstrip("/")),"USER":unquote(u.username or ""),"PASSWORD":unquote(u.password or ""),"HOST":u.hostname,"PORT":u.port or 5432,"OPTIONS":{"sslmode":"require" if u.hostname not in ("localhost","127.0.0.1") else "prefer","connect_timeout":10}}
SESSION_COOKIE_SECURE = CSRF_COOKIE_SECURE = HTTPS
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_AGE = 3600*8
SECURE_SSL_REDIRECT = HTTPS
if os.environ.get("AOP_TRUST_PROXY") == "1":
    SECURE_PROXY_SSL_HEADER=("HTTP_X_FORWARDED_PROTO","https")
LOGIN_URL = "/login"
DEFAULT_AUTO_FIELD="django.db.models.BigAutoField"
DATA_UPLOAD_MAX_MEMORY_SIZE=1000000
AUTH_PASSWORD_VALIDATORS=[{"NAME":"django.contrib.auth.password_validation."+n} for n in ("MinimumLengthValidator","CommonPasswordValidator","NumericPasswordValidator","UserAttributeSimilarityValidator")]
USE_TZ=True
