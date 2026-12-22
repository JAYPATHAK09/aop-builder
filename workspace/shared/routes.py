from django.urls import path
from studio import views as v
urlpatterns=[path("",v.home),path("team",v.home),path("login",v.signin),path("signup",v.signup),path("logout",v.signout),path("companies",v.company_create),
 path("w/<uuid:company>",v.workspace),path("w/<uuid:company>/",v.workspace),path("w/<uuid:company>/workspace",v.workspace),path("w/<uuid:company>/team",v.team),path("w/<uuid:company>/api/plans",v.plans),
 path("w/<uuid:company>/api/plans/<uuid:key>",v.save),path("w/<uuid:company>/api/plans/<uuid:key>/<int:rev>",v.revision)]
