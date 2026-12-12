
from django.urls import path
from .views import (
    BookingListCreateView,
    BookingDetailView,
    BookingCancelView,
)

urlpatterns = [
    path('', BookingListCreateView.as_view(), name='booking-list-create'),
    path('my-bookings/', BookingListCreateView.as_view(), name='my-bookings'),
    path('<int:pk>/', BookingDetailView.as_view(), name='booking-detail'),
    path(
    '<int:pk>/cancel/',
    BookingCancelView.as_view(),
    name='booking-cancel'
),
]
