from datetime import date, timedelta
from decimal import Decimal
from pathlib import Path
from shutil import copyfile

from django.core.management.base import BaseCommand
from django.conf import settings

from accounts.models import User, UserProfile
from auditlog.models import AuditLog
from bookings.models import Booking
from equipment.models import Equipment, EquipmentCategory, EquipmentImage
from notifications.models import ContactMessage, Notification
from payments.models import Payment
from reviews.models import Review


class Command(BaseCommand):
    help = "Create isolated demo accounts and marketplace activity for local previews."

    def handle(self, *args, **options):
        demo_password = "KrushiDemo@2026"

        admin_user, _ = User.objects.update_or_create(
            email="admin@krushirent.demo",
            defaults={
                "first_name": "Platform",
                "last_name": "Admin",
                "role": User.Role.ADMIN,
                "is_staff": True,
                "is_superuser": True,
                "is_active": True,
            },
        )
        admin_user.set_password(demo_password)
        admin_user.save()

        farmer, _ = User.objects.update_or_create(
            email="farmer@krushirent.demo",
            defaults={
                "first_name": "Asha",
                "last_name": "Patil",
                "role": User.Role.FARMER,
                "is_active": True,
            },
        )
        farmer.set_password(demo_password)
        farmer.save()
        UserProfile.objects.update_or_create(
            user=farmer,
            defaults={
                "phone": "+91 98765 43210",
                "city": "Pune",
                "state": "Maharashtra",
                "bio": "Demonstration farmer account for booking and payment workflows.",
            },
        )

        owner, _ = User.objects.update_or_create(
            email="owner@krushirent.demo",
            defaults={
                "first_name": "Rajesh",
                "last_name": "Shinde",
                "role": User.Role.OWNER,
                "is_active": True,
            },
        )
        owner.set_password(demo_password)
        owner.save()
        UserProfile.objects.update_or_create(
            user=owner,
            defaults={
                "phone": "+91 99876 54321",
                "city": "Satara",
                "state": "Maharashtra",
                "bio": "Demonstration equipment-owner account.",
            },
        )

        tractor_category = EquipmentCategory.objects.get(slug="tractors")
        soil_category = EquipmentCategory.objects.get(slug="soil-preparation")

        frontend_public = settings.BASE_DIR.parent / "frontend" / "public" / "images"
        media_root = Path(settings.MEDIA_ROOT)
        demo_media = media_root / "equipment" / "demo"
        demo_media.mkdir(parents=True, exist_ok=True)

        tractor_source = frontend_public / "hero-farmer-green-field.jpg"
        soil_source = frontend_public / "women-farmers-blue-tractor.jpg"
        tractor_media = demo_media / "field-tractor.jpg"
        soil_media = demo_media / "rotavator.jpg"
        if tractor_source.exists():
            copyfile(tractor_source, tractor_media)
        if soil_source.exists():
            copyfile(soil_source, soil_media)

        tractor, _ = Equipment.objects.update_or_create(
            slug="mahindra-575-di-satara",
            defaults={
                "owner": owner,
                "category": tractor_category,
                "title": "Mahindra 575 DI Tractor",
                "description": "Reliable 47 HP tractor for tilling, sowing, hauling and everyday farm operations. Available with trained operator support.",
                "brand": "Mahindra",
                "model_name": "575 DI",
                "year": 2022,
                "price_per_day": Decimal("2200.00"),
                "city": "Satara",
                "state": "Maharashtra",
                "address": "Satara, Maharashtra",
                "status": Equipment.Status.ACTIVE,
            },
        )
        EquipmentImage.objects.filter(equipment=tractor).delete()
        if tractor_media.exists():
            EquipmentImage.objects.create(
                equipment=tractor,
                image="equipment/demo/field-tractor.jpg",
                alt_text="Mahindra tractor working in a green Indian farmland",
                sort_order=0,
            )

        rotavator, _ = Equipment.objects.update_or_create(
            slug="rotavator-pune",
            defaults={
                "owner": owner,
                "category": soil_category,
                "title": "Heavy Duty Rotavator",
                "description": "Well-maintained rotavator for seedbed preparation and soil mixing. Suitable for medium and large fields.",
                "brand": "FieldKing",
                "model_name": "Heavy Duty 7 ft",
                "year": 2021,
                "price_per_day": Decimal("950.00"),
                "city": "Pune",
                "state": "Maharashtra",
                "address": "Pune, Maharashtra",
                "status": Equipment.Status.ACTIVE,
            },
        )
        EquipmentImage.objects.filter(equipment=rotavator).delete()
        if soil_media.exists():
            EquipmentImage.objects.create(
                equipment=rotavator,
                image="equipment/demo/rotavator.jpg",
                alt_text="Farmers using agricultural machinery in India",
                sort_order=0,
            )

        Booking.objects.filter(farmer=farmer, equipment__owner=owner).exclude(
            status__in=[Booking.Status.COMPLETED, Booking.Status.CONFIRMED, Booking.Status.PENDING]
        ).delete()

        today = date.today()
        pending, _ = Booking.objects.get_or_create(
            farmer=farmer,
            equipment=tractor,
            start_date=today + timedelta(days=7),
            end_date=today + timedelta(days=9),
            defaults={
                "total_days": 3,
                "daily_rate": tractor.price_per_day,
                "total_price": tractor.price_per_day * Decimal("3"),
                "status": Booking.Status.PENDING,
            },
        )

        confirmed, _ = Booking.objects.get_or_create(
            farmer=farmer,
            equipment=rotavator,
            start_date=today + timedelta(days=12),
            end_date=today + timedelta(days=14),
            defaults={
                "total_days": 3,
                "daily_rate": rotavator.price_per_day,
                "total_price": rotavator.price_per_day * Decimal("3"),
                "status": Booking.Status.CONFIRMED,
            },
        )

        completed, _ = Booking.objects.get_or_create(
            farmer=farmer,
            equipment=tractor,
            start_date=today - timedelta(days=15),
            end_date=today - timedelta(days=13),
            defaults={
                "total_days": 3,
                "daily_rate": tractor.price_per_day,
                "total_price": tractor.price_per_day * Decimal("3"),
                "status": Booking.Status.COMPLETED,
            },
        )

        for booking in (confirmed, completed):
            Payment.objects.update_or_create(
                booking=booking,
                defaults={
                    "amount": booking.total_price,
                    "currency": "INR",
                    "status": Payment.Status.PAID,
                    "provider_order_id": f"demo_order_{booking.pk}",
                    "provider_payment_id": f"demo_payment_{booking.pk}",
                },
            )

        Review.objects.get_or_create(
            booking=completed,
            defaults={
                "author": farmer,
                "rating": 5,
                "comment": "Demonstration review: the tractor was delivered on time and worked reliably.",
            },
        )

        notification_specs = [
            (owner, "New booking request", f"{farmer.get_full_name()} requested {pending.equipment.title}.", "/dashboard"),
            (farmer, "Booking confirmed", f"Your request for {confirmed.equipment.title} was confirmed.", "/dashboard"),
            (farmer, "Payment successful", f"Your payment for {completed.equipment.title} was recorded.", "/dashboard"),
        ]
        for user, title, message, target_url in notification_specs:
            Notification.objects.get_or_create(
                user=user,
                title=title,
                message=message,
                defaults={"target_url": target_url},
            )

        ContactMessage.objects.get_or_create(
            email="sanket@krushirent.demo",
            subject="Looking for tractor availability",
            defaults={
                "name": "Sanket Kadam",
                "message": "I need a tractor for 3 days near Pune. Please help me confirm the nearest available listing.",
                "status": ContactMessage.Status.NEW,
            },
        )

        AuditLog.objects.get_or_create(
            actor=admin_user,
            action="demo.seeded",
            object_type="platform",
            object_id="krushirent-demo",
            defaults={"details": {"accounts": 3, "equipment": 2}},
        )

        self.stdout.write(self.style.SUCCESS("Demo accounts and marketplace data are ready."))
        self.stdout.write("Farmer: farmer@krushirent.demo / KrushiDemo@2026")
        self.stdout.write("Owner: owner@krushirent.demo / KrushiDemo@2026")
        self.stdout.write("Admin: admin@krushirent.demo / KrushiDemo@2026")
