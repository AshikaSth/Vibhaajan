from rest_framework import viewsets, permissions
from rest_framework.permissions import *
from .models import *
from .serializers import *

class ExpensePayerViewSet(viewsets.ModelViewSet):
    queryset = ExpensePayer.objects.all()
    serializer_class = ExpensePayerReadOnlySerializer
    permission_classes = [IsAuthenticated]