from rest_framework.serializers import ModelSerializer
from .models import *
from users.serializers import CustomUserSerializer
from rest_framework import serializers
class GroupMemberSerializer(ModelSerializer):
    user= CustomUserSerializer(read_only=True)
    class Meta:
        model= GroupMember
        fields= ['id', 'user','joined_at', 'updated_at','is_settled','is_owner']
        read_only_fields = fields

class GroupMemberReadOnlySerializer(ModelSerializer):
    class Meta:
        model = GroupMember
        fields = ['id', 'user', 'group']

class LeaveGroupSerializer(serializers.Serializer):
    group_id = serializers.UUIDField()