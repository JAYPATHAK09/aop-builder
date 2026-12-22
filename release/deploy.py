"""Build the AOP generator and workspace from the verified Vercel baseline and Git overlays."""
import argparse
import base64
import json
import os
import subprocess
import urllib.request
from pathlib import Path
from urllib.parse import urlencode

ROOT = Path(__file__).resolve().parents[1]
PROJECT = 'prj_hqde6JtgLcFSnY18Ip42kNqpCK8q'
TEAM = 'team_oprwupv2CjdUaGHo2CTF6eze'

def files():
    base = json.loads((ROOT / 'release/base-files.json').read_text())
    inputs = {item['file']: item for item in base}
    for name in json.loads((ROOT / 'release/overlay.json').read_text()):
        source = (ROOT / name).resolve()
        if ROOT not in source.parents:
            raise ValueError('Source must be in the repository')
        inputs[name] = {'file':name, 'encoding':'base64','data':base64.b64encode(source.read_bytes()).decode()}
    return list(inputs.values())

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--production',action='store_true')
    cli.add_argument('--check',action='store_true',help='Check release inputs without contacting Vercel')
    args=cli.parse_args()
    sources=files()
    if args.check:
        print(f'{len(sources)} release inputs validated')
        return
    sha=subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()
    body={'name':'aop-builder','project':PROJECT,'files':sources,'projectSettings':{'framework':'nextjs'},'meta':{'releaseCommit':sha}}
    if args.production:
        body['target']='production'
    request=urllib.request.Request('https://api.vercel.com/v13/deployments?'+urlencode({'teamId':TEAM}),data=json.dumps(body).encode(),headers={'Authorization':'Bearer '+os.environ['VERCEL_TOKEN'],'Content-Type':'application/json'})
    with urllib.request.urlopen(request,timeout=90) as response:
        deployment=json.load(response)
    print(deployment['id'], 'https://'+deployment['url'])
if __name__=='__main__':
    main()
