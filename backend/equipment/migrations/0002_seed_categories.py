from django.db import migrations


CATEGORIES = [
    ("Tractors", "tractors", "Tractors for tilling, hauling and everyday farm operations.", 1),
    ("Harvesters", "harvesters", "Harvesting equipment for seasonal crop work.", 2),
    ("Soil preparation", "soil-preparation", "Rotavators, cultivators and ploughs for field preparation.", 3),
    ("Seed drills", "seed-drills", "Seed drills and planters for accurate sowing.", 4),
    ("Sprayers", "sprayers", "Agricultural sprayers for crop care.", 5),
    ("Other equipment", "other-equipment", "Additional machinery and equipment used on farms.", 6),
]


def add_categories(apps, schema_editor):
    category_model = apps.get_model("equipment", "EquipmentCategory")
    for name, slug, description, order in CATEGORIES:
        category_model.objects.get_or_create(
            slug=slug,
            defaults={
                "name": name,
                "description": description,
                "sort_order": order,
                "is_active": True,
            },
        )


def remove_categories(apps, schema_editor):
    category_model = apps.get_model("equipment", "EquipmentCategory")
    category_model.objects.filter(slug__in=[item[1] for item in CATEGORIES]).delete()


class Migration(migrations.Migration):
    dependencies = [("equipment", "0001_initial")]
    operations = [migrations.RunPython(add_categories, remove_categories)]
