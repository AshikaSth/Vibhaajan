from django.contrib import admin
from .models import ExpensePayer

# Register your models here.
@admin.register(ExpensePayer)
class ExpensePayerAdmin(admin.ModelAdmin):
    list_display = ['expense', 'member', 'amount_paid']
    ordering = ['-id']