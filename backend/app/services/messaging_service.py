import africastalking
from twilio.rest import Client
from app.core.config import settings

_at_initialized = False


def _init_africastalking():
    global _at_initialized
    if not _at_initialized:
        if not settings.africastalking_username or not settings.africastalking_api_key:
            raise RuntimeError("Africa's Talking is not configured - set AFRICASTALKING_USERNAME and AFRICASTALKING_API_KEY in .env")
        africastalking.initialize(settings.africastalking_username, settings.africastalking_api_key)
        _at_initialized = True


def _get_twilio_client() -> Client:
    if not settings.twilio_account_sid or not settings.twilio_auth_token:
        raise RuntimeError("Twilio is not configured - set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in .env")
    return Client(settings.twilio_account_sid, settings.twilio_auth_token)


def _format_phone(phone: str) -> str:
    phone = phone.strip().lstrip("+")
    if phone.startswith("0"):
        phone = "254" + phone[1:]
    return f"+{phone}"


def send_whatsapp_invoice(to_phone: str, tenant_name: str, invoice_number: str, org_name: str, pdf_url: str) -> None:
    """Sends the invoice as a WhatsApp message with a link to download the PDF.
    NOTE: Twilio sandbox mode - recipient must have joined the sandbox first."""
    client = _get_twilio_client()
    formatted = _format_phone(to_phone)

    client.messages.create(
        from_=settings.twilio_whatsapp_number,
        to=f"whatsapp:{formatted}",
        body=(
            f"Hi {tenant_name}, your invoice {invoice_number} from {org_name} is ready.\n"
            f"Download it here: {pdf_url}"
        ),
    )


def send_sms_invoice(to_phone: str, tenant_name: str, invoice_number: str, org_name: str, pdf_url: str) -> None:
    """Sends an SMS via Africa's Talking - for tenants without WhatsApp."""
    _init_africastalking()
    sms = africastalking.SMS
    formatted = _format_phone(to_phone)

    message = (
        f"Hi {tenant_name}, invoice {invoice_number} from {org_name} is ready. "
        f"View it here: {pdf_url}"
    )

    response = sms.send(message, [formatted])

    recipients = response.get("SMSMessageData", {}).get("Recipients", [])
    if recipients and recipients[0].get("status") != "Success":
        raise RuntimeError(f"SMS failed: {recipients[0].get('status')}")


def send_verification_sms(to_phone: str, otp_code: str) -> None:
    """Sends a phone-number verification code via SMS - used in Settings."""
    _init_africastalking()
    sms = africastalking.SMS
    formatted = _format_phone(to_phone)

    message = f"Your Nyumbani Homes verification code is: {otp_code}. It expires in 10 minutes."

    response = sms.send(message, [formatted])

    recipients = response.get("SMSMessageData", {}).get("Recipients", [])
    if recipients and recipients[0].get("status") != "Success":
        raise RuntimeError(f"SMS failed: {recipients[0].get('status')}")