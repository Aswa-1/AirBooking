
from django.contrib import admin
from django.urls import path, include

from flights.views import (
    AdminFlightListView,
    AdminFlightStatusUpdateView,
    AdminFlightCreateView,
    AdminFlightUpdateView,
    AdminFlightDeleteView,
)

from bookings.views import (
    AdminBookingListView,
    AdminBookingStatisticsView,
)


urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/auth/', include('accounts.urls')),
    path('api/flights/', include('flights.urls')),
    path('api/bookings/', include('bookings.urls')),
    path('api/admin/', include('accounts.admin_urls')),

    # Admin Flight Management
    path('api/admin/flights/', AdminFlightListView.as_view(), name='admin-flight-list'),
    path('api/admin/flights/create/', AdminFlightCreateView.as_view(), name='admin-flight-create'),
    path('api/admin/flights/<int:pk>/update/', AdminFlightUpdateView.as_view(), name='admin-flight-update'),
    path('api/admin/flights/<int:pk>/delete/', AdminFlightDeleteView.as_view(), name='admin-flight-delete'),
    path('api/admin/flights/<int:pk>/status/', AdminFlightStatusUpdateView.as_view(), name='admin-flight-status'),

    # Admin Booking Management
    path('api/admin/bookings/', AdminBookingListView.as_view(), name='admin-booking-list'),
    path('api/admin/bookings/statistics/', AdminBookingStatisticsView.as_view(), name='admin-booking-statistics'),
]
