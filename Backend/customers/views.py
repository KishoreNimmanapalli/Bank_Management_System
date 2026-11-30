
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated

from .models import Customer
from .serializers import CustomerRegistrationSerializer, CustomerProfileSerializer


class CustomerRegistrationView(generics.CreateAPIView):

    queryset = Customer.objects.all()

    serializer_class = CustomerRegistrationSerializer

    permission_classes = [AllowAny]



class CustomerProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = CustomerProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return Customer.objects.get(user=self.request.user)
