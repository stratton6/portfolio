from rest_framework import serializers

from .models import ContactMessage, Profile, Project, Skill, TimelineEntry


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        exclude = ["id"]


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ["group", "name", "level"]


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ["title", "kicker", "category", "year", "description", "tags", "url", "link_label", "status"]


class TimelineSerializer(serializers.ModelSerializer):
    class Meta:
        model = TimelineEntry
        fields = ["period", "title", "org", "kind", "text"]


class ContactSerializer(serializers.ModelSerializer):
    # Honeypot: real visitors never see or fill this field.
    company = serializers.CharField(required=False, allow_blank=True, write_only=True)

    class Meta:
        model = ContactMessage
        fields = ["name", "email", "message", "company"]

    def validate_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Please enter your name.")
        return value

    def validate_message(self, value):
        value = value.strip()
        if len(value) < 10:
            raise serializers.ValidationError("Your message should be at least 10 characters.")
        return value

    def create(self, validated_data):
        validated_data.pop("company", None)
        return super().create(validated_data)
