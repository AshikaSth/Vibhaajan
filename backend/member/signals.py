
import threading
from django.db.models.signals import post_delete
from django.dispatch import receiver
from member.models import GroupMember
from activity_logs.utils import log_activity
from activity_logs.models import ActivityAction

# Thread-local storage for context
thread_local = threading.local()

class GroupDeletionContext:
    def __enter__(self):
        thread_local.is_group_deletion = True
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        thread_local.is_group_deletion = False

@receiver(post_delete, sender=GroupMember)
def log_group_member_left(sender, instance, **kwargs):
    # Skip logging if this is part of a group deletion
    if getattr(thread_local, 'is_group_deletion', False):
        return

    user = instance.user
    group = instance.group

    log_activity(
        actor=user,
        group=group,
        action_type=ActivityAction.LEFT_GROUP,
        target=group,
        details=f"{user.username} left '{group.name}' group."
    )