from django.urls import path
from . import views

urlpatterns = [
    path('attendance/mark/', views.mark_attendance),
    path('attendance/view/', views.view_attendance),

    path('grades/input/', views.input_grade),
    path('grades/publish/<int:id>/', views.publish_grade),
    path('grades/delete/<int:id>/', views.delete_unpublished_grade),
    path('grades/unpublished/', views.view_unpublished_grades),
    path('grades/view/', views.view_grades),
]
