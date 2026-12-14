from rest_framework.permissions import SAFE_METHODS, BasePermission

from accounts.models import User


class EquipmentAccessPermission(BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS and obj.status == obj.Status.ACTIVE:
            return True
        return bool(
            request.user.is_authenticated
            and (
                request.user.is_staff
                or (
                    request.user.role == User.Role.OWNER
                    and obj.owner_id == request.user.id
                )
            )
        )
