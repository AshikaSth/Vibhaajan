   
from rest_framework.serializers import ModelSerializer
from .models import *
from rest_framework import serializers
from rest_framework.validators import UniqueTogetherValidator
from datetime import timedelta
import uuid
from users.serializers import CustomUserSerializer
from groups.models import Group
class GroupInviteSerializer(ModelSerializer):
    invited_by = CustomUserSerializer(read_only=True)
    group = serializers.PrimaryKeyRelatedField(
    queryset=Group.objects.all(),
        write_only=True
    )
    class Meta:
        model= GroupInvite
        fields = ['id', 'group', 'invited_by', 'email', 'status', 'created_at', 'expires_at']
        read_only_fields = ['id', 'status', 'token', 'created_at', 'expires_at', 'invited_by']

    def create(self, validated_data):
        validated_data['invited_by'] = self.context['request'].user
        validated_data['token'] = uuid.uuid4().hex
        validated_data['expires_at'] = timezone.now() + timedelta(days=1)
        validated_data['status'] = 'PENDING'
        return super().create(validated_data)