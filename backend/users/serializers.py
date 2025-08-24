from rest_framework.serializers import ModelSerializer
from .models import *
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework import serializers
from djoser.serializers import UserCreateSerializer as BaseUserCreateSerializer
from django.contrib.auth import authenticate
from django.db import transaction
from drf_spectacular.utils import extend_schema
from rest_framework.validators import UniqueValidator


class CustomUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ['id', 'email', 'username']
        read_only_fields=['id', 'email', 'username', 'date_joined', 'is_active','is_staff', 'is_superuser']

class RegisterSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        required=True,
        validators=[UniqueValidator(queryset=CustomUser.objects.all(), message="Username already exists")]
    )
    email = serializers.EmailField(
        required=True,
        validators=[UniqueValidator(queryset=CustomUser.objects.all(), message="Email already exists")]
    )
    class Meta:
        model = CustomUser
        fields = ['email', 'username', 'password']
        extra_kwargs = {"password": {"write_only":True}}

    def create(self, validated_data):
        user= CustomUser.objects.create_user( 
            email=validated_data['email'],
            username=validated_data['username'],
            password=validated_data['password']
        ) 
        return user


class LoginUserSerializer(serializers.Serializer):
    email = serializers.EmailField(required = True)
    password= serializers.CharField(write_only=True)

    def validate(self, data):
        user = authenticate(**data)
        if user and user.is_active:
            return user
        raise serializers.ValidationError(
            [
                "Login failed",
                "Email or password is incorrect"
            ]
        )
    
class UserProfileUpdateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, min_length=6)
    class Meta:
        model=CustomUser
        fields=['username','email','first_name', 'last_name', 'phone_number', 'avatar', 'password']

    def validate_email(self, value):
        user = self.context['request'].user
        if CustomUser.objects.exclude(pk=user.pk).filter(email=value).exists():
            raise serializers.ValidationError("Email already in use.")
        return value
    
    def validate_username(self, value):
        user = self.context['request'].user
        if CustomUser.objects.exclude(pk=user.pk).filter(username=value).exists():
            raise serializers.ValidationError("Username already in use.")
        return value
    
    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if password:
            instance.set_password(password)

        instance.save()
        return instance
    



