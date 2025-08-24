from django.contrib import admin

# Register your models here.
from .models import *
@admin.register(GroupMember)
class GroupMemberAdmin(admin.ModelAdmin): 
   
    list_display = ['id','user','group', 'is_owner', 'joined_at', 'updated_at']
    search_fields = ['group__name', 'user__username', 'user__email']
    list_filter = ['is_owner', 'group'] 
    raw_id_fields = ['group', 'user'] 
   
    @admin.action(description='Mark selected members as group owners')
    def make_owner(modeladmin, request, queryset):
        updated_count = queryset.update(is_owner=True)
        modeladmin.message_user(request, f"{updated_count} members were marked as owners.", level='success')

    actions = [make_owner]