from django.db import models
import uuid
from django.utils import timezone
from users.models import *
from django.db.models import UniqueConstraint, Q
  
class Group(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    created_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, related_name='created_groups')
    avatar = models.ImageField(upload_to='group_avatars/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_settled = models.BooleanField(default=True)

    class Meta:
        constraints= [
            UniqueConstraint(
                fields = ['name', 'created_by'],
                name= 'unique_name_per_user'
            )
        ]
    def __str__(self):
        return self.name

