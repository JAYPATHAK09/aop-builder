import uuid
from django.db import models
from django.contrib.auth.models import User

class Company(models.Model):
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    name=models.CharField(max_length=120)

class Member(models.Model):
    company=models.ForeignKey(Company,on_delete=models.CASCADE)
    user=models.ForeignKey(User,on_delete=models.CASCADE)
    role=models.CharField(max_length=8,choices=[(v,v) for v in ("owner","editor","viewer")])
    class Meta:
        unique_together=(("company","user"),)

class Plan(models.Model):
    company=models.ForeignKey(Company,on_delete=models.CASCADE)
    key=models.UUIDField()
    name=models.CharField(max_length=200)
    revision=models.PositiveIntegerField(default=0)
    modified=models.DateTimeField(auto_now=True)
    class Meta:
        unique_together=(("company","key"),)

class Revision(models.Model):
    plan=models.ForeignKey(Plan,on_delete=models.CASCADE,related_name="revisions")
    number=models.PositiveIntegerField()
    payload=models.JSONField()
    author=models.ForeignKey(User,on_delete=models.PROTECT)
    created=models.DateTimeField(auto_now_add=True)
    class Meta:
        unique_together=(("plan","number"),)
