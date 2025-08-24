# groups/utils.py
from django.db.models import Sum
from rest_framework.exceptions import ValidationError
from member.models import GroupMember
from transactions.utils import *

def update_member_settlement_status(member):
    balances = calculate_member_balances_with_transactions(member.group_id)
    net_balance = balances.get(member.id, 0)
    
    settled = abs(net_balance) < Decimal("0.01")
    if member.is_settled != settled:
        member.is_settled = settled
        member.save(update_fields=['is_settled'])
