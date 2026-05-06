from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import render
from .models import *


def dashboard(request):
    return render(request, 'api/dashboard.html', {'page': 'overview'})


def attendance_page(request):
    return render(request, 'api/dashboard.html', {'page': 'attendance'})


def grades_page(request):
    return render(request, 'api/dashboard.html', {'page': 'grades'})

# MARK ATTENDANCE
@api_view(['POST'])
def mark_attendance(request):
    data = request.data
    attendance = Attendance.objects.create(
        student_id=data['student'],
        session_id=data['session'],
        status=data['status']
    )
    return Response({"message": "Attendance recorded", "id": attendance.id})


# VIEW ATTENDANCE
@api_view(['GET'])
def view_attendance(request):
    data = list(Attendance.objects.values())
    return Response(data)


# INPUT GRADE
@api_view(['POST'])
def input_grade(request):
    data = request.data
    grade = Grade.objects.create(
        student_id=data['student'],
        course_id=data['course'],
        score=data['score']
    )
    return Response({"message": "Grade added", "id": grade.id})


# PUBLISH GRADE
@api_view(['POST'])
def publish_grade(request, id):
    grade = Grade.objects.get(id=id)
    grade.is_published = True
    grade.save()
    return Response({"message": "Grade published"})


# DELETE UNPUBLISHED GRADE
@api_view(['DELETE'])
def delete_unpublished_grade(request, id):
    grade = Grade.objects.get(id=id)

    if grade.is_published:
        return Response(
            {"message": "Published grades cannot be removed from this page"},
            status=status.HTTP_400_BAD_REQUEST
        )

    grade.delete()
    return Response({"message": "Unpublished grade removed"})


# VIEW GRADES
@api_view(['GET'])
def view_grades(request):
    grades = list(Grade.objects.filter(is_published=True).values())
    return Response(grades)


# VIEW UNPUBLISHED GRADES
@api_view(['GET'])
def view_unpublished_grades(request):
    grades = list(Grade.objects.filter(is_published=False).values())
    return Response(grades)
