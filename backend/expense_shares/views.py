from rest_framework import viewsets, permissions
from rest_framework.permissions import *
from .models import *
from .serializers import *

class ExpenseShareViewSet(viewsets.ModelViewSet):
    queryset = ExpenseShare.objects.all()
    serializer_class = ExpenseShareReadOnlySerializer
    permission_classes = [IsAuthenticated]