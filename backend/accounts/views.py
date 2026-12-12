
from rest_framework import generics, permissions
from .serializers import RegisterSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import CustomTokenObtainPairSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from .models import User
from .serializers import AdminUserSerializer

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class CustomLoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer



class PendingUsersView(generics.ListAPIView):
    serializer_class = AdminUserSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        return User.objects.filter(
            approval_status='pending'
        )


class ApproveUserView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)

        if user.approval_status != 'pending':
            return Response(
                {'detail': 'User is not pending approval.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.approval_status = 'approved'
        user.save(update_fields=['approval_status'])

        return Response({
            'message': 'User approved successfully.'
        })


class RejectUserView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        user = get_object_or_404(User, pk=pk)

        if user.approval_status != 'pending':
            return Response(
                {'detail': 'User is not pending approval.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.approval_status = 'rejected'
        user.save(update_fields=['approval_status'])

        return Response({
            'message': 'User rejected successfully.'
        })

class CurrentUserView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response({
            'id': request.user.id,
            'username': request.user.username,
            'email': request.user.email,
            'is_staff': request.user.is_staff,
            'is_superuser': request.user.is_superuser,
            'approval_status': request.user.approval_status
        })