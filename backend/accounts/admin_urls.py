
from django.urls import path
from .views import (
    PendingUsersView,
    ApproveUserView,
    RejectUserView,
)

urlpatterns = [
    path('users/pending/', PendingUsersView.as_view()),
    path('users/<int:pk>/approve/', ApproveUserView.as_view()),
    path('users/<int:pk>/reject/', RejectUserView.as_view()),
]
