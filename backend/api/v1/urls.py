from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from accounts.views import (
    CurrentUserView,
    PasswordResetConfirmView,
    PasswordResetRequestView,
    RegistrationView,
)
from api.v1.views import (
    AdminBookingsView,
    AdminCategoriesView,
    AdminCategoryDetailView,
    AdminContactMessagesView,
    AdminOverviewView,
    AdminPaymentsView,
    AdminUserDetailView,
    AdminUsersView,
)
from bookings.views import BookingViewSet
from equipment.views import (
    EquipmentAvailabilityView,
    EquipmentCategoryViewSet,
    EquipmentViewSet,
)
from notifications.views import ContactMessageCreateView, NotificationViewSet
from payments.views import (
    PaymentHistoryViewSet,
    PaymentOrderView,
    PaymentVerifyView,
    RazorpayWebhookView,
)
from reviews.views import ReviewViewSet


@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(request):
    return Response({"status": "ok"})


router = DefaultRouter()
router.register("equipment/categories", EquipmentCategoryViewSet, basename="equipment-category")
router.register("equipment", EquipmentViewSet, basename="equipment")
router.register("bookings", BookingViewSet, basename="booking")
router.register("reviews", ReviewViewSet, basename="review")
router.register("notifications", NotificationViewSet, basename="notification")
router.register("payments", PaymentHistoryViewSet, basename="payment")

urlpatterns = [
    path("health/", health_check, name="api-health"),
    path("contact/", ContactMessageCreateView.as_view(), name="contact-message"),
    path("auth/register/", RegistrationView.as_view(), name="auth-register"),
    path("auth/token/", TokenObtainPairView.as_view(), name="auth-token"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="auth-token-refresh"),
    path("auth/me/", CurrentUserView.as_view(), name="auth-me"),
    path("auth/password-reset/", PasswordResetRequestView.as_view(), name="password-reset"),
    path("auth/password-reset/confirm/", PasswordResetConfirmView.as_view(), name="password-reset-confirm"),
    path("admin/overview/", AdminOverviewView.as_view(), name="admin-overview"),
    path("admin/users/", AdminUsersView.as_view(), name="admin-users"),
    path("admin/users/<int:user_id>/", AdminUserDetailView.as_view(), name="admin-user-detail"),
    path("admin/bookings/", AdminBookingsView.as_view(), name="admin-bookings"),
    path("admin/payments/", AdminPaymentsView.as_view(), name="admin-payments"),
    path("admin/categories/", AdminCategoriesView.as_view(), name="admin-categories"),
    path("admin/categories/<int:category_id>/", AdminCategoryDetailView.as_view(), name="admin-category-detail"),
    path("admin/contact-messages/", AdminContactMessagesView.as_view(), name="admin-contact-messages"),
    path("admin/contact-messages/<int:message_id>/", AdminContactMessagesView.as_view(), name="admin-contact-message-detail"),
    path(
        "equipment/<slug:slug>/availability/",
        EquipmentAvailabilityView.as_view(),
        name="equipment-availability",
    ),
    path(
        "equipment/<slug:slug>/availability/<int:period_id>/",
        EquipmentAvailabilityView.as_view(),
        name="equipment-availability-detail",
    ),
    path("payments/bookings/<int:booking_id>/order/", PaymentOrderView.as_view(), name="payment-order"),
    path("payments/bookings/<int:booking_id>/verify/", PaymentVerifyView.as_view(), name="payment-verify"),
    path("payments/webhook/", RazorpayWebhookView.as_view(), name="payment-webhook"),
    path("", include(router.urls)),
]
