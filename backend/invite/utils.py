from django.core.mail import send_mail
from django.conf import settings
def send_invitation_email(invite):
    subject = f"You've been invited to join {invite.group.name} on Vibhaajan!"

    invitation_link = f"http://localhost:3000/invites/{invite.token}"

    message=(
        f"Hi there, \n\n"
        f"{invite.invited_by.username} has  invited you to join the group "
        f"'{invite.group.name}'.\n\n"
        f"Click the link below to join: \n{invitation_link}\n\n"
        f"This link will expire on {invite.expires_at.strftime('%Y-%m-%d')}.\n\n"
        f"Thanks, \n The Vibhaajan Team"
    )

    try:
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [invite.email],
            fail_silently=False,
        )
        print(f"Invitation email sent to {invite.email} for group {invite.group.name}.")
    except Exception as e:
        print(f"Failed to send invitation email to {invite.email}: {e}") 