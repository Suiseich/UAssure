from django.contrib import admin
from django.urls import path, include
from api.views import attendance_page, dashboard, grades_page

urlpatterns = [
    path('', dashboard, name='dashboard'),
    path('attendance/', attendance_page, name='attendance_page'),
    path('grades/', grades_page, name='grades_page'),
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
]
