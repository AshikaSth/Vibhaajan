from django.contrib import admin
from groups.models import *
from users.models import *
# Register your models here.
@admin.register(Group)
class Group(admin.ModelAdmin):
    list_display =  ['id', 'name', 'created_by', 'created_at', 'updated_at', 'is_settled']
    search_fields = ['name', 'created_by__username', 'created_by__email']
    list_filter = ['is_settled', 'created_at'] 
    raw_id_fields = ['created_by']


