from django.shortcuts import render
from .models import *
from rest_framework import viewsets, permissions
from rest_framework.permissions import *
from .serializers import *
from .permissions import *
from .utils import send_invitation_email 
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework import status
from django.shortcuts import get_object_or_404
from member.models import GroupMember
from django.db.models import Q
from activity_logs.models import ActivityAction
from activity_logs.utils import log_activity
# Create your views here.
class GroupInviteViewSet(viewsets.ModelViewSet):
    queryset = GroupInvite.objects.all()
    serializer_class = GroupInviteSerializer
    permission_classes = [IsAuthenticated, IsAdminOrOwner]

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            if user.is_staff:
                return GroupInvite.objects.all()
            else:
                return GroupInvite.objects.filter(invited_by=user)
        return GroupInvite.objects.none()
    
    def perform_create(self, serializer):
        invite_instance = serializer.save(
            invited_by=self.request.user,
            token=uuid.uuid4().hex,
            expires_at=timezone.now() + timedelta(days=1),
            status='PENDING'
        )
        print(f"User creating invite: {self.request.user.username}")

        if invite_instance.email:
            send_invitation_email(invite_instance)

    def create(self, request, *args, **kwargs):
            response = super().create(request, *args, **kwargs)
            token = response.data.get('token')
            invite_url = f"http://localhost:3000/invites/{token}"
            response.data['invite_url'] = invite_url
            return response
    
    @action(detail=False, methods=['post'], url_path='send_invite')
    def send_invite(self, request):
        print(request.data)
        group_id = request.data.get('group')
        emails= request.data.get('emails')

        if not group_id or not emails:
            return Response({"detail": "Group ID and emails are required."}, status=status.HTTP_400_BAD_REQUEST)
        
        group = get_object_or_404(Group, id=group_id)
        invite_urls = []
        for email in emails:
            invite = GroupInvite.objects.create(
                group=group,
                invited_by=request.user,
                email=email,
                token=uuid.uuid4().hex,
                status="PENDING",
                expires_at=timezone.now() + timedelta(days=7),
            )
            invite_url = f"http://localhost:3000/invites/{invite.token}"
            invite_urls.append(invite_url)
            send_invitation_email(invite)

            log_activity(
                group=group,
                actor=request.user,
                target=invite,
                action_type=ActivityAction.SENT_INVITE,
                details = f"{request.user.username} sent an invitation to '{email}' to join the group '{group.name}'.",
                metadata={"invite_url": invite_url}
            )
        return Response({"invite_urls": invite_urls}, status=status.HTTP_200_OK)
    

    @action(detail=False, methods=['post'], url_path='create_url')
    def create_url(self, request):
        group_id = request.data.get('group')

        if not group_id:
            return Response({"detail":"Group Id is requesred."},status=status.HTTP_400_BAD_REQUEST)
        group = get_object_or_404(Group, id=group_id)
        token = uuid.uuid4().hex

        invite = GroupInvite.objects.create(
                group=group,
                invited_by=request.user,
                email=None,
                token=token,
                status="PENDING",
                expires_at=timezone.now() + timedelta(days=1),
            )
        invite_url = f"http://localhost:3000/invites/{token or 'MISSING'}"
        return Response({"invite_url": invite_url}, status=status.HTTP_201_CREATED) 

    @action(detail=False, methods=['post'], url_path='accept')
    def accept_invite(self, request):
      
        if not request.user.is_authenticated:
            return Response({"detail": "Authentication required. Please log in or sign up to accept this invitation."}, status=status.HTTP_401_UNAUTHORIZED)
        
        token = request.data.get('token')

        if not token:
            return Response({"detail": "Token not provided."}, status=status.HTTP_400_BAD_REQUEST)

        invite = GroupInvite.objects.filter(token__iexact=token).first()

        if not invite:
            return Response({"detail": "Invalid or expired invitation token."}, status=status.HTTP_404_NOT_FOUND)

        if invite.status == 'ACCEPTED':
            return Response({"detail": "Invitation has already been accepted."}, status=status.HTTP_400_BAD_REQUEST)

        if invite.expires_at < timezone.now():
            invite.status = 'EXPIRED'
            invite.save()

            log_activity(
                group=invite.group,
                actor=request.user,  
                target=invite,
                action_type=ActivityAction.EXPIRED_INVITE,
                details="Invitation expired before being accepted."
            )

            return Response({"detail": "Invitation has expired."}, status=status.HTTP_400_BAD_REQUEST)

      
        if invite.email:
            if invite.email.lower() != request.user.email.lower():
                return Response({"detail": "This invitation is not for your account."}, status=status.HTTP_403_FORBIDDEN)

            
        try:
            
            if invite.group.members.filter(user=request.user).exists():
                return Response({"detail": f"You are already a member of the group '{invite.group.name}'."}, status=status.HTTP_400_BAD_REQUEST)

            print(f"Adding user {request.user} to group {invite.group}")
            GroupMember.objects.create(group=invite.group, user=request.user)
            print("User added successfully")
            invite.status = 'ACCEPTED'
            invite.save()

            log_activity(
                group=invite.group,
                actor=request.user,
                target=invite,
                action_type=ActivityAction.ACCEPTED_INVITE,
                details=f"{request.user.username} accepted the invitation to join '{invite.group.name}'."
            )
            
            log_activity(
                group=invite.group,
                actor=request.user,
                target=invite.group,
                action_type=ActivityAction.JOINED_GROUP,
                details=f"{request.user.username} joined the group '{invite.group.name}'."
            )
            return Response({"detail": f"You have successfully joined the group '{invite.group.name}'."}, status=status.HTTP_200_OK)
        except Exception as e:
            print(f"Error adding user to group: {e}")

            return Response({"detail": f"An error occurred: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
