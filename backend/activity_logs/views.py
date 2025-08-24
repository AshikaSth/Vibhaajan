
from rest_framework import generics
from .models import ActivityLog
from .serializers import ActivityLogSerializer
from rest_framework.permissions import IsAuthenticated
from rest_framework.pagination import PageNumberPagination
from django.db.models import Q
from member.models import GroupMember 
class ActivityLogPagination(PageNumberPagination):
    page_size = 20

class ActivityLogListView(generics.ListAPIView):
    serializer_class = ActivityLogSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = ActivityLogPagination

    def get_queryset(self):
        user = self.request.user
        group_id = self.request.query_params.get('group')

        if group_id:
            try:
                member = GroupMember.objects.get(group_id=group_id, user=user)
            except GroupMember.DoesNotExist:
                return ActivityLog.objects.none()  
            return ActivityLog.objects.filter(
                group_id=group_id,
                created_at__gte=member.joined_at
            ).order_by('-created_at')
        else:
            q = Q()
            memberships = GroupMember.objects.filter(user=user).values('group_id', 'joined_at')
            for membership in memberships:
                q |= Q(group_id=membership['group_id'], created_at__gte=membership['joined_at'])

            return ActivityLog.objects.filter(q).order_by('-created_at')
