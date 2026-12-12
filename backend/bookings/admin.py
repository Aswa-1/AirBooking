from django.contrib import admin
from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):

    list_display = (
        'booking_reference',
        'user',
        'flight',
        'seats',
        'total_price',
        'payment_status',
        'booking_status',
        'created_at',
    )

    search_fields = ('booking_reference', 'user__username')

    list_filter = ('payment_status', 'booking_status')