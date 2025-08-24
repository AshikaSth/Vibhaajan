from rest_framework import serializers
from .models import ActivityLog

class ActivityLogSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source='actor.username', read_only=True)
    group_name = serializers.CharField(source='group.name', read_only=True)
    target = serializers.SerializerMethodField()
    target_type = serializers.SerializerMethodField()

    class Meta:
        model = ActivityLog
        fields = [
            'id', 'actor', 'actor_name', 'group', 'group_name',
            'action_type', 'target', 'target_type',
            'action_details', 'metadata', 'created_at'
        ]

    def get_target(self, obj):
        return str(obj.target) if obj.target else None


    def get_target_type(self, obj):
        return str(obj.target._meta.model_name) if obj.target else None
