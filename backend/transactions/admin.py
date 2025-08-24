from django.contrib import admin
from .models import Transaction
# Register your models here.
@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ('amount', 'group', 'is_settled', 'created_at')
    list_filter = ('group', 'is_settled', 'created_at')
    search_fields = ('from_user__username', 'to_user__username', 'group__name', 'note')
