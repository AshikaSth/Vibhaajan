
from django.db import models
import uuid
from django.utils import timezone
from users.models import *


class GroupInvite(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('ACCEPTED', 'Accepted'),
        ('REVOKED', 'Revoked'),
        ('EXPIRED', 'Expired'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    group = models.ForeignKey('groups.Group', on_delete=models.CASCADE, related_name='invites')
    invited_by = models.ForeignKey('users.CustomUser', on_delete=models.SET_NULL, null=True, related_name='sent_invites')
    email = models.EmailField(null=True, blank=True) 
    token = models.CharField(max_length=255, unique=True)  
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)

    def is_expired(self):
        return self.expires_at and timezone.now() > self.expires_at

    def __str__(self):
        return f"Invite to {self.email} for {self.group.name}"
