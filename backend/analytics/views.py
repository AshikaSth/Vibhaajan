from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum
from django.db.models.functions import TruncMonth
from groups.models import Group
from expenses.models import Expense
from expense_payers.models import ExpensePayer
from expense_shares.models import ExpenseShare
from transactions.models import Transaction
from member.models import GroupMember
from category.models import Category
from .serializers import GroupAnalyticsSerializer
from transactions.utils import calculate_member_balances_with_transactions
from decimal import Decimal

class GroupAnalyticsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, group_id):
        try:
            group = Group.objects.get(id=group_id)
            if not group.members.filter(user=request.user).exists():
                return Response({"detail": "Not a member of this group."}, status=403)
        except Group.DoesNotExist:
            return Response({"detail": "Group not found."}, status=404)

        expense_cat_qs = (
            Expense.objects.filter(group=group)
            .values('category__name')
            .annotate(amount=Sum('total_amount'))
        )
        expense_by_category = [
            {"category": c['category__name'], "amount": float(c['amount'])} for c in expense_cat_qs
        ]

        balances = calculate_member_balances_with_transactions(group_id)
        members = group.members.select_related('user')
        member_net_balances = [
            {"member": m.user.username, "balance": float(balances.get(m.id, Decimal('0.00')))}
            for m in members
        ]

        paid_qs = (
            ExpensePayer.objects.filter(expense__group=group)
            .values('member__user__username')
            .annotate(paid=Sum('amount_paid'))
        )
        owed_qs = (
            ExpenseShare.objects.filter(expense__group=group)
            .values('member__user__username')
            .annotate(owed=Sum('amount_owed'))
        )
        transactions_paid_qs = (
            Transaction.objects.filter(group_id=group_id)
            .values('payer__user__username')
            .annotate(paid=Sum('amount'))
        )
        transactions_received_qs = (
            Transaction.objects.filter(group_id=group_id)
            .values('receiver__user__username')
            .annotate(received=Sum('amount'))
        )

        paid_dict = {p['member__user__username']: p['paid'] for p in paid_qs}
        owed_dict = {o['member__user__username']: o['owed'] for o in owed_qs}
        trans_paid_dict = {t['payer__user__username']: t['paid'] for t in transactions_paid_qs}
        trans_received_dict = {t['receiver__user__username']: t['received'] for t in transactions_received_qs}

        member_paid_owed = [
            {
                "member": m.user.username,
                "paid": float(
                    paid_dict.get(m.user.username, Decimal('0.00')) +
                    trans_paid_dict.get(m.user.username, Decimal('0.00'))
                ),
                "owed": float(
                    owed_dict.get(m.user.username, Decimal('0.00')) +
                    trans_received_dict.get(m.user.username, Decimal('0.00'))
                ),
            }
            for m in members
        ]

        expense_timeline_qs = (
            Expense.objects.filter(group=group)
            .annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(amount=Sum('total_amount'))
            .order_by('month')
        )
        expense_timeline = [
            {"month": et['month'].strftime("%Y-%m"), "amount": float(et['amount'])} for et in expense_timeline_qs
        ]

        payer_contrib_qs = (
            ExpensePayer.objects.filter(expense__group=group)
            .values('member__user__username')
            .annotate(amount=Sum('amount_paid'))
        )
        payer_contributions = [
            {"member": p['member__user__username'], "amount": float(p['amount'])} for p in payer_contrib_qs
        ]

        data = {
            "expense_by_category": expense_by_category,
            "member_net_balances": member_net_balances,
            "member_paid_owed": member_paid_owed,
            "expense_timeline": expense_timeline,
            "payer_contributions": payer_contributions,
        }

        serializer = GroupAnalyticsSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.data)