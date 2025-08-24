
from rest_framework.decorators import api_view
from .utils import *
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from expenses.models import Expense
from member.models import GroupMember
from django.db import transaction
from activity_logs.utils import log_activity
from activity_logs.models import ActivityAction
from .serializers import ExpenseSerializer

class ExpenseViewSet(viewsets.ModelViewSet):
    queryset = Expense.objects.all()
    serializer_class = ExpenseSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            member_of_groups = GroupMember.objects.filter(user=user).values_list('group_id', flat=True)
            return Expense.objects.filter(group_id__in=member_of_groups).distinct().order_by('-created_at')
        return Expense.objects.none()

    def perform_create(self, serializer):
        group = serializer.validated_data.get('group')
        try:
            requesting_group_member = GroupMember.objects.get(group=group, user=self.request.user)
        except GroupMember.DoesNotExist:
            raise PermissionDenied("You must be a member of this group to create an expense.")
        serializer.save(created_by=requesting_group_member)

    @action(detail=False, methods=['post'], url_path='add')
    def add_expense(self, request):
        try:
            with transaction.atomic():
                data = request.data
                group_id = data.get('group')
                if not GroupMember.objects.filter(group_id=group_id, user=request.user).exists():
                    return Response({"error": "You're not part of this group."}, status=403)

                # Prepare data for serializer
                serializer_data = {
                    'title': data.get('title'),
                    'total_amount': data.get('total_amount'),
                    'split_type': data.get('split_type'),
                    'category': data.get('category'),
                    'notes': data.get('notes', ''),
                    'group': group_id,
                    'payers_data': data.get('payers_data', []),
                    'shares_data': data.get('shares_data', []),
                    'created_by': GroupMember.objects.get(group_id=group_id, user=request.user).id
                }

                serializer = self.get_serializer(data=serializer_data)
                serializer.is_valid(raise_exception=True)
                expense = serializer.save()

                # Log activity
                log_activity(
                    actor=request.user,
                    group_id=group_id,
                    action_type=ActivityAction.CREATED_EXPENSE,
                    target=expense,
                    details=f"Expense '{expense.title}' was created by {request.user.username}."
                )

                return Response({"message": "Expense added successfully"}, status=201)
        except Exception as e:
            return Response({"error": str(e)}, status=400)

@api_view(['GET'])
def group_expense_breakdown(request, group_id):
    data = get_personalized_expense_breakdown(group_id, request.user)
    if data is None:
        return Response({"error": "You are not part of this group."}, status=403)
    return Response(data)