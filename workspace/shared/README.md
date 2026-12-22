# Shared company workspaces
## Run on a Mac
Extract the entire ZIP. In Terminal, from the extracted AOP_Studio folder, run:

    sh Start-AOP-Studio.command

This requires Python 3.10 or later and network access to PyPI on first installation. Open http://localhost:8765/signup. Create an account and company. The local edition keeps its SQLite database and session signing key in ~/.aop-shared. Keep this folder private. The earlier single-user launcher remains available through server/app.py.

## Work with a second user
On the running server, register a second username using another browser profile. In the owner's workspace open the company team link. Enter the registered username and select Viewer or Editor. The second user can now open the company from Your companies. Viewers can explore assumptions and download a copy, while writes to shared revisions require Editor or Owner access. Owners can remove a membership. Anyone with an account can create a separate company. Workspace routes identify the company explicitly so opening a different company in another tab does not change the first tab's scope.

## Carry an existing plan forward
Use Download JSON in the original founder workspace. In the destination company choose Plan settings, Import JSON, then Save revision. This is an explicit import into the selected company. Historic single-user SQLite or IndexedDB revision chains stay in their original storage.

## PostgreSQL staging
Set DATABASE_URL in the server environment to the connection string for the intended PostgreSQL database. Use a separate database for this service, provision migration permissions, and run shared/manage.py migrate. Remote connections require SSL. Set AOP_SECRET_KEY through the cloud secret manager, AOP_HOSTS to the approved domain and AOP_HTTPS=1 behind HTTPS. Set AOP_TRUST_PROXY=1 only where a trusted ingress overwrites X-Forwarded-Proto. For a WSGI host, from shared/ run gunicorn --bind 0.0.0.0:8000 --workers 2 --threads 8 wsgi:application. Size total database connections across workers and replicas. CLI migrations and the web process must read the same configuration. This bundle includes a loopback development launcher and a WSGI service, independent of the original Next.js generator.
 
## Regression checks
From shared/ run python manage.py test studio. Use a disposable PostgreSQL instance and a test role with permission to create a temporary database to exercise the simultaneous first-save case. Tests cover author and revision history, organisation membership, read/write roles, revocation, session and CSRF handling, and stale writes. Authorization currently runs in the application. PostgreSQL RLS, an external identity provider, abuse controls for public registration, reset/verification email, regional private cloud access and production monitoring are later release requirements.

## Release scope
The existing AOP Vercel deployment and GitHub main still identify different commits. This download is an isolated shared-workspace implementation. Reconcile the deployed generator source and run export regression tests before combining the releases. The 1,000-request exercise used synthetic data and one authenticated read endpoint on local PostgreSQL. Longer mixed loads and the asynchronous generation workload still need staging verification.
