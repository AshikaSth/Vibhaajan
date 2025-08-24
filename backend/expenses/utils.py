from .models import Expense
from expense_payers.models import ExpensePayer
from expense_shares.models import ExpenseShare
from member.models import GroupMember

def get_personalized_expense_breakdown(group_id, user):
    try:
        member = GroupMember.objects.get(group_id=group_id, user=user)
    except GroupMember.DoesNotExist:
        return None

    expenses = Expense.objects.filter(group_id=group_id).order_by('-created_at')
    response_data = []

    for expense in expenses:
        payers = ExpensePayer.objects.select_related('member__user').filter(expense=expense)
        shares = ExpenseShare.objects.select_related('member__user').filter(expense=expense)

        paid = sum(p.amount_paid for p in payers if p.member == member)
        owed = sum(s.amount_owed for s in shares if s.member == member)
        net = paid - owed

        response_data.append({
            "expense_id": str(expense.id),
            "expense_title": expense.title,
            "total_amount": str(expense.total_amount),
            "you_paid": str(paid),
            "you_owe": str(owed),  # Changed label for clarity
            "net_balance": str(net),
            "payers": [
                {"member": payer.member.user.username, "amount": str(payer.amount_paid)}
                for payer in payers
            ],
            "sharers": [
                {"member": share.member.user.username, "amount_owed": str(share.amount_owed)}
                for share in shares
            ],
            "created_at": expense.created_at.isoformat()
        })

    return {
        "group_id": str(group_id),
        "member": member.user.username,
        "expenses": response_data
    }