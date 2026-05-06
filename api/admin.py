from django.contrib import admin
from .models import Attendance, Course, Grade, Session, User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "email", "role")
    list_filter = ("role",)
    search_fields = ("name", "email")
    ordering = ("id",)


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "teacher")
    list_filter = ("teacher",)
    search_fields = ("name", "teacher__name", "teacher__email")
    ordering = ("id",)


@admin.register(Session)
class SessionAdmin(admin.ModelAdmin):
    list_display = ("id", "course", "date")
    list_filter = ("course", "date")
    search_fields = ("course__name",)
    ordering = ("id",)


@admin.register(Attendance)
class AttendanceAdmin(admin.ModelAdmin):
    list_display = ("id", "student", "session", "status")
    list_filter = ("status", "session__course", "session__date")
    search_fields = ("student__name", "student__email", "session__course__name")
    ordering = ("id",)


@admin.register(Grade)
class GradeAdmin(admin.ModelAdmin):
    list_display = ("id", "student", "course", "score", "is_published")
    list_filter = ("is_published", "course")
    search_fields = ("student__name", "student__email", "course__name")
    ordering = ("id",)
