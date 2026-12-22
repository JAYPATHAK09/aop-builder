#!/bin/sh
set -eu
cd "$(dirname "$0")"
python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3,10) else "AOP Studio needs Python 3.10 or newer.")'
if [ ! -x .venv/bin/python ]; then python3 -m venv .venv; fi
.venv/bin/python -m pip install --disable-pip-version-check -r shared/requirements.txt
.venv/bin/python shared/manage.py migrate --noinput
echo 'Open http://localhost:8765/signup to create your account.'
exec .venv/bin/python shared/manage.py runserver 127.0.0.1:8765 --noreload
