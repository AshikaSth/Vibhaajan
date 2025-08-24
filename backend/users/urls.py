from django.urls import path
from .views import *
urlpatterns = [
    path("user-info/", UserInfoView.as_view(), name="user-info"),
    path("register/", RegisterView.as_view(), name="register-user"),
    path('login/', LoginView.as_view(), name='user-login'),
    path('logout/', LogoutView.as_view(), name='user-logout'),
    path('refresh/', CookieTokenRefreshView.as_view(), name='token-refresh'),
    path('delete-account/', DeleteAccountView.as_view(), name='delete-account'),
]