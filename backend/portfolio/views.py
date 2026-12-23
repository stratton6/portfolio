import logging

from django.conf import settings
from django.core.cache import cache
from django.core.mail import send_mail
from django.http import FileResponse, Http404
from rest_framework import status
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from .models import Profile, Project, Skill, TimelineEntry
from .serializers import (
    ContactSerializer,
    ProfileSerializer,
    ProjectSerializer,
    SkillSerializer,
    TimelineSerializer,
)

log = logging.getLogger(__name__)
CACHE_KEY = "portfolio:payload"


@api_view(["GET"])
def portfolio(request):
    """Everything the front end needs, in one request."""
    payload = cache.get(CACHE_KEY)
    if payload is None:
        profile = Profile.objects.first()
        if profile is None:
            return Response({"detail": "Portfolio not seeded. Run `manage.py seed_portfolio`."}, status=503)
        payload = {
            "profile": ProfileSerializer(profile).data,
            "tools": profile.tools,
            "skills": SkillSerializer(Skill.objects.all(), many=True).data,
            "projects": ProjectSerializer(Project.objects.filter(published=True), many=True).data,
            "timeline": TimelineSerializer(TimelineEntry.objects.all(), many=True).data,
        }
        cache.set(CACHE_KEY, payload, 60 * 5)
    return Response(payload)


class ContactThrottle(AnonRateThrottle):
    rate = "5/hour"


@api_view(["POST"])
@throttle_classes([ContactThrottle])
def contact(request):
    serializer = ContactSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    # Silently accept bot submissions that fill the honeypot.
    if serializer.validated_data.get("company"):
        return Response({"ok": True}, status=status.HTTP_201_CREATED)

    msg = serializer.save(ip=request.META.get("REMOTE_ADDR"))

    if settings.CONTACT_NOTIFY_EMAIL:
        try:
            send_mail(
                subject=f"Portfolio message from {msg.name}",
                message=f"{msg.message}\n\n— {msg.name} <{msg.email}>",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[settings.CONTACT_NOTIFY_EMAIL],
                fail_silently=False,
            )
        except Exception:  # message is stored either way
            log.exception("Contact email notification failed")

    return Response({"ok": True}, status=status.HTTP_201_CREATED)


@api_view(["GET"])
def health(request):
    return Response({"ok": True})


def spa(request, *args, **kwargs):
    """Serve the built React app for every non-API route."""
    index = settings.FRONTEND_DIST / "index.html"
    if not index.exists():
        raise Http404("Front end not built. Run `npm run build` in frontend/.")
    return FileResponse(open(index, "rb"), content_type="text/html")
