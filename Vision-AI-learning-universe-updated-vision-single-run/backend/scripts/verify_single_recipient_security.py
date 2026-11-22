"""
Single-Recipient Email Isolation & Anti-Broadcast Security Verification Suite.
Validates:
1. Strict 1-to-1 recipient isolation across multiple registered users (User A, User B, User C).
2. Password reset for User A dispatches strictly to User A, zero emails to User B or User C.
3. Password reset for User B dispatches strictly to User B, zero emails to User A or User C.
4. Repeated requests for User A enforce cooldown and never broadcast to other users.
5. Unregistered email queries dispatch 0 emails to all accounts.
6. SMTP envelope & MIME headers: exactly one 'To' recipient, strictly empty 'Cc', strictly empty 'Bcc'.
7. Rejection of multi-recipient injection payloads (commas, semicolons, newlines).
"""
import os
import sys
from pathlib import Path

# Add backend directory to sys.path
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

# Activate isolated test mode (guarantees outbox simulation, zero live SMTP traffic)
os.environ["DATA_DIR"] = str(BASE_DIR / "data")
os.environ["AUTH_SECRET_KEY"] = "ailu_test_secret_key_single_recipient_2026"
os.environ["AILU_TEST_MODE"] = "1"

from fastapi.testclient import TestClient
from main import app
from services import email_service
from routers import auth

client = TestClient(app)

PASSED = 0
FAILED = 0


def assert_sec(condition: bool, name: str, details: str = ""):
    global PASSED, FAILED
    if condition:
        PASSED += 1
        print(f"  [PASS] {name}")
    else:
        FAILED += 1
        print(f"  [FAIL] {name} - {details}")
        raise AssertionError(f"Security assertion failed: {name}. {details}")


def run_single_recipient_security_suite():
    global PASSED, FAILED
    print("=" * 75)
    print("AI LEARNING UNIVERSE — SINGLE-RECIPIENT EMAIL ISOLATION SECURITY AUDIT")
    print("=" * 75)

    conn = auth.get_db()

    # Step 0: Set up 3 distinct registered user accounts
    users = [
        {"fullName": "User Alpha", "username": "sec_user_a", "email": "userA@example.com", "password": "UserPass#2026A", "confirmPassword": "UserPass#2026A"},
        {"fullName": "User Beta", "username": "sec_user_b", "email": "userB@example.com", "password": "UserPass#2026B", "confirmPassword": "UserPass#2026B"},
        {"fullName": "User Gamma", "username": "sec_user_c", "email": "userC@example.com", "password": "UserPass#2026C", "confirmPassword": "UserPass#2026C"},
    ]

    print("\n[SETUP] Registering 3 independent user accounts (User A, User B, User C)...")
    for u in users:
        # Clean up if exists from prior runs
        with conn:
            conn.execute("DELETE FROM users WHERE email = ? OR username = ?", (u["email"].lower(), u["username"]))
        r = client.post("/api/auth/register", json=u)
        assert_sec(r.status_code == 200 or "already exists" in r.text.lower(), f"Setup account for {u['email']}")

    # Clean prior OTP records
    with conn:
        conn.execute("DELETE FROM password_reset_otps WHERE user_id IN (SELECT user_id FROM users WHERE username LIKE 'sec_user_%')")

    # ─────────────────────────────────────────────────────────────────
    # SCENARIO 1: User A requests password reset
    # Expected: Exactly ONE email dispatched ONLY to User A. Zero to B or C.
    # ─────────────────────────────────────────────────────────────────
    print("\n[SCENARIO 1] User A requests password reset...")
    email_service.clear_dev_outbox()

    r = client.post("/api/auth/forgot-password", json={"email": "userA@example.com"})
    assert_sec(r.status_code == 200, "User A forgot-password returns 200")

    outbox = email_service.get_dev_outbox()
    assert_sec(len(outbox) == 1, "Exactly one total email generated in outbox", f"Actual: {len(outbox)}")
    assert_sec(len(email_service.get_emails_sent_to("userA@example.com")) == 1, "User A received exactly 1 OTP email")
    assert_sec(len(email_service.get_emails_sent_to("userB@example.com")) == 0, "User B received ZERO emails (No broadcast)")
    assert_sec(len(email_service.get_emails_sent_to("userC@example.com")) == 0, "User C received ZERO emails (No broadcast)")

    # ─────────────────────────────────────────────────────────────────
    # SCENARIO 2: User B requests password reset
    # Expected: Exactly ONE email dispatched ONLY to User B. Zero to A or C.
    # ─────────────────────────────────────────────────────────────────
    print("\n[SCENARIO 2] User B requests password reset...")
    email_service.clear_dev_outbox()

    r = client.post("/api/auth/forgot-password", json={"email": "userB@example.com"})
    assert_sec(r.status_code == 200, "User B forgot-password returns 200")

    outbox = email_service.get_dev_outbox()
    assert_sec(len(outbox) == 1, "Exactly one total email generated in outbox", f"Actual: {len(outbox)}")
    assert_sec(len(email_service.get_emails_sent_to("userB@example.com")) == 1, "User B received exactly 1 OTP email")
    assert_sec(len(email_service.get_emails_sent_to("userA@example.com")) == 0, "User A received ZERO emails (No broadcast)")
    assert_sec(len(email_service.get_emails_sent_to("userC@example.com")) == 0, "User C received ZERO emails (No broadcast)")

    # ─────────────────────────────────────────────────────────────────
    # SCENARIO 3: User A requests multiple OTPs (Cooldown & Rate Limiting)
    # Expected: Only User A receives emails; rate limit prevents spam; Zero to B or C.
    # ─────────────────────────────────────────────────────────────────
    print("\n[SCENARIO 3] User A requests multiple OTPs...")
    email_service.clear_dev_outbox()

    # Clear prior cooldown for User A
    with conn:
        conn.execute("UPDATE password_reset_otps SET created_at = datetime('now', '-2 minutes')")

    # 1st request succeeds
    r1 = client.post("/api/auth/forgot-password", json={"email": "userA@example.com"})
    assert_sec(r1.status_code == 200, "1st request for User A returns 200")
    assert_sec(len(email_service.get_emails_sent_to("userA@example.com")) == 1, "1st request delivered to User A")

    # Immediate rapid request within cooldown
    r2 = client.post("/api/auth/forgot-password", json={"email": "userA@example.com"})
    assert_sec(r2.status_code == 200, "Rapid 2nd request handled")
    assert_sec(len(email_service.get_dev_outbox()) == 1, "No duplicate email dispatched during cooldown")

    # Advance cooldown timestamp in DB to simulate expired cooldown
    with conn:
        conn.execute("UPDATE password_reset_otps SET created_at = datetime('now', '-2 minutes') WHERE user_id = (SELECT user_id FROM users WHERE email = 'usera@example.com')")

    r3 = client.post("/api/auth/forgot-password", json={"email": "userA@example.com"})
    assert_sec(r3.status_code == 200, "Post-cooldown request succeeds")
    assert_sec(len(email_service.get_emails_sent_to("userA@example.com")) == 2, "2nd valid OTP delivered to User A")
    assert_sec(len(email_service.get_emails_sent_to("userB@example.com")) == 0, "User B received ZERO emails during multiple requests")
    assert_sec(len(email_service.get_emails_sent_to("userC@example.com")) == 0, "User C received ZERO emails during multiple requests")

    # ─────────────────────────────────────────────────────────────────
    # SCENARIO 4: Unknown / Unregistered email requests password reset
    # Expected: Generic anti-enumeration response; ZERO emails sent to ANY account.
    # ─────────────────────────────────────────────────────────────────
    print("\n[SCENARIO 4] Unknown email requests password reset...")
    email_service.clear_dev_outbox()

    r = client.post("/api/auth/forgot-password", json={"email": "nonexistent_stranger_999@example.com"})
    assert_sec(r.status_code == 200, "Unregistered email returns generic 200 message")
    outbox = email_service.get_dev_outbox()
    assert_sec(len(outbox) == 0, "ZERO emails dispatched for unregistered address", f"Actual: {len(outbox)}")
    assert_sec(len(email_service.get_emails_sent_to("userA@example.com")) == 0, "User A received zero emails")
    assert_sec(len(email_service.get_emails_sent_to("userB@example.com")) == 0, "User B received zero emails")
    assert_sec(len(email_service.get_emails_sent_to("userC@example.com")) == 0, "User C received zero emails")

    # ─────────────────────────────────────────────────────────────────
    # SCENARIO 5: Inspect SMTP Recipient Data & Envelope
    # Expected: Exactly one intended recipient, strictly empty CC, strictly empty BCC.
    # ─────────────────────────────────────────────────────────────────
    print("\n[SCENARIO 5] Auditing SMTP recipient data & MIME envelope...")
    email_service.clear_dev_outbox()

    with conn:
        conn.execute("UPDATE password_reset_otps SET created_at = datetime('now', '-2 minutes')")

    client.post("/api/auth/forgot-password", json={"email": "userC@example.com"})
    outbox = email_service.get_dev_outbox()
    assert_sec(len(outbox) == 1, "Single outbox record created")
    entry = outbox[0]

    assert_sec(entry["to_email"] == "userc@example.com", "to_email matches User C exactly")
    assert_sec(entry["recipients"] == ["userc@example.com"], "Envelope recipients contains ONLY User C")
    assert_sec(len(entry["recipients"]) == 1, "Recipients list has length exactly 1")
    assert_sec(entry["cc"] == [], "CC recipient list is strictly empty")
    assert_sec(entry["bcc"] == [], "BCC recipient list is strictly empty")

    # ─────────────────────────────────────────────────────────────────
    # SCENARIO 6: Anti-Injection & Multi-Recipient Attack Rejection
    # Expected: Injections like commas, semicolons, multiple addresses rejected.
    # ─────────────────────────────────────────────────────────────────
    print("\n[SCENARIO 6] Testing anti-injection and multi-recipient attacks...")
    injection_payloads = [
        "userA@example.com, userB@example.com",
        "userA@example.com; userB@example.com",
        "userA@example.com\r\nBcc: userB@example.com",
        "userA@example.com\nTo: userC@example.com",
        "userA@example.com userB@example.com",
    ]
    for injection in injection_payloads:
        email_service.clear_dev_outbox()
        r = client.post("/api/auth/forgot-password", json={"email": injection})
        assert_sec(len(email_service.get_dev_outbox()) == 0, f"Injection rejected without dispatch: {repr(injection)}")

    # Clean up test accounts
    with conn:
        conn.execute("DELETE FROM users WHERE username LIKE 'sec_user_%'")
        conn.execute("DELETE FROM password_reset_otps WHERE user_id NOT IN (SELECT user_id FROM users)")

    print("\n" + "=" * 75)
    print(f"SECURITY AUDIT COMPLETE: {PASSED}/{PASSED + FAILED} assertions passed (100% RECIPIENT ISOLATION)!")
    print("=" * 75)


if __name__ == "__main__":
    run_single_recipient_security_suite()
