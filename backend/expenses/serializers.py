from rest_framework import serializers
from django.core.exceptions import ValidationError
from rest_framework.exceptions import NotFound 
from django.db import transaction
from decimal import Decimal, InvalidOperation
from .models import Expense
from expense_payers.models import ExpensePayer
from expense_shares.models import ExpenseShare
from member.models import GroupMember
from groups.models import Group
from category.models import Category
from groups.serializers import GroupSerializer
from category.serializers import CategorySerializer
from member.serializers import GroupMemberReadOnlySerializer
from expense_payers.serializers import WritableExpensePayerSerializer, ExpensePayerReadOnlySerializer
from expense_shares.serializers import WritableExpenseShareSerializer, ExpenseShareReadOnlySerializer

class ExpenseSerializer(serializers.ModelSerializer):
    group = serializers.PrimaryKeyRelatedField(queryset=Group.objects.all(), write_only=True)
    category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all(), write_only=True)
    payers_data = WritableExpensePayerSerializer(many=True, write_only=True)
    shares_data = WritableExpenseShareSerializer(many=True, write_only=True, required=False)
    group_info = GroupSerializer(source='group', read_only=True)
    category_info = CategorySerializer(source='category', read_only=True)
    created_by = GroupMemberReadOnlySerializer(read_only=True)
    payers = ExpensePayerReadOnlySerializer(many=True, read_only=True)
    shares = ExpenseShareReadOnlySerializer(many=True, read_only=True)

    class Meta:
        model = Expense
        fields = [
            'id', 'title', 'total_amount', 'split_type', 'notes',
            'created_at', 'updated_at',
            'group', 'category', 'group_info', 'category_info', 'created_by', 'payers', 'shares',
            'payers_data', 'shares_data'
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']

    def create(self, validated_data):
        with transaction.atomic():
            payers_data = validated_data.pop('payers_data', [])
            shares_data = validated_data.pop('shares_data', [])
            created_by_user = validated_data.pop('created_by')
            group = validated_data.pop('group')
            expense = Expense.objects.create(created_by=created_by_user, group=group, **validated_data)
            total_paid_sum = self._process_payers(expense, group, payers_data)
            self._validate_total_amount(expense, total_paid_sum)
            self._distribute_shares(expense, group, shares_data)
            return expense

    def _process_payers(self, expense, group, payers_data):
        total_paid_sum = Decimal('0.00')
        if not payers_data:
            raise ValidationError("At least one payer is required for an expense.")
        for payer_entry in payers_data:
            member_uuid = payer_entry.get('member')
            amount_paid = payer_entry.get('amount_paid')
            try:
                amount_paid = Decimal(str(amount_paid))
            except InvalidOperation:
                raise ValidationError(f"Invalid amount_paid for member {member_uuid}: {amount_paid}")
            if amount_paid <= 0:
                raise ValidationError("Amount paid must be greater than zero.")
            try:
                payer_member = GroupMember.objects.get(group=group, id=member_uuid)
            except GroupMember.DoesNotExist:
                raise NotFound(f"Payer member with ID {member_uuid} not found in this group.")
            ExpensePayer.objects.create(
                expense=expense,
                member=payer_member,
                amount_paid=amount_paid
            )
            total_paid_sum += amount_paid
        return total_paid_sum

    def _validate_total_amount(self, expense, total_paid_sum):
        expense_total = Decimal(str(expense.total_amount))
        if total_paid_sum != expense_total:
            raise ValidationError(
                f"Sum of amounts paid ({total_paid_sum}) does not match total expense amount ({expense_total})."
            )

    def _distribute_shares(self, expense, group, shares_data):
        all_group_members = GroupMember.objects.filter(group=group)
        if not all_group_members.exists():
            raise ValidationError("Cannot split an expense in a group with no members.")
        if expense.split_type == 'EQUAL':
            self._distribute_equal_shares(expense, all_group_members)
        elif expense.split_type == 'UNEQUAL':
            self._distribute_unequal_shares(expense, all_group_members, shares_data)
        elif expense.split_type == 'PERCENTAGE':
            self._distribute_percentage_shares(expense, all_group_members, shares_data)
        else:
            raise ValidationError(f"Split type '{expense.split_type}' not supported.")

    def _distribute_equal_shares(self, expense, all_group_members):
        amount_per_person = expense.total_amount / all_group_members.count()
        for member in all_group_members:
            ExpenseShare.objects.create(
                expense=expense,
                member=member,
                amount_owed=amount_per_person.quantize(Decimal('0.01'))
            )

    def _distribute_unequal_shares(self, expense, all_group_members, shares_data):
        total_shares_amount = Decimal('0.00')
        shares_map = {}
        if not shares_data:
            raise ValidationError("Unequal split requires 'shares_data' with specific amounts.")
        for share_entry in shares_data:
            member_id = share_entry.get('member')
            amount = share_entry.get('amount')
            if not member_id or amount is None:
                raise ValidationError("Each share entry must have 'member' and 'amount'.")
            try:
                shares_map[str(member_id)] = Decimal(str(amount))
                total_shares_amount += shares_map[str(member_id)]
            except InvalidOperation:
                raise ValidationError(f"Invalid share amount for member {member_id}: {amount}")
        if total_shares_amount != expense.total_amount:
            raise ValidationError("Sum of unequal shares does not match total expense amount.")
        for member in all_group_members:
            amount_owed = shares_map.get(str(member.id), Decimal('0.00'))
            if amount_owed > 0:
                ExpenseShare.objects.create(
                    expense=expense,
                    member=member,
                    amount_owed=amount_owed
                )

    def _distribute_percentage_shares(self, expense, all_group_members, shares_data):
        total_percentage = Decimal('0.00')
        shares_map = {}
        if not shares_data:
            raise ValidationError("Percentage split requires 'shares_data' with percentages.")
        for share_entry in shares_data:
            member_id = share_entry.get('member')
            percentage = share_entry.get('percentage')
            if not member_id or percentage is None:
                raise ValidationError("Each share entry must have 'member' and 'percentage'.")
            try:
                shares_map[str(member_id)] = Decimal(str(percentage))
                total_percentage += shares_map[str(member_id)]
            except InvalidOperation:
                raise ValidationError(f"Invalid percentage for member {member_id}: {percentage}")
        if not (total_percentage > Decimal('99.99') and total_percentage < Decimal('100.01')):
            raise ValidationError("Percentages must sum up to 100.")
        for member in all_group_members:
            percentage_share = shares_map.get(str(member.id), Decimal('0.00'))
            if percentage_share > 0:
                amount_owed = expense.total_amount * (percentage_share / Decimal(100))
                ExpenseShare.objects.create(
                    expense=expense,
                    member=member,
                    amount_owed=amount_owed.quantize(Decimal('0.01')),
                    percentage=percentage_share
                )