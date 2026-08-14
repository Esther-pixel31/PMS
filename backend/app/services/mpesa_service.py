import base64
import requests
from datetime import datetime

from app.core.config import settings

BASE_URL = (
    "https://sandbox.safaricom.co.ke" if settings.mpesa_env == "sandbox"
    else "https://api.safaricom.co.ke"
)


def get_access_token() -> str:
    auth = base64.b64encode(f"{settings.mpesa_consumer_key}:{settings.mpesa_consumer_secret}".encode()).decode()
    res = requests.get(
        f"{BASE_URL}/oauth/v1/generate?grant_type=client_credentials",
        headers={"Authorization": f"Basic {auth}"},
    )
    res.raise_for_status()
    return res.json()["access_token"]


def initiate_stk_push(phone_number: str, amount: int, account_reference: str, description: str) -> dict:
    """Triggers the M-Pesa prompt on the tenant's/landlord's phone."""
    token = get_access_token()
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    password = base64.b64encode(
        f"{settings.mpesa_shortcode}{settings.mpesa_passkey}{timestamp}".encode()
    ).decode()

    # Phone must be in 254XXXXXXXXX format
    phone = phone_number.strip().lstrip("+")
    if phone.startswith("0"):
        phone = "254" + phone[1:]

    payload = {
        "BusinessShortCode": settings.mpesa_shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": amount,
        "PartyA": phone,
        "PartyB": settings.mpesa_shortcode,
        "PhoneNumber": phone,
        "CallBackURL": settings.mpesa_callback_url,
        "AccountReference": account_reference,
        "TransactionDesc": description,
    }

    res = requests.post(
        f"{BASE_URL}/mpesa/stkpush/v1/processrequest",
        json=payload,
        headers={"Authorization": f"Bearer {token}"},
    )
    res.raise_for_status()
    return res.json()