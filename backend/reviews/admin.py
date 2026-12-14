from django.contrib import admin

from reviews.models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("booking", "author", "rating", "created_at")
    list_filter = ("rating",)
    search_fields = ("author__email", "booking__equipment__title")
    readonly_fields = ("booking", "author", "rating", "comment", "created_at")
