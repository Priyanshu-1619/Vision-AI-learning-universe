"""
P0 Security Regression Test Suite: Forgot Password Single-Recipient Isolation.
Tests:
1. Seed 3 accounts: user_a@test.com, user_b@test.com, user_c@test.com.
2. User A forgot-password -> assert sendmail called exactly once, recipient list is ['user_a@test.com'],
   Cc/Bcc are empty, and user_b/user_c receive 0 calls.
3. User B forgot-password -> assert ONLY ['user_b@test.com'] receives the email.
4. Unknown email -> assert 0 SMTP calls and identical non-enumerating 200 OK response.
5. Full OTP security lifecycle: wrong OTP rejected, expired OTP rejected, valid OTP resets password once,
   reused OTP rejected, reused resetToken rejected, and old password no longer logs in.
"""
import email
import os
import sys
from pathlib import Path
from unittest import mock
import pytest

# Ensure backend directory is in sys.path
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

# Isolate DB for tests
os.environ["DATA_DIR"] = str(BASE_DIR / "data")
os.environ["AUTH_SECRET_KEY"] = "ailu_master_secret_key_space_universe_2026"
# Ensure SMTP credentials look valid so validation passes during mocked SMTP calls
os.environ["SMTP_HOST"] = "smtp.gmail.com"
os.environ["SMTP_PORT"] = "587"
os.environ["SMTP_EMAIL"] = "nacromancer.ai@gmail.com"
os.environ["SMTP_PASSWORD"] = "abcdefghijklmnop"
os.environ["SMTP_FROM_NAME"] = "AI Learning Universe"
os.environ["SMTP_FROM_EMAIL"] = "nacromancer.ai@gmail.com"
# Clear simulated mode so the code path invokes the smtplib.SMTP context
os.environ.pop("AILU_TEST_MODE", None)
os.environ.pop("TESTING", None)

from fastapi.testclient import TestClient
from main import app
from services import email_service
from routers import auth

client = TestClient(app)


@pytest.fixture(autouse=True)
def clean_database():
    """Ensure clean user and OTP state for each test."""
    conn = auth.get_db()
    with conn:
        conn.execute("DELETE FROM users WHERE email IN ('user_a@test.com', 'user_b@test.com', 'user_c@test.com')")
        conn.execute("DELETE FROM users WHERE username IN ('test_user_a', 'test_user_b', 'test_user_c')")
        conn.execute("DELETE FROM password_reset_otps WHERE user_id NOT IN (SELECT user_id FROM users)")
        conn.execute("DELETE FROM password_reset_tokens WHERE user_id NOT IN (SELECT user_id FROM users)")
        conn.execute("DELETE FROM sessions WHERE user_id NOT IN (SELECT user_id FROM users)")
    email_service.clear_dev_outbox()
    yield
    with conn:
        conn.execute("DELETE FROM users WHERE email IN ('user_a@test.com', 'user_b@test.com', 'user_c@test.com')")
        conn.execute("DELETE FROM users WHERE username IN ('test_user_a', 'test_user_b', 'test_user_c')")
        conn.execute("DELETE FROM password_reset_otps WHERE user_id NOT IN (SELECT user_id FROM users)")
        conn.execute("DELETE FROM password_reset_tokens WHERE user_id NOT IN (SELECT user_id FROM users)")
        conn.execute("DELETE FROM sessions WHERE user_id NOT IN (SELECT user_id FROM users)")


@pytest.fixture
def seed_users():
    """Seed three independent user accounts."""
    users = [
        {"fullName": "User Alpha", "username": "test_user_a", "email": "user_a@test.com", "password": "UserPass#2026A", "confirmPassword": "UserPass#2026A"},
        {"fullName": "User Beta", "username": "test_user_b", "email": "user_b@test.com", "password": "UserPass#2026B", "confirmPassword": "UserPass#2026B"},
        {"fullName": "User Gamma", "username": "test_user_c", "email": "user_c@test.com", "password": "UserPass#2026C", "confirmPassword": "UserPass#2026C"},
    ]
    for u in users:
        r = client.post("/api/auth/register", json=u)
        assert r.status_code == 200, f"Registration failed for {u['email']}: {r.text}"
    return users


@pytest.fixture
def mock_smtp():
    """Mock smtplib.SMTP context to capture all sendmail calls without sending real emails."""
    with mock.patch("smtplib.SMTP") as mock_smtp_cls, mock.patch("smtplib.SMTP_SSL") as mock_ssl_cls:
        mock_server = mock.MagicMock()
        mock_smtp_cls.return_value.__enter__.return_value = mock_server
        mock_ssl_cls.return_value.__enter__.return_value = mock_server
        yield mock_server


def test_scenario_1_user_a_strict_isolation(seed_users, mock_smtp):
    """
    Scenario 1: User A requests password reset.
    Assert sendmail is called exactly once, recipient list is ['user_a@test.com'],
    Cc/Bcc are empty, and user_b / user_c receive 0 calls.
    """
    r = client.post("/api/auth/forgot-password", json={"email": "user_a@test.com"})
    assert r.status_code == 200

    # Verify sendmail was called exactly once
    assert mock_smtp.sendmail.call_count == 1, f"Expected 1 call, got {mock_smtp.sendmail.call_count}"

    from_addr, to_addrs, msg_raw = mock_smtp.sendmail.call_args[0]

    # Verify recipient list is strictly ['user_a@test.com']
    assert to_addrs == ["user_a@test.com"], f"Expected to_addrs=['user_a@test.com'], got {to_addrs}"
    assert "user_b@test.com" not in to_addrs, "Broadcast leak! user_b found in recipient list"
    assert "user_c@test.com" not in to_addrs, "Broadcast leak! user_c found in recipient list"

    # Parse MIME message headers
    parsed = email.message_from_string(msg_raw)
    assert parsed["To"] == "user_a@test.com"
    assert parsed.get("Cc") is None, f"Expected empty Cc, got {parsed.get('Cc')}"
    assert parsed.get("Bcc") is None, f"Expected empty Bcc, got {parsed.get('Bcc')}"


def test_scenario_2_user_b_strict_isolation(seed_users, mock_smtp):
    """
    Scenario 2: User B requests password reset.
    Assert sendmail is called exactly once, recipient list is ONLY ['user_b@test.com'],
    and user_a / user_c receive 0 calls.
    """
    r = client.post("/api/auth/forgot-password", json={"email": "user_b@test.com"})
    assert r.status_code == 200

    assert mock_smtp.sendmail.call_count == 1
    from_addr, to_addrs, msg_raw = mock_smtp.sendmail.call_args[0]

    assert to_addrs == ["user_b@test.com"]
    assert "user_a@test.com" not in to_addrs, "Broadcast leak! user_a found in recipient list"
    assert "user_c@test.com" not in to_addrs, "Broadcast leak! user_c found in recipient list"

    parsed = email.message_from_string(msg_raw)
    assert parsed["To"] == "user_b@test.com"
    assert parsed.get("Cc") is None
    assert parsed.get("Bcc") is None


def test_scenario_3_unregistered_email_zero_dispatch(seed_users, mock_smtp):
    """
    Scenario 3: Unregistered email requests password reset.
    Assert 0 SMTP calls are made, and response payload/status is identical to registered user.
    """
    # 1. Capture response for a registered user (e.g. user_a)
    r_reg = client.post("/api/auth/forgot-password", json={"email": "user_a@test.com"})
    mock_smtp.sendmail.reset_mock()

    # 2. Request for unknown user
    r_unknown = client.post("/api/auth/forgot-password", json={"email": "unknown@test.com"})

    assert r_unknown.status_code == 200
    assert r_unknown.json() == r_reg.json(), "Response payload must be identical to prevent enumeration"

    # Assert 0 SMTP calls were made
    assert mock_smtp.sendmail.call_count == 0, f"Expected 0 calls for unknown user, got {mock_smtp.sendmail.call_count}"


def test_scenario_4_multi_recipient_injection_rejection(seed_users, mock_smtp):
    """
    Scenario 4: Multi-recipient injection attacks (commas, semicolons, CRLF).
    Assert all multi-recipient injection payloads are rejected with 0 SMTP calls.
    """
    payloads = [
        "user_a@test.com, user_b@test.com",
        "user_a@test.com; user_c@test.com",
        "user_a@test.com\r\nBcc: user_b@test.com",
        "user_a@test.com\nTo: user_c@test.com",
    ]
    for p in payloads:
        mock_smtp.sendmail.reset_mock()
        r = client.post("/api/auth/forgot-password", json={"email": p})
        assert r.status_code == 200  # Generic response
        assert mock_smtp.sendmail.call_count == 0, f"SMTP call triggered on malicious injection: {p}"


def test_scenario_5_full_otp_lifecycle_and_security(seed_users, mock_smtp):
    """
    Scenario 5: Full OTP security lifecycle.
    Verify expired OTP fails, wrong OTP fails, valid OTP resets password once,
    reused OTP fails, reused resetToken fails, and old password no longer logs in.
    """
    conn = auth.get_db()

    # 1. Request OTP for user_c
    r = client.post("/api/auth/forgot-password", json={"email": "user_c@test.com"})
    assert r.status_code == 200
    assert mock_smtp.sendmail.call_count == 1

    # Extract OTP code from the outbox helper
    otp_code = email_service.get_latest_otp_for_email("user_c@test.com")
    assert otp_code is not None and len(otp_code) == 6

    # 2. Wrong OTP fails
    r_wrong = client.post("/api/auth/verify-otp", json={"email": "user_c@test.com", "otp": "000000"})
    assert r_wrong.status_code == 400
    assert "incorrect" in r_wrong.text.lower() or "remaining" in r_wrong.text.lower()

    # 3. Expired OTP fails
    with conn:
        conn.execute("UPDATE password_reset_otps SET expires_at = datetime('now', '-5 minutes') WHERE user_id = (SELECT user_id FROM users WHERE email = 'user_c@test.com')")

    r_exp = client.post("/api/auth/verify-otp", json={"email": "user_c@test.com", "otp": otp_code})
    assert r_exp.status_code == 400
    assert "expired" in r_exp.text.lower() or "no active" in r_exp.text.lower()

    # 4. Advance cooldown timestamp and request fresh OTP
    with conn:
        conn.execute("UPDATE password_reset_otps SET created_at = datetime('now', '-2 minutes') WHERE user_id = (SELECT user_id FROM users WHERE email = 'user_c@test.com')")

    mock_smtp.sendmail.reset_mock()
    r_fresh = client.post("/api/auth/forgot-password", json={"email": "user_c@test.com"})
    assert r_fresh.status_code == 200
    assert mock_smtp.sendmail.call_count == 1
    new_otp = email_service.get_latest_otp_for_email("user_c@test.com")

    # 5. Valid OTP verification succeeds and returns single-use resetToken
    r_verify = client.post("/api/auth/verify-otp", json={"email": "user_c@test.com", "otp": new_otp})
    assert r_verify.status_code == 200
    reset_token = r_verify.json().get("resetToken")
    assert reset_token is not None and len(reset_token) > 20

    # 6. Reused OTP fails immediately
    r_reused_otp = client.post("/api/auth/verify-otp", json={"email": "user_c@test.com", "otp": new_otp})
    assert r_reused_otp.status_code == 400
    assert "no active" in r_reused_otp.text.lower() or "expired" in r_reused_otp.text.lower()

    # 7. Valid password reset succeeds
    new_pw = "NewUserPass#2026C"
    r_reset = client.post("/api/auth/reset-password", json={
        "resetToken": reset_token,
        "newPassword": new_pw,
        "confirmPassword": new_pw,
    })
    assert r_reset.status_code == 200

    # 8. Reused resetToken fails
    r_reused_token = client.post("/api/auth/reset-password", json={
        "resetToken": reset_token,
        "newPassword": "AnotherPassword#2027C",
        "confirmPassword": "AnotherPassword#2027C",
    })
    assert r_reused_token.status_code == 400

    # 9. Old password rejected
    r_old_login = client.post("/api/auth/login", json={"identifier": "user_c@test.com", "password": "UserPass#2026C"})
    assert r_old_login.status_code == 401

    # 10. New password succeeds
    r_new_login = client.post("/api/auth/login", json={"identifier": "user_c@test.com", "password": new_pw})
    assert r_new_login.status_code == 200
    assert r_new_login.json()["user"]["email"] == "user_c@test.com"
