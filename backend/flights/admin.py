from django.contrib import admin
from .models import Flight


@admin.register(Flight)
class FlightAdmin(admin.ModelAdmin):

    list_display = (
        'flight_number',
        'airline',
        'source',
        'destination',
        'price',
        'available_seats',
        'status',
    )

    search_fields = (
        'flight_number',
        'airline',
        'source',
        'destination',
    )

    list_filter = ('status',)