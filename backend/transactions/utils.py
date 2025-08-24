
from typing import Any, Dict, List
from django.db.models import Sum
from collections import defaultdict
from decimal import Decimal
from expenses.models import *
from expense_shares.models import *
from expense_payers.models import *
from member.models import GroupMember
from .models import Transaction
from django.db import transaction
from django.core.exceptions import ObjectDoesNotExist
from users.models import CustomUser
from decimal import Decimal
from django.core.exceptions import ObjectDoesNotExist
from users.models import CustomUser
from member.models import GroupMember
def calculate_member_balances(group_id):
    member_balances = defaultdict(lambda: Decimal('0.00'))

    payers = ExpensePayer.objects.filter(expense__group_id = group_id)
    for payer in payers:
        member_balances[payer.member_id] +=payer.amount_paid

    shares = ExpenseShare.objects.filter(expense__group_id = group_id)
    for share in shares:
        member_balances[share.member_id] -= share.amount_owed

    return dict(member_balances)

def get_balances_with_usernames(group_id):
    balances = calculate_member_balances_with_transactions(group_id)

    members = GroupMember.objects.filter(group_id=group_id).select_related('user')
    member_map = {str(m.id): m.user.username for m in members}

    return {
        member_map[str(member_id)]: str(balance)
        for member_id, balance in balances.items()
    }


import logging
from decimal import Decimal

logger = logging.getLogger(__name__)

def get_who_owes_whom(group_id):
    balances = calculate_member_balances_with_transactions(group_id)
    logger.debug(f"Raw balances for group_id {group_id}: {balances}")

    members = GroupMember.objects.filter(group_id=group_id).select_related('user')
    member_info = {str(m.id): m.user.username for m in members}
    logger.debug(f"Member info: {member_info}")

    creditors = []
    debtors = []

    for member_id, amount in balances.items():
        if amount > 0:
            creditors.append({"user_id": str(member_id), "amount": amount})
        elif amount < 0:
            debtors.append({"user_id": str(member_id), "amount": -amount})

    logger.debug(f"Creditors: {creditors}")
    logger.debug(f"Debtors: {debtors}")

    creditors.sort(key=lambda x: x["amount"], reverse=True)
    debtors.sort(key=lambda x: x["amount"], reverse=True)

    result = []
    i, j = 0, 0
    while i < len(debtors) and j < len(creditors):
        debtor = debtors[i]
        creditor = creditors[j]
        transfer_amount = min(debtor["amount"], creditor["amount"]).quantize(Decimal('0.01'))

        if transfer_amount > 0:  # Only include non-zero transfers
            result.append({
                "from": {
                    "id": debtor["user_id"],
                    "username": member_info.get(debtor["user_id"], "Unknown")
                },
                "to": {
                    "id": creditor["user_id"],
                    "username": member_info.get(creditor["user_id"], "Unknown")
                },
                "amount": str(transfer_amount)
            })

        debtor["amount"] = (debtor["amount"] - transfer_amount).quantize(Decimal('0.01'))
        creditor["amount"] = (creditor["amount"] - transfer_amount).quantize(Decimal('0.01'))

        if debtor["amount"] <= Decimal('0.01'):  # Allow small residual due to rounding
            i += 1
        if creditor["amount"] <= Decimal('0.01'):
            j += 1

    logger.debug(f"Computed debts: {result}")
    return result

def calculate_member_balances_with_transactions(group_id):
    member_balances = defaultdict(lambda: Decimal('0.00'))
    payers = ExpensePayer.objects.filter(expense__group_id=group_id)
    for payer in payers:
        member_balances[payer.member_id] += payer.amount_paid

    shares = ExpenseShare.objects.filter(expense__group_id=group_id)
    for share in shares:
        member_balances[share.member_id] -= share.amount_owed

    transactions = Transaction.objects.filter(group_id=group_id)
    for txn in transactions:
        member_balances[txn.payer_id] += txn.amount
        member_balances[txn.receiver_id] -= txn.amount

    return dict(member_balances)

def update_member_totals_after_transaction(transaction):
    payer = transaction.payer
    receiver = transaction.receiver
    amount = transaction.amount
    payer.total_amount_paid += amount
    payer.total_amount_owed -= amount
    receiver.total_amount_paid -= amount
    receiver.total_amount_owed += amount
    payer.save()
    receiver.save()



def get_user_balances_data(user_id: int) -> dict:
    try:
        user = CustomUser.objects.get(id=user_id)
        memberships = GroupMember.objects.filter(user_id=user_id).select_related('user', 'group')
        membership_data = []
        total_amount_owed = Decimal('0.00')
        total_amount_paid = Decimal('0.00')

        for member in memberships:
            balances = calculate_member_balances_with_transactions(member.group_id)
            balance = balances.get(member.id, Decimal('0.00'))
            owed = -balance if balance < 0 else Decimal('0.00')
            paid = balance if balance > 0 else Decimal('0.00')
            total_amount_owed += owed
            total_amount_paid += paid
            membership_data.append({
                'member_id': str(member.id),
                'group_id': str(member.group.id),
                'group_name': member.group.name,
                'total_amount_owed': float(owed),
                'total_amount_paid': float(paid)
            })

        return {
            'user': {'id': user_id, 'username': user.username},
            'memberships': membership_data,
            'totals': {
                'total_amount_owed': round(float(total_amount_owed), 2),
                'total_amount_paid': round(float(total_amount_paid), 2),
                'net_balance': round(float(total_amount_owed - total_amount_paid), 2)
            }
        }
    except ObjectDoesNotExist:
        raise ValueError(f'User with ID {user_id} does not exist')
    except Exception as e:
        raise Exception(f'Error fetching membership balances: {str(e)}')

def settle_debt(group_id, payer_id, receiver_id, amount):
    amount = Decimal(amount)
    balances = calculate_member_balances_with_transactions(group_id)

    if balances.get(payer_id, Decimal("0")) >= 0:
        raise ValueError("Payer does not owe money")
    if balances.get(receiver_id, Decimal("0")) <= 0:
        raise ValueError("Receiver is not owed money")

    payer_owes = abs(balances[payer_id])
    receiver_is_owed = balances[receiver_id]

    if amount > payer_owes or amount > receiver_is_owed:
        raise ValueError("Amount exceeds debt or receivable amount")

    with transaction.atomic():
        txn = Transaction.objects.create(
            group_id=group_id,
            payer_id=payer_id,
            receiver_id=receiver_id,
            amount=amount,
        )
        return txn