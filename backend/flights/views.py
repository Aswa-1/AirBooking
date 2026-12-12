
from rest_framework import generics, permissions
from rest_framework.exceptions import ValidationError
from django.utils.dateparse import parse_date
from .models import Flight
from .serializers import FlightSerializer

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status


class FlightSearchView(generics.ListAPIView):
    serializer_class = FlightSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Flight.objects.filter(
            available_seats__gt=0,
            status__in=['on_time', 'delayed']
        )

        source = self.request.query_params.get('source')
        destination = self.request.query_params.get('destination')
        date = self.request.query_params.get('date')

        if source:
            queryset = queryset.filter(
                source_airport__iexact=source
            )

        if destination:
            queryset = queryset.filter(
                destination_airport__iexact=destination
            )

        if date:
            search_date = parse_date(date)

            if search_date is None:
                raise ValidationError({
                    'date': 'Use YYYY-MM-DD format.'
                })

            queryset = queryset.filter(
                departure_time__date=search_date
            )

        return queryset


class FlightDetailView(generics.RetrieveAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [permissions.IsAuthenticated]




class AdminFlightListView(generics.ListAPIView):
    queryset = Flight.objects.all().order_by('-created_at')
    serializer_class = FlightSerializer
    permission_classes = [permissions.IsAdminUser]


class AdminFlightCreateView(generics.CreateAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [permissions.IsAdminUser]


class AdminFlightUpdateView(generics.UpdateAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [permissions.IsAdminUser]


class AdminFlightDeleteView(generics.DestroyAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [permissions.IsAdminUser]


class AdminFlightStatusUpdateView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def put(self, request, pk):
        try:
            flight = Flight.objects.get(pk=pk)
        except Flight.DoesNotExist:
            return Response(
                {'error': 'Flight not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        new_status = request.data.get('status')

        valid_statuses = ['on_time', 'delayed', 'cancelled']

        if new_status not in valid_statuses:
            return Response(
                {'error': 'Invalid flight status.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        flight.status = new_status
        flight.save(update_fields=['status'])

        return Response({
            'message': 'Flight status updated successfully.',
            'flight_number': flight.flight_number,
            'status': flight.status
        })
