from rest_framework import serializers
from .models import *
from .utils import get_who_owes_whom
class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model= Transaction
        fields= '__all__'
    
    def validate(self, data):
        payer = data['payer']
        receiver = data['receiver']
        group = data['group']
        amount = data['amount']

        if payer == receiver:
            raise serializers.ValidationError("Payer and receiver cannot be the same.")
        
        if payer.group_id != group.id or receiver.group_id != group.id:
            raise serializers.ValidationError("Both payer and receiver must be members of this group.")
        
        if amount <= 0:
            raise serializers.ValidationError("Amount must be positive.")
        
        if not Expense.objects.filter(group=group).exists():
            raise serializers.ValidationError("No expenses recorded in this group yet.")
        
        debts = get_who_owes_whom(group.id) 
        owed_amount = 0
        for debt in debts:
            if str(debt['from']['id']) == str(payer.id) and str(debt['to']['id']) == str(receiver.id):
                owed_amount = debt['amount']
                break
        
        if owed_amount <= 0:
            raise serializers.ValidationError("This member doesn't owe anything to the receiver.")
        
        if amount > owed_amount:
            raise serializers.ValidationError(
                f"Cannot pay more than owed. Owed: {owed_amount}, Attempted: {amount}"
            )

        return data
