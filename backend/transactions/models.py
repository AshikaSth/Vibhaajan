from django.db import models
from groups.models import *
from expenses.models import *
from users.models import *


class Transaction(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    group = models.ForeignKey(Group, on_delete=models.CASCADE, related_name='transactions')
    payer = models.ForeignKey(GroupMember, related_name='transactions_sent', on_delete=models.CASCADE)
    receiver = models.ForeignKey(GroupMember, related_name='transactions_received', on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    is_settled = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    related_expense = models.ForeignKey(Expense, null=True, blank=True, on_delete=models.SET_NULL)
    note = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"{self.payer.user.username} owes {self.receiver.user.username} - {self.amount} in {self.group.name}"
