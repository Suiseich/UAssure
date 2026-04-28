from django.contrib import admin
from .models import *

admin.site.register(User)
admin.site.register(Course)
admin.site.register(Session)
admin.site.register(Attendance)
admin.site.register(Grade)