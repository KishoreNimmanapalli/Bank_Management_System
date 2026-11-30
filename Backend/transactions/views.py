from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from .models import Transaction
from .serializers import (
    DepositSerializer,
    WithdrawalSerializer,
    TransferSerializer,
    TransactionHistorySerializer
)


class DepositView(generics.CreateAPIView):
    serializer_class = DepositSerializer
    permission_classes = [IsAuthenticated]


class WithdrawalView(generics.CreateAPIView):
    serializer_class = WithdrawalSerializer
    permission_classes = [IsAuthenticated]


class TransferView(generics.CreateAPIView):
    serializer_class = TransferSerializer
    permission_classes = [IsAuthenticated]


class TransactionHistoryView(generics.ListAPIView):
    serializer_class = TransactionHistorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Transaction.objects.filter(
            account__customer__user=self.request.user
        ).select_related('account').order_by('-created_at')

        transaction_type = self.request.query_params.get(
            'type'
        )

        if transaction_type:
            queryset = queryset.filter(
                transaction_type=transaction_type.upper()
            )

        return queryset