
from django.urls import path

from .views import (
    FlightSearchView,
    FlightDetailView,
    AdminFlightListView,
    AdminFlightStatusUpdateView,
    AdminFlightCreateView,
    AdminFlightUpdateView,
    AdminFlightDeleteView,
)



urlpatterns = [
    path('search/', FlightSearchView.as_view(), name='flight-search'),
    path('<int:pk>/', FlightDetailView.as_view(), name='flight-detail'),
]
