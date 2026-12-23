from django.core.cache import cache
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .models import Profile, Project, Skill, TimelineEntry
from .views import CACHE_KEY


@receiver([post_save, post_delete])
def bust_cache(sender, **kwargs):
    if sender in (Profile, Project, Skill, TimelineEntry):
        cache.delete(CACHE_KEY)
