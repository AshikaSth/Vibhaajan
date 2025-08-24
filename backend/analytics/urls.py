# analytics/urls.py
from django.urls import path
from .views import GroupAnalyticsView

urlpatterns = [
    path("groups/<uuid:group_id>/analytics/", GroupAnalyticsView.as_view(), name="group-analytics"),
]
