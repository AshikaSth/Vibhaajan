
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from .models import Transaction
from groups.utils import update_group_settlement_status
from activity_logs.utils import log_activity
from activity_logs.models import ActivityAction
from member.utils import update_member_settlement_status
@receiver([post_save, post_delete], sender=Transaction)
def update_group_on_transaction_change(sender, instance, **kwargs):
    update_group_settlement_status(instance.group)

@receiver([post_save, post_delete], sender=Transaction)
def update_settlement_statuses_on_transaction_change(sender, instance, **kwargs):
    update_member_settlement_status(instance.payer)
    update_member_settlement_status(instance.receiver)
    
    update_group_settlement_status(instance.group)

@receiver(post_save, sender=Transaction)
def log_transaction_save(sender, instance, created, **kwargs):
    actor = instance.payer.user
    if created:
        action = ActivityAction.CREATED_TRANSACTION
        details = (
            f"{actor.username if actor else 'Unknown'} sent {instance.amount} "
            f"to {instance.receiver.user.username} "
            f"in group '{instance.group.name}'."
        )
    else:
        action = ActivityAction.UPDATED_TRANSACTION
        details = (
            f"Transaction {instance.id} was updated by {actor.username if actor else 'Unknown'}."
        )

    log_activity(
        actor=actor,
        group=instance.group,
        action_type=action,
        target=instance,
        details=details
    )


@receiver(post_delete, sender=Transaction)
def log_transaction_delete(sender, instance, **kwargs):
    actor = getattr(instance, "created_by", None)
    log_activity(
        actor=actor,
        group=instance.group,
        action_type=ActivityAction.DELETED_TRANSACTION,
        target=instance,
        details=f"Transaction of {instance.amount} from {instance.payer.user.username} "
                f"to {instance.receiver.user.username} was deleted."
    )