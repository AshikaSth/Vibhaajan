from rest_framework.routers import DefaultRouter
from .views import *



router = DefaultRouter()
router.register(r'', ExpensePayerViewSet, basename='expense_payer')

urlpatterns = router.urls