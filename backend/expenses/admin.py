
from django.contrib import admin
from .models import *
from users.models import *

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display =  ['id', 'name']

@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = ['title', 'group', 'created_by', 'split_type', 'created_at']
    list_filter = ['split_type', 'group']
    search_fields = ['title', 'created_by']