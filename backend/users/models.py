from django.db import models
from django.contrib.auth.models import AbstractUser
from .managers import *
import uuid

class CustomUser(AbstractUser):
    USERNAME_FIELD = 'email'
    email = models.EmailField(unique=True, blank=False, null=False)
    REQUIRED_FIELDS =  ['username']

    objects= CustomUserManager()

    id = models.UUIDField(primary_key=True,  default=uuid.uuid4, editable=False)
    phone_number= models.CharField(max_length= 20, blank=True, null= True,unique= True)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    updated_at=models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.email
 