# from django.db.models.signals import post_save
# from django.dispatch import receiver
# from .models import Group
# from activity_logs.utils import log_activity
# from activity_logs.models import ActivityAction
# from django.db import transaction

# @receiver(post_save, sender=Group)
# def log_group_save(sender, instance, created, **kwargs):
#     actor = instance.created_by  
#     if created:
#         action = ActivityAction.CREATED_GROUP
#         details = f"Group '{instance.name}' was created by {actor.username if actor else 'unknown user'}."
#     else:
#         action = ActivityAction.UPDATED_GROUP
#         details = f"Group '{instance.name}' was updated by {actor.username if actor else 'unknown user'}."

#     log_activity(
#         actor=actor,
#         group=instance,
#         action_type=action,
#         target=instance,
#         details=details
#     )
