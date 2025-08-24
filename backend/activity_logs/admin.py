# admin.py

from django.contrib import admin
from .models import ActivityLog

@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = [ 'actor', 'action_type', 'action_details', 'created_at']
    readonly_fields =  [ 'actor', 'action_type', 'action_details', 'created_at']
    list_filter = ['group','action_type', 'created_at']
    search_fields = ['actor__username', 'action_details']

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
