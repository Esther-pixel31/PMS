import smtplib
from email.mime.text import MIMEText
from app.core.config import settings


def send_otp_email(to_email: str, otp_code: str):
    if not settings.smtp_host or not settings.smtp_username:
        raise RuntimeError("Email is not configured - set SMTP settings in .env")

    subject = "Your Nyumbani Homes verification code"
    body = f"Your verification code is: {otp_code}\n\nThis code expires in 10 minutes."

    msg = MIMEText(body)
    msg["Subject"] = subject
    msg["From"] = settings.smtp_from_email or settings.smtp_username
    msg["To"] = to_email

    with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
        if settings.smtp_use_tls:
            server.starttls()
        server.login(settings.smtp_username, settings.smtp_password)
        server.sendmail(msg["From"], [to_email], msg.as_string())