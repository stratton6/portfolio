from django.db import models


class Profile(models.Model):
    """Singleton holding the owner's public profile. Lists live in JSON fields."""

    name = models.CharField(max_length=120)
    short_name = models.CharField(max_length=40)
    role = models.CharField(max_length=120)
    roles = models.JSONField(default=list, blank=True)
    location = models.CharField(max_length=120)
    timezone = models.CharField(max_length=64, default="Africa/Dar_es_Salaam")
    available = models.BooleanField(default=True)
    availability = models.CharField(max_length=160, blank=True)
    intro = models.TextField()
    about = models.JSONField(default=list, blank=True)
    email = models.EmailField()
    phone = models.CharField(max_length=40, blank=True)
    whatsapp = models.URLField(blank=True)
    github = models.URLField(blank=True)
    cv = models.CharField(max_length=255, blank=True)
    photo = models.CharField(max_length=255, blank=True)
    stats = models.JSONField(default=list, blank=True)
    traits = models.JSONField(default=list, blank=True)
    tools = models.JSONField(default=list, blank=True)

    def __str__(self):
        return self.name


class Skill(models.Model):
    group = models.CharField(max_length=60)
    name = models.CharField(max_length=80)
    level = models.PositiveSmallIntegerField(help_text="0–100")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return f"{self.group} · {self.name}"


class Project(models.Model):
    CATEGORY_CHOICES = [("web", "Web"), ("programs", "Programs")]
    STATUS_CHOICES = [("live", "Live"), ("building", "In progress"), ("done", "Completed")]

    title = models.CharField(max_length=160)
    kicker = models.CharField(max_length=120, blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default="web")
    year = models.CharField(max_length=12, blank=True)
    description = models.TextField()
    tags = models.JSONField(default=list, blank=True)
    url = models.URLField(blank=True)
    link_label = models.CharField(max_length=60, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="live")
    order = models.PositiveIntegerField(default=0)
    published = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.title


class TimelineEntry(models.Model):
    KIND_CHOICES = [("education", "Education"), ("certification", "Certification"), ("work", "Work")]

    period = models.CharField(max_length=40)
    title = models.CharField(max_length=160)
    org = models.CharField(max_length=160, blank=True)
    kind = models.CharField(max_length=20, choices=KIND_CHOICES, default="education")
    text = models.TextField(blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name_plural = "timeline entries"

    def __str__(self):
        return f"{self.period} · {self.title}"


class ContactMessage(models.Model):
    name = models.CharField(max_length=120)
    email = models.EmailField()
    message = models.TextField(max_length=5000)
    created = models.DateTimeField(auto_now_add=True)
    ip = models.GenericIPAddressField(null=True, blank=True)
    read = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created"]

    def __str__(self):
        return f"{self.name} <{self.email}>"
