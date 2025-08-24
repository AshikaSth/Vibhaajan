from rest_framework import serializers
from .models import *
from member.serializers import *
from member.serializers import GroupMemberReadOnlySerializer

class WritableExpensePayerSerializer(serializers.Serializer):
    member = serializers.UUIDField()
    amount_paid = serializers.DecimalField(max_digits=10, decimal_places=2)

class ExpensePayerReadOnlySerializer(serializers.ModelSerializer):
    member = GroupMemberReadOnlySerializer(read_only=True)
    class Meta:
        model = ExpensePayer
        fields = ['id', 'member', 'amount_paid']