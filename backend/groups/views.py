from django.shortcuts import render
from .models import *
from rest_framework import viewsets, permissions
from rest_framework.permissions import *
from .serializers import GroupSerializer, LeaveGroupSerializer
from .permissions import *
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework import status
from member.models import GroupMember
from activity_logs.utils import log_activity
from activity_logs.models import ActivityAction
from django.db.models import Sum
from rest_framework.exceptions import ValidationError
from .utils import *
from django.db import transaction
from member.signals import GroupDeletionContext
from django.db import IntegrityError
class GroupViewSet(viewsets.ModelViewSet):
    queryset = Group.objects.all()
    serializer_class = GroupSerializer
    permission_classes = [IsAuthenticated]


    def perform_create(self, serializer):
        try:
            group = serializer.save(created_by=self.request.user)

            GroupMember.objects.create(
                group=group,
                user=self.request.user,
                is_owner=True
            )

            # Log creation
            try:
                log_activity(
                    actor=self.request.user,
                    group=group,
                    action_type=ActivityAction.CREATED_GROUP,
                    target=group,
                    details=f"Group '{group.name}' was created by {self.request.user.username}."
                )
            except Exception as e:
                print(f"DEBUG: log_activity failed on create: {e}")

        except IntegrityError as e:
            if "unique_name_per_user" in str(e):
                raise ValidationError({
                    "name": ["A group with this name already exists for your account."]
                })
            raise e  # re-raise if it's another kind of IntegrityError


    def update(self, request, *args, **kwargs):
        try:
            response = super().update(request, *args, **kwargs)
            group = self.get_object()

            try:
                log_activity(
                    actor=request.user,
                    group=group,
                    action_type=ActivityAction.UPDATED_GROUP,
                    target=group,
                    details=f"Group '{group.name}' was updated by {request.user.username}."
                )
            except Exception as e:
                print(f"DEBUG: log_activity failed on update: {e}")

            return response

        except IntegrityError as e:
            if "unique_name_per_user" in str(e):
                raise ValidationError({
                    "name": ["A group with this name already exists for your account."]
                })
            raise e



    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            if user.is_staff:
                return Group.objects.all()
            else:
                return Group.objects.filter(
                    Q(created_by=user) | Q(members__user=user)
                ).distinct() 
        return Group.objects.none()
    
    def destroy(self, request, *args, **kwargs):
        group = self.get_object()
        ensure_group_is_settled(group, "delete")

        with transaction.atomic():
            try:
                log_activity(
                    actor=request.user,
                    group=group,  # Reference the group before deletion
                    action_type=ActivityAction.DELETED_GROUP,
                    target=group,  # Reference the group as target
                    details=f"Group '{group.name}' was deleted by {request.user.username}."
                )
            except Exception as e:
                logger.debug(f"log_activity failed on delete: {e}")

            with GroupDeletionContext():
                return super().destroy(request, *args, **kwargs)
    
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
      
            

            try:
                log_activity(
                    actor=request.user,
                    group=group,
                    action_type=ActivityAction.LEFT_GROUP,
                    target=group,
                    details=f"{request.user.username} left '{group.name}' group."
                )
            except Exception as e:
               
                print(f"Logging deletion failed: {e}")

            group_member.delete()

            if not group.members.exists():
                group.is_active = False
                group.save()
                print(f"DEBUG: Group '{group.name}' marked as inactive since no members left.")
            
            return Response({'message': 'Successfully left the group.'}, status=status.HTTP_200_OK)

        except GroupMember.DoesNotExist:
            return Response({'error': 'You are not a member of this group'}, status=status.HTTP_400_BAD_REQUEST)
        except Group.DoesNotExist:
            return Response({'error': 'Group not found'}, status=status.HTTP_404_NOT_FOUND)


