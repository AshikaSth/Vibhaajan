from rest_framework.serializers import ModelSerializer
from .models import *

from rest_framework.validators import UniqueTogetherValidator
from datetime import timedelta
from member.serializers import *
import uuid
from users.serializers import CustomUserSerializer
class GroupSerializer(ModelSerializer):
    created_by = CustomUserSerializer(read_only=True)
    members = GroupMemberSerializer(many=True, read_only=True)

    class Meta:
        model= Group
        fields= ['id', 'name', 'created_by',  'avatar','created_at', 'is_settled', 'members']
        read_only_fields = ['id', 'created_at', 'created_by']

    def create(self, validated_data):
        validated_data['is_settled'] = True  
        return super().create(validated_data)

