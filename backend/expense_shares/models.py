from django.db import models
from groups.models import *
from member.models import *
from expenses.models import *
# Create your models here.
class ExpenseShare(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    expense = models.ForeignKey(Expense, on_delete=models.CASCADE, related_name='shares')
    member = models.ForeignKey(GroupMember, on_delete=models.CASCADE, related_name='expense_shares')
    amount_owed = models.DecimalField(max_digits=10, decimal_places=2)
    percentage = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)

    class Meta:
        unique_together = ('expense', 'member')  

    def __str__(self):
        return f"{self.member.user.username} owes/is owed {self.amount_owed} for {self.expense.title}"
