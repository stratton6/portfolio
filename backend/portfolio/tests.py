from django.core.management import call_command
from django.test import TestCase

from .models import ContactMessage


class ApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_portfolio", verbosity=0)

    def test_portfolio_payload(self):
        res = self.client.get("/api/portfolio/")
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual(body["profile"]["name"], "Elisha Straton Kimario")
        self.assertTrue(body["projects"])
        self.assertTrue(body["skills"])
        self.assertTrue(body["timeline"])

    def test_contact_valid(self):
        res = self.client.post(
            "/api/contact/",
            {"name": "Asha", "email": "asha@example.com", "message": "Hello, let's collaborate!"},
            content_type="application/json",
        )
        self.assertEqual(res.status_code, 201)
        self.assertEqual(ContactMessage.objects.count(), 1)

    def test_contact_invalid(self):
        res = self.client.post(
            "/api/contact/", {"name": "", "email": "nope", "message": "hi"}, content_type="application/json"
        )
        self.assertEqual(res.status_code, 400)
        self.assertEqual(set(res.json()), {"name", "email", "message"})

    def test_contact_honeypot(self):
        res = self.client.post(
            "/api/contact/",
            {"name": "Bot", "email": "bot@example.com", "message": "Buy cheap things now!!", "company": "spam"},
            content_type="application/json",
        )
        self.assertEqual(res.status_code, 201)
        self.assertEqual(ContactMessage.objects.count(), 0)
