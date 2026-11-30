
from django.db import models


class Transaction(models.Model):

    TRANSACTION_TYPES = [
        ('DEPOSIT', 'Deposit'),
        ('WITHDRAWAL', 'Withdrawal'),
        ('TRANSFER', 'Transfer'),
    ]

    account = models.ForeignKey(
        'accounts.BankAccount',
        on_delete=models.PROTECT,
        related_name='transactions'
    )

    transaction_type = models.CharField(
        max_length=15,
        choices=TRANSACTION_TYPES
    )

    amount = models.DecimalField(
        max_digits=15,
        decimal_places=2
    )

    description = models.CharField(
        max_length=255,
        blank=True
    )

    reference_number = models.CharField(
        max_length=30,
        unique=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        
        constraints = [
            models.CheckConstraint(
                condition=models.Q(amount__gt=0),
                name='transaction_amount_positive'
            )
        ]

    def __str__(self):
        return (
            f"{self.transaction_type} - "
            f"{self.amount} - {self.account.account_number}"
        )
