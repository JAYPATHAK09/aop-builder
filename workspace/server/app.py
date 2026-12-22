"""Run the single-user local AOP workspace with Python 3.9+."""
import argparse
import json
import math
import re
from contextlib import closing
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

import versions

PUBLIC = Path(__file__).resolve().parents[1] / "public" / "founder-plan.html"
CURRENCIES = {"INR", "USD", "EUR", "GBP", "AED", "CAD", "AUD", "JPY"}
SECTORS = {"Hospitality":365, "D2C commerce":None, "Industrial manufacturing":None,
           "Distribution":None, "B2B services":366, "Education":None, "Retail":None,
           "Agro-processing":1, "Infrastructure / EPC":None, "Healthcare":366, "SaaS":12}

def number(value):
    return type(value) in (float, int) and 0 <= value <= 1e100

def validate(plan):
    if not isinstance(plan, dict) or plan.get("version") != 1:
        return False
    if plan.get("region") not in ("India","Global") or plan.get("currency") not in CURRENCIES:
        return False
    if not all(isinstance(plan.get(k), str) for k in ("name","owner","action")):
        return False
    if not all(type(plan.get(k)) is int and lo <= plan[k] <= hi for k,lo,hi in (("start",1,12),("year",100,9999))):
        return False
    if not number(plan.get("target")) or not isinstance(plan.get("actuals"),dict) or not all(number(v) for v in plan["actuals"].values()):
        return False
    budget = plan.get("budget", {})
    if not isinstance(budget,dict) or not all(number(v) for v in budget.values()):
        return False
    if "diligence" in plan:
        d = plan["diligence"]
        keys = {"ledgerRevenue","supportedRevenue","reportedEbitda","adjustment","debt","cash"}
        if not isinstance(d, dict) or not all(isinstance(d.get(k,""), str) for k in ("period","owner","note")):
            return False
        evidence = d.get("records", {})
        if not isinstance(evidence,dict) or not set(evidence) <= keys:
            return False
        for row in evidence.values():
            if not isinstance(row,dict) or not isinstance(row.get("source",""),str):
                return False
            value = row.get("amount",0)
            if type(value) not in (int,float) or not -1e100 <= value <= 1e100:
                return False
    units = plan.get("units")
    if not isinstance(units,list) or not 1 <= len(units) <= 100:
        return False
    return all(isinstance(u,dict) and isinstance(u.get("name"),str) and u.get("sector") in SECTORS
               and all(number(u.get(k)) for k in ("a","b","c"))
               and (SECTORS[u["sector"]] is None or u["b"] <= SECTORS[u["sector"]]) for u in units)

class Handler(BaseHTTPRequestHandler):
    def respond(self, status, value, mime="application/json"):
        raw = value if isinstance(value, bytes) else json.dumps(value, allow_nan=False).encode()
        self.send_response(status)
        for header, val in (("Content-Type",mime),("Cache-Control","no-store"),("Content-Length",str(len(raw))),("X-Content-Type-Options","nosniff")):
            self.send_header(header,val)
        self.end_headers()
        self.wfile.write(raw)

    def local_host(self):
        return self.headers.get("Host") in {f"localhost:{self.server.server_port}", f"127.0.0.1:{self.server.server_port}"}

    def do_GET(self):
        if not self.local_host():
            return self.respond(403,{"error":"Local workspace only"})
        path = urlsplit(self.path).path
        if path in ("/","/founder-plan.html"):
            html = PUBLIC.read_bytes().replace(b"<title>", b'<meta name="plan-storage" content="server"><title>', 1)
            return self.respond(200,html,"text/html; charset=utf-8")
        if path == "/api/plans":
            with closing(versions.connection(self.server.db)) as db:
                rows=db.execute("""SELECT s.plan,s.revision,s.payload FROM snapshots s WHERE org='local'
                  AND revision=(SELECT MAX(t.revision) FROM snapshots t WHERE t.org=s.org AND t.plan=s.plan)
                  ORDER BY s.rowid DESC""").fetchall()
            return self.respond(200,[{"id":k,"revision":v,"name":json.loads(p)["name"]} for k,v,p in rows])
        match = re.fullmatch(r"/api/plans/([a-f0-9-]{36})/([1-9][0-9]{0,8})",path)
        if match:
            try:
                return self.respond(200,versions.read(self.server.db,"local",match[1],int(match[2])))
            except KeyError:
                pass
        self.respond(404,{"error":"Unknown resource"})

    def do_POST(self):
        if not self.local_host() or self.headers.get("Origin") != "http://"+self.headers["Host"]:
            return self.respond(403,{"error":"Open your local workspace to save"})
        match=re.fullmatch(r"/api/plans/([a-f0-9-]{36})",self.path)
        if not match:
            return self.respond(404,{"error":"Unknown plan route"})
        try:
            length=int(self.headers.get("Content-Length","0"))
            if not 0 < length <= 1000000 or self.headers.get_content_type() != "application/json":
                return self.respond(400,{"error":"Invalid request"})
            body=json.loads(self.rfile.read(length))
            rev=body["expected"]
            if type(rev) is not int or rev<0 or not validate(body["plan"]):
                return self.respond(422,{"error":"Check the planning inputs"})
        except (ValueError,TypeError,KeyError,OverflowError):
            return self.respond(400,{"error":"Invalid plan"})
        try:
            new=versions.append(self.server.db,"local",match[1],rev,body["plan"])
            self.respond(201,{"revision":new})
        except ValueError:
            self.respond(409,{"error":"A newer revision exists. Reopen the latest revision or save as a new plan."})

if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--port",type=int,default=8765)
    parser.add_argument("--db",type=Path,default=Path.home()/".aop-studio"/"plans.sqlite")
    args=parser.parse_args()
    args.db.parent.mkdir(exist_ok=True,parents=True)
    versions.initialize(args.db)
    server=ThreadingHTTPServer(("127.0.0.1",args.port),Handler)
    server.db=args.db
    print(f"AOP Studio is ready at http://localhost:{server.server_port}",flush=True)
    server.serve_forever()
