import json
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction

from portfolio.models import Profile, Project, Skill, TimelineEntry

CONTENT = Path(__file__).resolve().parents[2] / "content.json"


class Command(BaseCommand):
    help = "Load portfolio content from portfolio/content.json (replaces existing content)."

    @transaction.atomic
    def handle(self, *args, **opts):
        data = json.loads(CONTENT.read_text())

        Profile.objects.all().delete()
        Profile.objects.create(**data["profile"], tools=data["tools"])

        Skill.objects.all().delete()
        Skill.objects.bulk_create(Skill(order=i, **s) for i, s in enumerate(data["skills"]))

        Project.objects.all().delete()
        Project.objects.bulk_create(Project(order=i, **p) for i, p in enumerate(data["projects"]))

        TimelineEntry.objects.all().delete()
        TimelineEntry.objects.bulk_create(TimelineEntry(order=i, **t) for i, t in enumerate(data["timeline"]))

        self.stdout.write(self.style.SUCCESS("Portfolio content seeded."))
