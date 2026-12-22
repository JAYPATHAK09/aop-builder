import json
import sys
from pathlib import Path
from functools import wraps
from django.conf import settings
from django.contrib.auth import login, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import AuthenticationForm, UserCreationForm
from django.contrib.auth.models import User
from django.db import transaction
from django.http import Http404, HttpResponse, JsonResponse
from django.middleware.csrf import get_token
from django.shortcuts import get_object_or_404, render, redirect
from django.utils.cache import add_never_cache_headers
from django.utils.html import escape
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_POST, require_GET, require_http_methods
from .models import Company,Member,Plan,Revision

sys.path.insert(0,str(settings.BASE.parent/"server"))
from app import validate, PUBLIC

def company_access(view):
    @wraps(view)
    def wrapped(request,company,**kwargs):
        if not request.user.is_authenticated:
            return JsonResponse({"error":"Sign in again to continue."},status=401) if "/api/" in request.path else redirect("/login")
        member=get_object_or_404(Member.objects.select_related("company"),company_id=company,user=request.user)
        result=view(request,member,**kwargs)
        add_never_cache_headers(result)
        return result
    return wrapped

@never_cache
@require_http_methods(["GET","POST"])
def signin(request):
    form=AuthenticationForm(request,data=request.POST if request.method=="POST" else None)
    if request.method=="POST" and form.is_valid():
        login(request,form.get_user())
        return redirect("/team")
    return render(request,"login.html",{"form":form})

@never_cache
@require_http_methods(["GET","POST"])
def signup(request):
    form=UserCreationForm(request.POST if request.method=="POST" else None)
    if request.method=="POST" and form.is_valid():
        user=form.save()
        login(request,user)
        return redirect("/team")
    return render(request,"login.html",{"form":form,"signup":True})

@require_POST
def signout(request):
    logout(request)
    return redirect("/login")

@never_cache
@login_required
@require_GET
def home(request):
    return render(request,"home.html",{"members":request.user.member_set.select_related("company").order_by("company__name")})

@login_required
@require_POST
@transaction.atomic
def company_create(request):
    name=request.POST.get("name","").strip()
    if not 1<=len(name)<=120:
        return HttpResponse("Enter a company name of 1 to 120 characters.",status=400)
    company=Company.objects.create(name=name)
    Member.objects.create(company=company,user=request.user,role="owner")
    return redirect(f"/w/{company.pk}/workspace")

@require_http_methods(["GET","POST"])
@company_access
@transaction.atomic
def team(request,member):
    error=""
    if request.method=="POST":
        Company.objects.select_for_update().get(pk=member.company_id)
        if not Member.objects.filter(pk=member.pk,role="owner").exists():
            return HttpResponse("Owner access required.",status=403)
        role=request.POST.get("role")
        target=User.objects.filter(username=request.POST.get("username","")).first()
        if target is None or role not in ("editor","viewer","remove"):
            error="Check the registered username and selected role."
        elif Member.objects.filter(company=member.company,user=target,role="owner").exists():
            error="The owner's membership is managed separately."
        elif role=="remove":
            Member.objects.filter(company=member.company,user=target).delete()
        else:
            Member.objects.update_or_create(company=member.company,user=target,defaults={"role":role})
        if not error:
            return redirect(request.path)
    return render(request,"team.html",{"member":member,"members":member.company.member_set.select_related("user").order_by("user__username"),"error":error})

@require_GET
@company_access
def workspace(request,member):
    html=PUBLIC.read_text()
    base=f"/w/{member.company_id}"
    tags=f'<meta name="plan-storage" content="server"><meta name="workspace-path" content="{base}"><meta name="csrf-token" content="{get_token(request)}"><meta name="workspace-role" content="{member.role}">'
    html=html.replace("<title>",tags+"<title>",1)
    html=html.replace('<span id="storageMode">Founder workspace</span>',f'<div class="companybar"><a href="/team">Companies</a> · <a href="{base}/team">{escape(member.company.name)} team</a> · <span id="storageMode"></span></div>')
    return HttpResponse(html)

@require_GET
@company_access
def plans(request,member):
    rows=Plan.objects.filter(company=member.company).order_by("-modified").values("key","name","revision")
    return JsonResponse([{"id":r["key"],"name":r["name"],"revision":r["revision"]} for r in rows],safe=False)

@require_GET
@company_access
def revision(request,member,key,rev):
    entry=get_object_or_404(Revision,plan__company=member.company,plan__key=key,number=rev)
    return JsonResponse(entry.payload)

@require_POST
@company_access
def save(request,member,key):
    if member.role=="viewer":
        return JsonResponse({"error":"Your role allows viewing saved revisions."},status=403)
    if request.content_type!="application/json":
        return JsonResponse({"error":"Expected JSON."},status=415)
    try:
        data=json.loads(request.body)
        json.dumps(data,allow_nan=False)
        expected=data["expected"]
        payload=data["plan"]
        if type(expected) is not int or expected<0 or not validate(payload) or len(payload["name"])>200:
            raise ValueError()
    except (KeyError,TypeError,ValueError,OverflowError,RecursionError):
        return JsonResponse({"error":"Check the plan fields and company name."},status=422)
    with transaction.atomic():
        # Serialize first saves as well as later edits for this company.
        Company.objects.select_for_update().get(pk=member.company_id)
        if not Member.objects.filter(pk=member.pk,role__in=["editor","owner"]).exists():
            return JsonResponse({"error":"Editing access has changed."},status=403)
        plan=Plan.objects.filter(company=member.company,key=key).first()
        current=plan.revision if plan else 0
        if expected!=current:
            return JsonResponse({"error":"A newer revision exists. Reopen the latest revision or save as a new plan."},status=409)
        if plan is None:
            plan=Plan(company=member.company,key=key)
        plan.name=payload["name"]
        plan.revision=current+1
        plan.save()
        Revision.objects.create(plan=plan,number=plan.revision,payload=payload,author=request.user)
    return JsonResponse({"revision":plan.revision},status=201)
