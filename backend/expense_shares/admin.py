from django.contrib import admin
from .models import ExpenseShare

@admin.register(ExpenseShare)
class ExpenseShareAdmin(admin.ModelAdmin):
    list_display = ['expense', 'member', 'amount_owed', 'percentage']
    ordering = ['-id']