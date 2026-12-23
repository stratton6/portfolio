from django.contrib import admin
from django.urls import include, path, re_path

from portfolio.views import spa

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("portfolio.urls")),
    # Everything else is the React single-page app.
    re_path(r"^(?!api/|admin/|static/).*$", spa),
]
