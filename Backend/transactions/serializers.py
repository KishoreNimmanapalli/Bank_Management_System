import uuid
from django.db import transaction
from rest_framework import serializers
from decimal import Decimal

from accounts.models import BankAccount
from .models import Transaction


class DepositSerializer(serializers.Serializer):
    account_number = serializers.CharField()
    amount = serializers.DecimalField(
        max_digits=15,
        decimal_places=2,
        min_value=Decimal("0.01") 
        )
    description = serializers.CharField(
        required=False,
        allow_blank=True
    )

    @transaction.atomic
    def create(self, validated_data):
        request = self.context['request']

        try:
            account = BankAccount.objects.select_for_update().get(
                account_number=validated_data['account_number'],
                customer__user=request.user
            )
        except BankAccount.DoesNotExist:
            raise serializers.ValidationError({
                'account_number': 'Account not found.'
            })

        if not account.is_active:
            raise serializers.ValidationError(
                'This bank account is inactive.'
            )

        amount = validated_data['amount']

        # Update account balance
        account.balance += amount
        account.save(update_fields=['balance'])

        # Create transaction record
        transaction_record = Transaction.objects.create(
            account=account,
            transaction_type='DEPOSIT',
            amount=amount,
            description=validated_data.get('description', 'Cash deposit'),
            reference_number=uuid.uuid4().hex[:30]
        )

        # Attach the updated balance for the API response
        transaction_record.balance_after = account.balance

        return transaction_record

    def to_representation(self, instance):
        return {
            'message': 'Deposit successful.',
            'reference_number': instance.reference_number,
            'account_number': instance.account.account_number,
            'transaction_type': instance.transaction_type,
            'amount': str(instance.amount),
            'balance_after': str(instance.balance_after),
            'description': instance.description,
            'created_at': instance.created_at,
        }


class WithdrawalSerializer(serializers.Serializer):
    account_number = serializers.CharField()

    amount = serializers.DecimalField(
        max_digits=15,
        decimal_places=2,
        min_value=Decimal("0.01")
    )

    description = serializers.CharField(
        required=False,
        allow_blank=True
    )

    @transaction.atomic
    def create(self, validated_data):
        request = self.context['request']

        try:
            account = BankAccount.objects.select_for_update().get(
                account_number=validated_data['account_number'],
                customer__user=request.user
            )
        except BankAccount.DoesNotExist:
            raise serializers.ValidationError({
                'account_number': 'Account not found.'
            })

        if not account.is_active:
            raise serializers.ValidationError(
                'This bank account is inactive.'
            )

        amount = validated_data['amount']

        if account.balance < amount:
            raise serializers.ValidationError({
                'amount': 'Insufficient balance.'
            })

        account.balance -= amount
        account.save(update_fields=['balance'])

        transaction_record = Transaction.objects.create(
            account=account,
            transaction_type='WITHDRAWAL',
            amount=amount,
            description=validated_data.get(
                'description',
                'Cash withdrawal'
            ),
            reference_number=uuid.uuid4().hex[:30]
        )

        transaction_record.balance_after = account.balance

        return transaction_record

    def to_representation(self, instance):
        return {
            'message': 'Withdrawal successful.',
            'reference_number': instance.reference_number,
            'account_number': instance.account.account_number,
            'transaction_type': instance.transaction_type,
            'amount': str(instance.amount),
            'balance_after': str(instance.balance_after),
            'description': instance.description,
            'created_at': instance.created_at,
        }


class TransferSerializer(serializers.Serializer):
    from_account = serializers.CharField()
    to_account = serializers.CharField()

    amount = serializers.DecimalField(
        max_digits=15,
        decimal_places=2,
       min_value=Decimal("0.01")
    )

    description = serializers.CharField(
        required=False,
        allow_blank=True
    )

    @transaction.atomic
    def create(self, validated_data):
        request = self.context['request']

        from_number = validated_data['from_account']
        to_number = validated_data['to_account']
        amount = validated_data['amount']

        if from_number == to_number:
            raise serializers.ValidationError(
                "Cannot transfer money to the same account."
            )

        # Lock both accounts in a consistent order
        accounts = list(
            BankAccount.objects.select_for_update()
            .filter(account_number__in=[from_number, to_number])
            .order_by('pk')
        )

        account_map = {
            account.account_number: account
            for account in accounts
        }

        source = account_map.get(from_number)
        destination = account_map.get(to_number)

        if source is None or source.customer.user_id != request.user.id:
            raise serializers.ValidationError({
                'from_account': 'Source account not found.'
            })

        if destination is None:
            raise serializers.ValidationError({
                'to_account': 'Destination account not found.'
            })

        if not source.is_active or not destination.is_active:
            raise serializers.ValidationError(
                "Both accounts must be active."
            )

        if source.balance < amount:
            raise serializers.ValidationError({
                'amount': 'Insufficient balance.'
            })

        # Update both balances
        source.balance -= amount
        destination.balance += amount

        source.save(update_fields=['balance'])
        destination.save(update_fields=['balance'])

        # Shared reference for identifying this transfer pair
        transfer_reference = uuid.uuid4().hex

        # Record debit transaction
        debit = Transaction.objects.create(
            account=source,
            transaction_type='TRANSFER',
            amount=amount,
            description=f"Transfer to {to_number}. Ref: {transfer_reference}",
            reference_number=uuid.uuid4().hex[:30]
        )

        # Record credit transaction
        credit = Transaction.objects.create(
            account=destination,
            transaction_type='TRANSFER',
            amount=amount,
            description=f"Transfer from {from_number}. Ref: {transfer_reference}",
            reference_number=uuid.uuid4().hex[:30]
        )

        return {
            'transfer_reference': transfer_reference,
            'debit': debit,
            'credit': credit,
            'source_balance': source.balance,
            'destination_balance': destination.balance
        }

    def to_representation(self, instance):
        return {
            'message': 'Transfer successful.',
            'transfer_reference': instance['transfer_reference'],
            'amount': str(instance['debit'].amount),
            'from_account': instance['debit'].account.account_number,
            'to_account': instance['credit'].account.account_number,
            'sender_balance': str(instance['source_balance']),
            'receiver_balance': str(instance['destination_balance']),
            'status': 'SUCCESS'
        }



class TransactionHistorySerializer(serializers.ModelSerializer):
    account_number = serializers.CharField(
        source='account.account_number',
        read_only=True
    )

    class Meta:
        model = Transaction
        fields = [
            'id',
            'account_number',
            'transaction_type',
            'amount',
            'description',
            'reference_number',
            'created_at',
        ]