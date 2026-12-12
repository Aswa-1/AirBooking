
from rest_framework import generics, permissions
from rest_framework.response import Response
from django.db.models import Sum, Count, Q

from .models import Booking
from .serializers import BookingSerializer, AdminBookingSerializer
from django.db import transaction



class BookingListCreateView(generics.ListCreateAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(
            user=self.request.user
        ).select_related('flight')


class BookingDetailView(generics.RetrieveAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(
            user=self.request.user
        ).select_related('flight')


class BookingCancelView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(
            user=self.request.user
        )

    def post(self, request, *args, **kwargs):
        with transaction.atomic():
            booking = self.get_object()

            if booking.booking_status == 'cancelled':
                return Response({
                    'message': 'This booking is already cancelled.'
                }, status=400)

            flight = booking.flight

            flight.available_seats += booking.seats
            flight.save(update_fields=['available_seats'])

            booking.booking_status = 'cancelled'
            booking.save(update_fields=['booking_status'])

        return Response({
            'message': 'Booking cancelled successfully.',
            'booking_reference': str(booking.booking_reference),
            'booking_status': booking.booking_status
        })


class AdminBookingListView(generics.ListAPIView):
    serializer_class = AdminBookingSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        return Booking.objects.select_related(
            'user', 'flight'
        ).order_by('-created_at')


class AdminBookingStatisticsView(generics.GenericAPIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        bookings = Booking.objects.all()

        statistics = bookings.aggregate(
            total_bookings=Count('id'),
            total_revenue=Sum(
                'total_price',
                filter=Q(
                    payment_status='paid',
                    booking_status='confirmed'
                )
            )
        )

        return Response({
            'total_bookings': statistics['total_bookings'],
            'confirmed_bookings': bookings.filter(
                booking_status='confirmed'
            ).count(),
            'cancelled_bookings': bookings.filter(
                booking_status='cancelled'
            ).count(),
            'paid_bookings': bookings.filter(
                payment_status='paid'
            ).count(),
            'total_revenue': str(
                statistics['total_revenue'] or 0
            ),
        })
