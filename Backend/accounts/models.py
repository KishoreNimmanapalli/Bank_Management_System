
from django.db import models


class BankAccount(models.Model):

    ACCOUNT_TYPES = [
        ('SAVINGS', 'Savings'),
        ('CURRENT', 'Current'),
    ]

    customer = models.ForeignKey(
        'customers.Customer',
        on_delete=models.PROTECT,
        related_name='bank_accounts'
    )

    account_number = models.CharField(
        max_length=20,
        unique=True
    )

    account_type = models.CharField(
        max_length=10,
        choices=ACCOUNT_TYPES,
        default='SAVINGS'
    )

    balance = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        default=0.00
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(balance__gte=0),
                name='account_balance_nonnegative'
            )
        ]
        
    def __str__(self):
        return f"{self.account_number} - {self.customer.full_name}"

