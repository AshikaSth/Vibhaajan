# transactions/views.py

from django.shortcuts import get_object_or_404
from groups.models import Group
from rest_framework import viewsets
from rest_framework import permissions
from .utils import *
from rest_framework.response import Response
from member.models import GroupMember
from django.http import JsonResponse
from .utils import get_balances_with_usernames, get_who_owes_whom, get_user_balances_data, settle_debt
from rest_framework.decorators import api_view
from .serializers import *
from rest_framework import status
from rest_framework.decorators import action


def get_group_balances(request, group_id):
    balances = get_balances_with_usernames(group_id)
    return JsonResponse(balances)

@api_view(['GET'])
def who_owes_whom_view(request, group_id):
    user = request.user
    if not GroupMember.objects.filter(group_id=group_id, user=user).exists():
        return Response({"error": "You're not part of this group."}, status=403)

    transactions = get_who_owes_whom(group_id)
    return Response(transactions)

@api_view(['GET'])
def user_balance_view(request, user_id):
   try:
        user = get_object_or_404(CustomUser, pk=user_id)
        user_data = get_user_balances_data(user.id)
        return Response(user_data)
   except ValueError as e:
        return Response({"error": str(e)}, status=400)
   except Exception as e:
        return Response({"error": "An unexpected error occurred"}, status=500)

class TransactionViewSet(viewsets.ModelViewSet):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            member_ids = GroupMember.objects.filter(user=user).values_list('id', flat=True)
            return Transaction.objects.filter(payer_id__in=member_ids) | Transaction.objects.filter(receiver_id__in=member_ids)
        return Transaction.objects.none()


    def perform_create(self, serializer):
        serializer.save()

        
    @action(detail=True, methods=['post'], url_path='settle-debt')
    def settle_debt(self, request, pk=None):
        group_id = pk
        receiver_member_id = request.data.get('receiver_id') 
        amount = request.data.get('amount')

        if not receiver_member_id or not amount:
            return Response(
                {'error': 'receiver_id and amount are required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        payer_member = get_object_or_404(GroupMember, group_id=group_id, user=request.user)

        try:
            receiver_member = GroupMember.objects.get(id=receiver_member_id, group_id=group_id)
        except ObjectDoesNotExist:
            return Response({'error': 'Receiver member not found in this group'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            amount_decimal = Decimal(amount)
        except:
            return Response({'error': 'Invalid amount format'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            txn = settle_debt(group_id, payer_member.id, receiver_member.id, amount_decimal)
            return Response({
                'transaction_id': str(txn.id),
                'group_id': str(txn.group_id),
                'payer_id': str(txn.payer_id),
                'receiver_id': str(txn.receiver_id),
                'amount': str(txn.amount),
                'message': 'Transaction created successfully',
            }, status=status.HTTP_201_CREATED)
        except ValueError as ve:
            return Response({'error': str(ve)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': f"Unexpected error: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
