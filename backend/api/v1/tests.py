from datetime import date, timedelta
from decimal import Decimal
from io import BytesIO
from tempfile import TemporaryDirectory

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from PIL import Image
from rest_framework.test import APITestCase

from accounts.models import User
from bookings.models import Booking
from equipment.models import Equipment, EquipmentCategory


@override_settings(
    RAZORPAY_KEY_ID="",
    RAZORPAY_KEY_SECRET="",
    RAZORPAY_WEBHOOK_SECRET="",
)
class MarketplaceApiTests(APITestCase):
    def setUp(self):
        temporary_media = TemporaryDirectory()
        media_settings = override_settings(MEDIA_ROOT=temporary_media.name)
        media_settings.enable()
        self.addCleanup(media_settings.disable)
        self.addCleanup(temporary_media.cleanup)
        self.owner = User.objects.create_user(
            email="owner@example.com",
            password="Secure-test-Password-91",
            role=User.Role.OWNER,
        )
        self.farmer = User.objects.create_user(
            email="farmer@example.com",
            password="Secure-test-Password-92",
            role=User.Role.FARMER,
        )
        self.category = EquipmentCategory.objects.get(slug="tractors")
        self.equipment = Equipment.objects.create(
            owner=self.owner,
            category=self.category,
            title="Field tractor",
            description="Owner-listed field tractor.",
            price_per_day=Decimal("1250.00"),
            city="Pune",
            state="Maharashtra",
            status=Equipment.Status.ACTIVE,
        )

    def test_registration_login_and_profile_use_jwt(self):
        registration = self.client.post(
            "/api/v1/auth/register/",
            {
                "email": "new-farmer@example.com",
                "first_name": "Asha",
                "last_name": "Patil",
                "role": "farmer",
                "password": "Secure-test-Password-93",
            },
            format="json",
        )
        self.assertEqual(registration.status_code, 201)
        self.assertEqual(registration.data["user"]["role"], "farmer")
        self.assertNotIn("password", registration.data["user"])

        login = self.client.post(
            "/api/v1/auth/token/",
            {
                "email": "new-farmer@example.com",
                "password": "Secure-test-Password-93",
            },
            format="json",
        )
        self.assertEqual(login.status_code, 200)
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {login.data['access']}"
        )
        profile = self.client.get("/api/v1/auth/me/")
        self.assertEqual(profile.status_code, 200)
        self.assertEqual(profile.data["email"], "new-farmer@example.com")

    def test_registration_cannot_assign_admin_role(self):
        response = self.client.post(
            "/api/v1/auth/register/",
            {
                "email": "attacker@example.com",
                "first_name": "A",
                "last_name": "B",
                "role": "admin",
                "password": "Secure-test-Password-94",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertFalse(User.objects.filter(email="attacker@example.com").exists())

    def test_owner_listing_requires_real_image_and_is_private_until_approved(self):
        self.client.force_authenticate(self.owner)
        data = {
            "title": "Rotavator for rent",
            "description": "A well-maintained rotavator available locally.",
            "price_per_day": "850.00",
            "city": "Nashik",
            "state": "Maharashtra",
            "category_id": self.category.id,
        }
        missing_photo = self.client.post("/api/v1/equipment/", data, format="multipart")
        self.assertEqual(missing_photo.status_code, 400)

        image_buffer = BytesIO()
        Image.new("RGB", (4, 4), color="green").save(image_buffer, format="PNG")
        data["uploads"] = [
            SimpleUploadedFile(
                "rotavator.png", image_buffer.getvalue(), content_type="image/png"
            )
        ]
        created = self.client.post("/api/v1/equipment/", data, format="multipart")
        self.assertEqual(created.status_code, 201, created.data)
        self.assertEqual(created.data["status"], Equipment.Status.PENDING)

        self.client.force_authenticate(self.farmer)
        hidden = self.client.get(f"/api/v1/equipment/{created.data['slug']}/")
        self.assertEqual(hidden.status_code, 404)

    def test_booking_requests_calculate_total_and_reject_overlaps(self):
        self.client.force_authenticate(self.farmer)
        start = date.today() + timedelta(days=3)
        end = start + timedelta(days=1)
        data = {
            "equipment_slug": self.equipment.slug,
            "start_date": start.isoformat(),
            "end_date": end.isoformat(),
        }
        created = self.client.post("/api/v1/bookings/", data, format="json")
        self.assertEqual(created.status_code, 201, created.data)
        self.assertEqual(created.data["total_days"], 2)
        self.assertEqual(Decimal(created.data["total_price"]), Decimal("2500.00"))

        overlap = self.client.post(
            "/api/v1/bookings/",
            {
                **data,
                "start_date": end.isoformat(),
                "end_date": (end + timedelta(days=1)).isoformat(),
            },
            format="json",
        )
        self.assertEqual(overlap.status_code, 400)
        self.assertEqual(Booking.objects.count(), 1)

        self.client.force_authenticate(self.owner)
        accepted = self.client.post(
            f"/api/v1/bookings/{created.data['id']}/transition/",
            {"status": "confirmed"},
            format="json",
        )
        self.assertEqual(accepted.status_code, 200, accepted.data)
        self.assertEqual(accepted.data["status"], Booking.Status.CONFIRMED)

        self.client.force_authenticate(self.farmer)
        unavailable_payment = self.client.post(
            f"/api/v1/payments/bookings/{created.data['id']}/order/",
            {},
            format="json",
        )
        self.assertEqual(unavailable_payment.status_code, 503)
