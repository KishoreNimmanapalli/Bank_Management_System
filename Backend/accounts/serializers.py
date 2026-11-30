
import secrets

from django.db import transaction, IntegrityError
from rest_framework import serializers

from customers.models import Customer
from .models import BankAccount


class BankAccountSerializer(serializers.ModelSerializer):

    class Meta:
        model = BankAccount
        fields = [
            'id',
            'account_number',
            'account_type',
            'balance',
            'is_active',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'account_number',
            'balance',
            'is_active',
            'created_at',
        ]

    @transaction.atomic
    def create(self, validated_data):
        request = self.context['request']

        try:
            customer = request.user.customer_profile
        except Customer.DoesNotExist:
            raise serializers.ValidationError(
                "Customer profile not found."
            )

        # Generate a unique 12-digit account number
        for _ in range(10):
            account_number = str(
                secrets.randbelow(10**12)
            ).zfill(12)

            if not BankAccount.objects.filter(
                account_number=account_number
            ).exists():
                try:
                    return BankAccount.objects.create(
                        customer=customer,
                        account_number=account_number,
                        **validated_data
                    )
                except IntegrityError:
                    # Retry if another request generated the same number
                    continue

        raise serializers.ValidationError(
            "Unable to generate a unique account number. Please try again."
        )
