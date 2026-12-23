from django.contrib import admin

from .models import ContactMessage, Profile, Project, Skill, TimelineEntry

admin.site.site_header = "Portfolio admin"
admin.site.site_title = "Portfolio admin"


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ["name", "role", "location", "available"]


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ["name", "group", "level", "order"]
    list_editable = ["level", "order"]
    list_filter = ["group"]


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ["title", "category", "status", "published", "order"]
    list_editable = ["status", "published", "order"]
    list_filter = ["category", "status"]


@admin.register(TimelineEntry)
class TimelineAdmin(admin.ModelAdmin):
    list_display = ["title", "period", "kind", "order"]
    list_editable = ["order"]


@admin.register(ContactMessage)
class ContactAdmin(admin.ModelAdmin):
    list_display = ["name", "email", "created", "read"]
    list_editable = ["read"]
    readonly_fields = ["name", "email", "message", "created", "ip"]
    search_fields = ["name", "email", "message"]
