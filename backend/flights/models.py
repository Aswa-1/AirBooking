
from django.db import models


class Flight(models.Model):

    FLIGHT_STATUS = [
        ('on_time', 'On Time'),
        ('delayed', 'Delayed'),
        ('cancelled', 'Cancelled'),
    ]

    flight_number = models.CharField(max_length=20, unique=True)

    airline = models.CharField(max_length=100)

    source = models.CharField(max_length=100)
    source_airport = models.CharField(max_length=10)

    destination = models.CharField(max_length=100)
    destination_airport = models.CharField(max_length=10)

    departure_time = models.DateTimeField()
    arrival_time = models.DateTimeField()

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    total_seats = models.PositiveIntegerField(default=100)
    available_seats = models.PositiveIntegerField(default=100)

    status = models.CharField(
        max_length=20,
        choices=FLIGHT_STATUS,
        default='on_time'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.flight_number} - {self.source} to {self.destination}"
