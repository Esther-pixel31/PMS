import smtplib
from email.message import EmailMessage
from email.utils import formataddr

from app.core.config import settings


def send_invoice_email(to_email: str, tenant_name: str, invoice_number: str, org_name: str, pdf_bytes: bytes) -> None:
    if not settings.smtp_host or not settings.smtp_from_email:
        raise RuntimeError("SMTP is not configured - set SMTP_HOST and SMTP_FROM_EMAIL in .env")

    msg = EmailMessage()
    msg["Subject"] = f"Invoice {invoice_number} from {org_name}"
    msg["From"] = formataddr((settings.smtp_from_name, settings.smtp_from_email))
    msg["To"] = to_email
    msg.set_content(
        f"Dear {tenant_name},\n\n"
        f"Please find attached your invoice {invoice_number} from {org_name}.\n\n"
        f"Kind regards,\n{org_name}"
    )
    msg.add_attachment(pdf_bytes, maintype="application", subtype="pdf", filename=f"{invoice_number}.pdf")

    if settings.smtp_port == 465:
        with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port) as server:
            if settings.smtp_username and settings.smtp_password:
                server.login(settings.smtp_username, settings.smtp_password)
            server.send_message(msg)
    else:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
            if settings.smtp_use_tls:
                server.starttls()
            if settings.smtp_username and settings.smtp_password:
                server.login(settings.smtp_username, settings.smtp_password)
            server.send_message(msg)