from django.contrib import admin
from .models import GroupInvite
# Register your models here.
@admin.register(GroupInvite)
class GroupInviteAdmin(admin.ModelAdmin): 
    list_display = ['group', 'invited_by', 'email', 'status', 'expires_at', 'created_at']
    search_fields = ['group__name', 'email', 'invited_by__username', 'invited_by__email']
    list_filter = ['status', 'group', 'created_at'] 
    raw_id_fields = ['group', 'invited_by'] 

    @admin.action(description='Mark selected invites as EXPIRED')
    def make_expired(modeladmin, request, queryset):
       
        updated_count = queryset.filter(status='PENDING').update(status='EXPIRED', expires_at=timezone.now())
        modeladmin.message_user(request, f"{updated_count} invites were marked as EXPIRED.", level='success')
    
    actions = [make_expired]