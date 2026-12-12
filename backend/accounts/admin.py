
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):

    list_display = (
        'username',
        'email',
        'approval_status',
        'is_staff',
        'is_active',
    )

    list_filter = (
        'approval_status',
        'is_staff',
        'is_active',
    )

    search_fields = ('username', 'email')

    fieldsets = UserAdmin.fieldsets + (
        ('Account Approval', {
            'fields': ('approval_status',)
        }),
    )

    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Account Approval', {
            'fields': ('email', 'approval_status')
        }),
    )
