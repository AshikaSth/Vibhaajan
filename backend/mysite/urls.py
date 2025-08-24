"""
URL configuration for mysite project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from expenses.views import group_expense_breakdown
from transactions.views import *
urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/analytics/', include("analytics.urls")),

    path('api/users/', include("users.urls")),
    path('api/groups/', include("groups.urls")),
    path('api/categories/', include('category.urls')), 
    path('api/invites/', include("invite.urls")),
    path('api/members/', include("member.urls")),
    path('api/expenses/', include('expenses.urls')), 
    path('api/expense_payers/', include('expenses.urls')),
    path('api/expense_shares/', include('expenses.urls')),
    path("api/groups/<uuid:group_id>/expenses/summary/", group_expense_breakdown),
    path("api/balances/<uuid:group_id>/", get_group_balances),
    path("api/groups/<uuid:group_id>/settlements/", who_owes_whom_view),
    path('api/user/<uuid:user_id>/balances/', user_balance_view),
    path("api/transactions/", include('transactions.urls')),
    path("api/activity_logs/", include('activity_logs.urls')),




    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),


]+ static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

