from django.shortcuts import render
from rest_framework.generics import RetrieveUpdateAPIView, CreateAPIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from .serializers import *
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework_simplejwt.exceptions import InvalidToken, ExpiredTokenError

class UserInfoView(RetrieveUpdateAPIView):
    permission_classes = (IsAuthenticated,)

    def get_object(self):
        return self.request.user
    
    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return UserProfileUpdateSerializer
        return CustomUserSerializer

class RegisterView(CreateAPIView):
    permission_classes = (AllowAny,)
    serializer_class= RegisterSerializer

class LoginView(APIView):
    permission_classes = (AllowAny,)

    @extend_schema(
    request=LoginUserSerializer,
    responses={200: None}
    )
    def post(self, request):
        serializer = LoginUserSerializer(data = request.data)

        if serializer.is_valid():
            user=serializer.validated_data
            refresh = RefreshToken.for_user(user)
            access_token = str(refresh.access_token)
            

            response = Response({
                "message": "Login successful",
                "user": CustomUserSerializer(user).data,
                "access": access_token,  
                "refresh": str(refresh),
            }, status= status.HTTP_200_OK)

            

            response.set_cookie(key ="access_token", value = access_token, httponly=True, secure=False, samesite="Lax", path="/")

            response.set_cookie(key="refresh_token", value=str(refresh), httponly=True, secure=False, samesite="Lax", path="/")

            return response
        return Response( 
            {"error": "Invalid credentials", "details": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST
        )
    
class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")
        if refresh_token:
            try:
                refresh=RefreshToken(refresh_token)
                refresh.blacklist()
            except Exception as e:
                return Response({"error": f"Error in validating the token: {str(e)}"}, status = status.HTTP_BAD_REQUEST)
        response = Response({"message": "Succesfully logged out!"}, status=status.HTTP_200_OK)
        response.delete_cookie("access_token")
        response.delete_cookie("refresh_token")

        return response
                
class CookieTokenRefreshView(TokenRefreshView):
    permission_classes = [AllowAny]

    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")

        if not refresh_token:
            return Response({"error": "No refresh token provided."}, status=status.HTTP_401_UNAUTHORIZED)

        try:
            refresh = RefreshToken(refresh_token)
            new_access_token = str(refresh.access_token)
            
            response = Response({"access": new_access_token}, status=status.HTTP_200_OK)
            response.set_cookie(key="access_token", value=new_access_token, httponly=True, secure=False, samesite="Lax", path="/")
            return response

        except InvalidToken:
            return Response({"error": "Invalid token"}, status=status.HTTP_401_UNAUTHORIZED)

class DeleteAccountView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        user = request.user
        user.delete()
        return Response({"message": "Account deleted successfully"})