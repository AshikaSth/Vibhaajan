from rest_framework.routers import DefaultRouter
from .views import *



router = DefaultRouter()
router.register(r'', ExpenseShareViewSet, basename='expense_share')

urlpatterns = router.urls