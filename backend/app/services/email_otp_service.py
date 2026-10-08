import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.utils import formataddr
from app.core.config import settings

TEMPLATE_PATH = os.path.join(os.path.dirname(__file__), "..", "templates", "otp_email.html")


def _build_otp_email_html(otp_code: str) -> str:
    with open(TEMPLATE_PATH, "r") as f:
        template = f.read()
    return template.replace("{{otp_code}}", otp_code)


def send_otp_email(to_email: str, otp_code: str):
    if not settings.smtp_host or not settings.smtp_username:
        raise RuntimeError("Email is not configured - set SMTP settings in .env")

    subject = "Your Nyumbani Homes verification code"
    plain_body = f"Your verification code is: {otp_code}\n\nThis code expires in 10 minutes."
    html_body = _build_otp_email_html(otp_code)

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    from_address = settings.smtp_from_email or settings.smtp_username
    # A display name makes inboxes show "Nyumbani Homes" instead of "noreply".
    msg["From"] = formataddr((settings.smtp_from_name, from_address))
    msg["To"] = to_email

    msg.attach(MIMEText(plain_body, "plain"))
    msg.attach(MIMEText(html_body, "html"))

    if settings.smtp_port == 465:
        with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port) as server:
            server.login(settings.smtp_username, settings.smtp_password)
            server.sendmail(from_address, [to_email], msg.as_string())
    else:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
            if settings.smtp_use_tls:
                server.starttls()
            server.login(settings.smtp_username, settings.smtp_password)
            server.sendmail(from_address, [to_email], msg.as_string())