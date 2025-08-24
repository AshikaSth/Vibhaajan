from django.db import models
from groups.models import *
from users.models import *
from expenses.models import *
# Create your models here.
class ExpensePayer(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    expense = models.ForeignKey(Expense, on_delete=models.CASCADE, related_name='payers')
    member = models.ForeignKey(GroupMember, on_delete=models.CASCADE, related_name='paid_expenses')
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        unique_together = ('expense', 'member') 

    def __str__(self):
        return f"{self.member.user.username} paid {self.amount_paid} for {self.expense.title}"
