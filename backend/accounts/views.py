from django.shortcuts import render
from rest_framework.response import Response
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.contrib.auth.hashers import make_password
from django.core.mail import send_mail
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import RegisterSerializer
from .authentication import CookieJWTAuthentication
from .tokens import token_generator
from rest_framework.throttling import ScopedRateThrottle
from .demo import MAX_DEMO_USERS, create_demo_user, demo_user_count, purge_old_demo_users

COOKIE_OPTIONS = {"httponly": True, "secure": True, "samesite": "None"}


def set_auth_cookies(response, refresh):
    response.set_cookie("access_token", str(refresh.access_token), **COOKIE_OPTIONS)
    response.set_cookie("refresh_token", str(refresh), **COOKIE_OPTIONS)

# ---------------- Registration ----------------
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer

    def perform_create(self, serializer):
        # This automatically checks email uniqueness in serializer
        serializer.save()

# ---------------- Login ----------------
class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email")
        password = request.data.get("password")

        if not email or not password:
            return Response({"error": "Email and password required"}, status=400)

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"error": "Invalid credentials"}, status=401)

        # Check password directly
        if not user.check_password(password):
            return Response({"error": "Invalid credentials"}, status=401)

        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        response = Response({"message": "Login successful"})
        set_auth_cookies(response, refresh)
        return response

    
# ---------------- Token Refresh ----------------
class RefreshView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")
        if not refresh_token:
            return Response({"error": "No refresh token"}, status=401)

        refresh = RefreshToken(refresh_token)
        access_token = str(refresh.access_token)

        response = Response({"message": "Token refreshed"})
        response.set_cookie(
            key="access_token",
            value=access_token,
            httponly=True,
            secure=True,
            samesite="None"
        )
        return response

# ---------------- Logout ----------------
class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        response = Response({"message": "Logged out"})
        response.delete_cookie("access_token")
        response.delete_cookie("refresh_token")
        return response

# ---------------- User Detail ----------------
class UserDetailView(APIView):
    authentication_classes = [CookieJWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            "username": request.user.username,
            "email": request.user.email
        })

# ---------------- Forgot Password ----------------
class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email")
        if not email:
            return Response({"error": "Email required"}, status=400)

        try:
            user = User.objects.get(email=email)
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = token_generator.make_token(user)

            reset_link = f"https://career-companion-l6kw.onrender.com/reset-password/{uid}/{token}/"

            send_mail(
                subject="Reset Your Password",
                message=f"Click the link to reset your password: {reset_link}",
                from_email=None,
                recipient_list=[email],
            )
        except User.DoesNotExist:
            pass  # ✅ Don't reveal non-existent accounts

        return Response({"message": "If an account exists, a reset link has been sent"})

# ---------------- Reset Password ----------------
class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, uid, token):
        try:
            uid = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=uid)

            if token_generator.check_token(user, token):
                new_password = request.data.get("password")
                if not new_password:
                    return Response({"error": "Password required"}, status=400)

                user.password = make_password(new_password)
                user.save()
                return Response({"message": "Password reset successful"})
            else:
                return Response({"error": "Invalid or expired token"}, status=400)

        except:
            return Response({"error": "Invalid request"}, status=400)



# ---------------- Demo Login ----------------
class DemoLoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "demo"

    def post(self, request):
        purge_old_demo_users()
        if demo_user_count() >= MAX_DEMO_USERS:
            return Response({"error": "The demo is busy. Please try again shortly."}, status=503)

        user = create_demo_user()
        response = Response({"message": "Demo login successful"})
        set_auth_cookies(response, RefreshToken.for_user(user))
        return response