
from django.db.models import Sum
from rest_framework.exceptions import ValidationError
from member.models import GroupMember
from transactions.utils import *

def update_group_settlement_status(group):
    balances = calculate_member_balances_with_transactions(group.id)
    all_settled = all(Decimal(str(amount)) == Decimal('0.00') for amount in balances.values())

    if group.is_settled != all_settled:
        group.is_settled = all_settled
        group.save(update_fields=['is_settled'])
      

def ensure_group_is_settled(group, action_name):
    if not getattr(group, "is_settled", False):
        raise ValidationError(
            {"error": f"You can't {action_name} a group before it is settled."}
        )
