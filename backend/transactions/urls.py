from os import path
from rest_framework.routers import DefaultRouter
from .views import *



router = DefaultRouter()
router.register(r'', TransactionViewSet, basename='transaction')

urlpatterns = router.urls