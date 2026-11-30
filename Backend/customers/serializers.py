
from django.contrib.auth.models import User
from django.db import transaction
from rest_framework import serializers

from .models import Customer


class CustomerRegistrationSerializer(serializers.ModelSerializer):

    username = serializers.CharField(write_only=True)

    password = serializers.CharField(
        write_only=True,
        min_length=8,
        style={'input_type': 'password'}
    )

    class Meta:
        model = Customer
        fields = [
            'full_name',
            'email',
            'phone',
            'address',
            'date_of_birth',
            'username',
            'password',
        ]

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError(
                "Username already exists."
            )
        return value

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError(
                "Email already registered."
            )

        if Customer.objects.filter(email=value).exists():
            raise serializers.ValidationError(
                "Customer email already registered."
            )

        return value

    @transaction.atomic
    def create(self, validated_data):

        username = validated_data.pop('username')
        password = validated_data.pop('password')

        user = User.objects.create_user(
            username=username,
            email=validated_data['email'],
            password=password
        )

        customer = Customer.objects.create(
            user=user,
            **validated_data
        )

        return customer


class CustomerProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = Customer
        fields = [
            'id',
            'full_name',
            'email',
            'phone',
            'address',
            'date_of_birth',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'email',
            'created_at',
        ]