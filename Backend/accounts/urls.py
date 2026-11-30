
from django.urls import path

from .views import (
    CreateBankAccountView,
    AccountListView,
    AccountDetailView,
)

urlpatterns = [
    path(
        'create/',
        CreateBankAccountView.as_view(),
        name='create-bank-account'
    ),

    path(
        '',
        AccountListView.as_view(),
        name='account-list'
    ),

    path(
        '<str:account_number>/',
        AccountDetailView.as_view(),
        name='account-detail'
    ),
]
