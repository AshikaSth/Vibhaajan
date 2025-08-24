
from .models import ActivityLog
from groups.models import *
import logging

logger = logging.getLogger(__name__)

def log_activity(actor, group=None, action_type=None, target=None, details=None, metadata=None):
    logger.debug(f"log_activity called with:")
    logger.debug(f"  actor: {actor}")
    logger.debug(f"  group: {group} (type: {type(group)})")
    logger.debug(f"  action_type: {action_type}")
    logger.debug(f"  target: {target} (type: {type(target)})")
    logger.debug(f"  details: {details}")
    
    if group is not None and not isinstance(group, Group):
        logger.warning(f"group is not a Group instance! It's {group} with type {type(group)}")
    
    if target is not None and not isinstance(target, (Group, type(None))):
        logger.warning(f"target is not a valid instance! It's {target} with type {type(target)}")
    
    ActivityLog.objects.create(
        actor=actor,
        group=group,
        action_type=action_type,
        target=target,
        action_details=details,
        metadata=metadata or {}
    )