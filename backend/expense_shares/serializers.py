from rest_framework import serializers
from .models import *
from member.serializers import *
from member.serializers import GroupMemberReadOnlySerializer

class WritableExpenseShareSerializer(serializers.Serializer):
    member = serializers.UUIDField()
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)
    percentage = serializers.DecimalField(max_digits=5, decimal_places=2, required=False)


class ExpenseShareReadOnlySerializer(serializers.ModelSerializer):
    member = GroupMemberReadOnlySerializer(read_only=True)
    class Meta:
        model = ExpenseShare
        fields = ['id', 'member', 'amount_owed']
