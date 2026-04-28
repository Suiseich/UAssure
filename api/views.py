from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import *

# MARK ATTENDANCE
@api_view(['POST'])
def mark_attendance(request):
    data = request.data
    Attendance.objects.create(
        student_id=data['student'],
        session_id=data['session'],
        status=data['status']
    )
    return Response({"message": "Attendance recorded"})


# VIEW ATTENDANCE
@api_view(['GET'])
def view_attendance(request):
    data = list(Attendance.objects.values())
    return Response(data)


# INPUT GRADE
@api_view(['POST'])
def input_grade(request):
    data = request.data
    Grade.objects.create(
        student_id=data['student'],
        course_id=data['course'],
        score=data['score']
    )
    return Response({"message": "Grade added"})


# PUBLISH GRADE
@api_view(['POST'])
def publish_grade(request, id):
    grade = Grade.objects.get(id=id)
    grade.is_published = True
    grade.save()
    return Response({"message": "Grade published"})


# VIEW GRADES
@api_view(['GET'])
def view_grades(request):
    grades = list(Grade.objects.filter(is_published=True).values())
    return Response(grades)