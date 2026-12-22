import uuid
from concurrent.futures import ThreadPoolExecutor
from django.contrib.auth.models import User
from django.db import connections
from django.test import Client,TransactionTestCase
from .models import Company,Member,Revision

class WorkspaceTests(TransactionTestCase):
    def setUp(self):
        self.owner=User.objects.create_user("owner")
        self.other=User.objects.create_user("other")
        self.viewer=User.objects.create_user("viewer")
        self.a=Company.objects.create(name="Company A")
        self.b=Company.objects.create(name="Company B")
        for c,u,r in [(self.a,self.owner,"owner"),(self.a,self.viewer,"viewer"),(self.b,self.other,"owner")]:
            Member.objects.create(company=c,user=u,role=r)
        self.base=f"/w/{self.a.pk}"
        self.key=uuid.uuid4()
        self.plan={"version":1,"name":"Hotel","region":"India","currency":"INR","year":2027,"start":4,"target":3000,"actuals":{},"owner":"","action":"","units":[{"name":"Rooms","sector":"Hospitality","a":2,"b":25,"c":30}]}
        self.client.force_login(self.owner)

    def write(self,client,n=0):
        return client.post(f"{self.base}/api/plans/{self.key}",{"expected":n,"plan":self.plan},content_type="application/json")

    def test_revisions_and_audit(self):
        self.assertEqual(self.write(self.client).status_code,201)
        self.plan["name"]="Updated hotel"
        self.assertEqual(self.write(self.client,1).status_code,201)
        self.assertEqual(self.client.get(f"{self.base}/api/plans/{self.key}/1").json()["name"],"Hotel")
        self.assertEqual(self.write(self.client,1).status_code,409)
        self.assertEqual(Revision.objects.count(),2)
        self.assertEqual(Revision.objects.first().author,self.owner)

    def test_other_company(self):
        self.write(self.client)
        self.client.force_login(self.other)
        for end in ["/api/plans",f"/api/plans/{self.key}/1","/team","/"]:
            self.assertEqual(self.client.get(self.base+end).status_code,404)
        self.assertEqual(self.write(self.client).status_code,404)
        self.assertEqual(self.client.get(f"/w/{self.b.pk}/api/plans").json(),[])

    def test_roles_and_revocation(self):
        editor=Client()
        editor.force_login(self.viewer)
        self.assertEqual(self.write(editor).status_code,403)
        self.assertEqual(editor.post(self.base+"/team",{"username":"viewer","role":"editor"}).status_code,403)
        self.client.post(self.base+"/team",{"username":"viewer","role":"editor"})
        self.assertEqual(self.write(editor).status_code,201)
        self.client.post(self.base+"/team",{"username":"viewer","role":"remove"})
        self.assertEqual(editor.get(self.base+"/api/plans").status_code,404)

    def test_login_logout_and_csrf(self):
        c=Client(enforce_csrf_checks=True)
        self.assertEqual(c.get(self.base+"/api/plans").status_code,401)
        c.force_login(self.owner)
        c.get(self.base+"/")
        self.assertEqual(self.write(c).status_code,403)
        token=c.cookies["csrftoken"].value
        self.assertEqual(c.post("/logout",HTTP_X_CSRFTOKEN=token).status_code,302)
        self.assertEqual(c.get(self.base+"/api/plans").status_code,401)

    def test_parallel_first_save(self):
        if connections["default"].vendor != "postgresql":
            self.skipTest("Exercises PostgreSQL row locking")
        clients=[Client(),Client()]
        for c in clients:c.force_login(self.owner)
        def send(c):
            try:return self.write(c).status_code
            finally:connections.close_all()
        with ThreadPoolExecutor(max_workers=2) as pool:
            self.assertEqual(sorted(pool.map(send,clients)),[201,409])
