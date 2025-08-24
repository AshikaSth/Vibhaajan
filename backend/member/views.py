
from django.shortcuts import render
from .models import *
from rest_framework import viewsets, permissions
from rest_framework.permissions import *
from .serializers import *
from rest_framework.exceptions import PermissionDenied, NotFound
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status
from groups.utils import *
class GroupMemberViewSet(viewsets.ModelViewSet):
    queryset = GroupMember.objects.all()
    serializer_class = GroupMemberSerializer
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['post'], url_path='leave_group')
    def leave_group(self, request):
        user = request.user

        if not user.is_authenticated:
            return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

        serializer = LeaveGroupSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        group_id = serializer.validated_data['group_id']

        try:
            group = Group.objects.get(id=group_id)
            group_member = GroupMember.objects.get(user=user, group=group)

            ensure_group_is_settled(group, "leave")

            group_member.delete()

            return Response({'message': 'Successfully left the group.'}, status=status.HTTP_200_OK)

        except GroupMember.DoesNotExist:
            return Response({'error': 'You are not a member of this group'}, status=status.HTTP_400_BAD_REQUEST)
        except Group.DoesNotExist:
            return Response({'error': 'Group not found'}, status=status.HTTP_404_NOT_FOUND)

        