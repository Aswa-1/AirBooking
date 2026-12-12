
from rest_framework import serializers
from django.db import transaction
from .models import Booking
from flights.models import Flight


class BookingSerializer(serializers.ModelSerializer):

    total_price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = Booking
        fields = [
            'id',
            'booking_reference',
            'flight',
            'seats',
            'total_price',
            'payment_status',
            'booking_status',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'booking_reference',
            'total_price',
            'payment_status',
            'booking_status',
            'created_at',
        ]

    def validate_seats(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "At least one seat must be booked."
            )
        return value

    def create(self, validated_data):
        with transaction.atomic():
            flight = Flight.objects.select_for_update().get(
                pk=validated_data['flight'].pk
            )

            seats = validated_data['seats']

            if flight.status == 'cancelled':
                raise serializers.ValidationError(
                    "This flight is cancelled."
                )

            if flight.available_seats < seats:
                raise serializers.ValidationError(
                    "Not enough seats available."
                )

            flight.available_seats -= seats
            flight.save(update_fields=['available_seats'])

            total_price = flight.price * seats

            booking = Booking.objects.create(
                user=self.context['request'].user,
                flight=flight,
                seats=seats,
                total_price=total_price,
                payment_status='paid',
                booking_status='confirmed'
            )

            return booking




class AdminBookingSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = Booking
        fields = [
            'id',
            'booking_reference',
            'user',
            'username',
            'email',
            'flight',
            'seats',
            'total_price',
            'payment_status',
            'booking_status',
            'created_at',
        ]
