# expenses/signals.py
from django.db.models.signals import post_save, pre_delete
from django.dispatch import receiver
from .models import Expense
from groups.views import update_group_settlement_status
from activity_logs.utils import log_activity
from activity_logs.models import ActivityAction
@receiver([post_save, pre_delete], sender=Expense)
def update_group_on_expense_change(sender, instance, **kwargs):
    update_group_settlement_status(instance.group)


@receiver(post_save, sender=Expense)
def log_expense_save(sender, instance, created, **kwargs):
    if created:
        action = ActivityAction.CREATED_EXPENSE
        details = f"Expense '{instance.title}' was created by {instance.created_by.user.username}."
    else:
        action = ActivityAction.UPDATED_EXPENSE
        details = f"Expense '{instance.title}' was updated by {instance.created_by.user.username}."

    log_activity(
        actor=instance.created_by.user,
        group=instance.group,
        action_type=action,
        target=instance,
        details=details,
    )

@receiver(pre_delete, sender=Expense)
def log_expense_delete(sender, instance, **kwargs):
    log_activity(
        actor=instance.created_by.user,
        group=instance.group,
        action_type=ActivityAction.DELETED_EXPENSE,
        target=instance,
        details=f"Expense '{instance.title}' was deleted by {instance.created_by.user.username}.",
    )
