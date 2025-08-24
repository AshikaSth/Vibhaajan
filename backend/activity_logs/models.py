from django.db import models
from groups.models import *
from users.models import *
from django.contrib.contenttypes.models import ContentType
from django.contrib.contenttypes.fields import GenericForeignKey
import uuid

class ActivityAction(models.TextChoices):
    CREATED_GROUP = "created_group"
    UPDATED_GROUP = "updated_group"
    DELETED_GROUP = "deleted_group"
    SETTLED_GROUP = "settled_group"

    SENT_INVITE = "sent_invite"
    CANCELED_INVITE = "canceled_invite"
    ACCEPTED_INVITE = "accepted_invite"
    EXPIRED_INVITE = "expired_invite"
    

    JOINED_GROUP = "joined_group"
    LEFT_GROUP = "left_group"
    REMOVED_MEMBER = "removed_member"

    CREATED_EXPENSE = "created_expense"
    UPDATED_EXPENSE = "updated_expense"
    DELETED_EXPENSE = "deleted_expense"
 
    CREATED_TRANSACTION= "created_transaction"
    UPDATED_TRANSACTION = "updated_transaction"
    DELETED_TRANSACTION = "deleted_transaction"



class ActivityLog(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False, unique=True)

    group = models.ForeignKey(
        'groups.Group',
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='activity_logs'
    )
    actor = models.ForeignKey(
        'users.CustomUser',
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='activity_logs'
    )

    content_type = models.ForeignKey(ContentType, on_delete=models.SET_NULL, null=True, blank=True)
    object_id = models.UUIDField(max_length=255, null=True, blank=True)
    target = GenericForeignKey('content_type', 'object_id')

    action_type = models.CharField(max_length=30, choices=ActivityAction)
    action_details = models.TextField(null=True, blank=True)
    metadata = models.JSONField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def get_target_display(self):
        if self.target:
            return str(self.target)
        elif self.content_type:
            return f"[Deleted {self.content_type.model}]"
        else:
            return f"[Deleted Unknown]"

    def __str__(self):
        performer = self.actor.username if self.actor else "DELETED_USER"
        group_name = self.group.name if self.group else "DELETED_GROUP"
        target_display = self.get_target_display()
        return f"[{group_name}] {performer} did {self.action_type} on {target_display}"
