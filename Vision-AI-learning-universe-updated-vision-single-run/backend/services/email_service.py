"""
Email Service for AI Learning Universe.
Provides robust Gmail SMTP delivery (STARTTLS port 587) with Google App Passwords,
anti-tamper HTML & text templates, strict recipient separation, and test outbox support.
"""
from __future__ import annotations

import collections
import email.utils
import logging
import os
import re
import smtplib
import socket
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from pathlib import Path
from typing import Dict, Optional, Tuple

logger = logging.getLogger("ailu.email")

# Automatically load environment variables from .env if present
try:
    from dotenv import load_dotenv

    _CURRENT_DIR = Path(__file__).resolve().parent
    _ROOT_ENV = _CURRENT_DIR.parent.parent / ".env"
    _BACKEND_ENV = _CURRENT_DIR.parent / ".env"
    _LOCAL_ENV = Path.cwd() / ".env"

    if _LOCAL_ENV.exists():
        load_dotenv(_LOCAL_ENV)
    elif _ROOT_ENV.exists():
        load_dotenv(_ROOT_ENV)
    elif _BACKEND_ENV.exists():
        load_dotenv(_BACKEND_ENV)
    else:
        load_dotenv()
except ImportError:
    pass

# In-memory test outbox for automated test suites (preserves isolated testing)
_DEV_EMAIL_OUTBOX: collections.deque[Dict[str, str]] = collections.deque(maxlen=50)


def _reload_env() -> None:
    """Reload environment variables dynamically from .env if updated at runtime."""
    try:
        from dotenv import load_dotenv

        _CURRENT_DIR = Path(__file__).resolve().parent
        candidates = [
            _CURRENT_DIR.parent.parent / ".env",
            _CURRENT_DIR.parent / ".env",
            Path.cwd() / ".env",
            Path.cwd() / "Vision-AI-learning-universe-updated-vision-single-run" / ".env",
            Path.cwd() / "backend" / ".env",
        ]
        loaded = False
        for c in candidates:
            if c.exists() and c.is_file():
                load_dotenv(c, override=True)
                loaded = True
        if not loaded:
            load_dotenv(override=True)
    except Exception:
        pass


# ── Configuration Accessors ──────────────────────────────────────────

def get_smtp_host() -> str:
    """SMTP host, defaults to smtp.gmail.com."""
    _reload_env()
    return os.environ.get("SMTP_HOST", "smtp.gmail.com").strip()


def get_smtp_port() -> int:
    """SMTP port, defaults to 587 (STARTTLS)."""
    _reload_env()
    raw = os.environ.get("SMTP_PORT", "587").strip()
    try:
        return int(raw)
    except ValueError:
        return 587


def get_smtp_user() -> str:
    """Sender email address (supports SMTP_EMAIL or SMTP_USERNAME)."""
    _reload_env()
    val = os.environ.get("SMTP_EMAIL", "").strip()
    if not val:
        val = os.environ.get("SMTP_USERNAME", "").strip()
    if not val:
        val = "nacromancer.ai@gmail.com"
    return val


def get_smtp_password() -> str:
    """
    Gmail App Password.
    Automatically strips accidental whitespace or spaces from 16-character Google App Passwords.
    """
    _reload_env()
    pw = os.environ.get("SMTP_PASSWORD", "").strip()
    if not pw:
        pw = os.environ.get("SMTP_PASS", "").strip()
    # Google displays app passwords with spaces like 'abcd efgh ijkl mnop'; remove spaces
    return re.sub(r"\s+", "", pw)


def get_smtp_from_email() -> str:
    """From email address, defaults to SMTP_EMAIL."""
    from_em = os.environ.get("SMTP_FROM_EMAIL", "").strip()
    return from_em if from_em else get_smtp_user()


def get_smtp_from_name() -> str:
    """Display name for sender, defaults to 'AI Learning Universe'."""
    return os.environ.get("SMTP_FROM_NAME", "AI Learning Universe").strip()


def get_smtp_timeout() -> float:
    """Network connection timeout in seconds."""
    try:
        return float(os.environ.get("SMTP_TIMEOUT", "12.0"))
    except ValueError:
        return 12.0


def is_test_mode() -> bool:
    """Check if the service is running under simulated in-memory test suite mode."""
    return (
        os.environ.get("AILU_TEST_MODE") == "1"
        or os.environ.get("TESTING") == "1"
    )


def validate_smtp_configuration() -> Tuple[bool, str]:
    """
    Validate that all required SMTP environment variables are present, consistent, and valid.
    Returns (True, 'Valid') or (False, 'Specific error message detailing missing/invalid variable').
    """
    _reload_env()
    host = os.environ.get("SMTP_HOST", "smtp.gmail.com").strip()
    user = os.environ.get("SMTP_EMAIL", "").strip() or os.environ.get("SMTP_USERNAME", "").strip()
    pw = get_smtp_password()

    if not user:
        return False, "SMTP_EMAIL is missing in your .env file. Please add: SMTP_EMAIL=your_email@gmail.com"

    if not pw:
        return False, "SMTP_PASSWORD is missing in your .env file. Please add: SMTP_PASSWORD=your_16_character_app_password"

    placeholders = (
        "your_gmail_app_password",
        "your_app_password",
        "changeme",
        "placeholder",
        "app_password_here",
    )
    if pw.lower() in placeholders:
        return (
            False,
            "SMTP_PASSWORD in .env is still set to placeholder 'YOUR_GMAIL_APP_PASSWORD'. "
            "Please replace it with your 16-character Google App Password from https://myaccount.google.com/apppasswords"
        )

    if not host:
        return False, "SMTP_HOST is missing in your .env file. Please set: SMTP_HOST=smtp.gmail.com"

    return True, "SMTP configuration is valid."


def is_smtp_configured() -> bool:
    """
    Check if valid, non-placeholder SMTP credentials are provided in the environment.
    """
    valid, _ = validate_smtp_configuration()
    return valid


# ── Test Suite Helpers ───────────────────────────────────────────────

def get_latest_otp_for_email(email: str) -> Optional[str]:
    """Helper for test suites to retrieve the most recent OTP dispatched."""
    norm = email.strip().lower()
    for item in reversed(_DEV_EMAIL_OUTBOX):
        if item.get("to_email") == norm:
            return item.get("otp")
    return None


def clear_dev_outbox() -> None:
    """Clear test outbox."""
    _DEV_EMAIL_OUTBOX.clear()


def get_dev_outbox() -> list[Dict[str, str]]:
    """Return all recorded outbox transmissions."""
    return list(_DEV_EMAIL_OUTBOX)


def get_emails_sent_to(email: str) -> list[Dict[str, str]]:
    """Return all outbox transmissions directed to a specific recipient email."""
    norm = email.strip().lower()
    return [e for e in _DEV_EMAIL_OUTBOX if e.get("to_email") == norm]


# ── Template Renderers (Warm Dark Study Theme) ────────────────────────

def _render_plain_text(full_name: str, otp: str) -> str:
    greeting = f"Hello {full_name}," if full_name else "Hello,"
    return (
        f"{greeting}\n\n"
        "We received a request to reset your password for your AI Learning Universe account.\n\n"
        "Your 6-digit verification code is:\n\n"
        f"  {otp}\n\n"
        "This verification code will expire in 5 minutes and can only be used once.\n\n"
        "SECURITY NOTICE:\n"
        "Never share this verification code with anyone. AI Learning Universe staff will never ask for your code.\n\n"
        "If you did not request a password reset, you can safely ignore this email. Your account remains secure.\n\n"
        "— AI Learning Universe Team\n"
        "https://ai-learning-universe.onrender.com\n"
    )


def _render_html(full_name: str, otp: str) -> str:
    greeting = f"Hello {full_name}," if full_name else "Hello,"
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Learning Universe — Password Reset Verification Code</title>
</head>
<body style="margin:0;padding:0;background-color:#0D0F12;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#F3F4F6;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#0D0F12;padding:40px 16px;">
    <tr>
      <td align="center">
        <!-- Main Card Container -->
        <table role="presentation" width="100%" style="max-width:560px;background-color:#171B22;border:1px solid #262C36;border-radius:8px;overflow:hidden;box-shadow:0 12px 36px rgba(0,0,0,0.45);">
          <!-- Header Banner -->
          <tr>
            <td style="padding:28px 32px 24px 32px;background:linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(56,189,248,0.08) 100%);border-bottom:1px solid #262C36;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <div style="font-size:11px;font-weight:700;letter-spacing:1.5px;color:#10B981;text-transform:uppercase;margin-bottom:6px;">
                      SECURITY VERIFICATION
                    </div>
                    <h1 style="margin:0;font-family:Georgia,'Newsreader',serif;font-size:24px;font-weight:600;color:#F3F4F6;letter-spacing:-0.3px;">
                      AI Learning Universe
                    </h1>
                    <div style="font-size:13px;color:#B0B7C3;margin-top:4px;">
                      Password Reset Authorization
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px 0;font-size:15px;line-height:24px;color:#F3F4F6;">
                {greeting}
              </p>
              <p style="margin:0 0 24px 0;font-size:14px;line-height:22px;color:#B0B7C3;">
                We received a request to reset the password for your AI Learning Universe account. Please use the 6-digit verification code below to authorize your password reset:
              </p>

              <!-- OTP Display Box -->
              <div style="background-color:#12151A;border:1px solid #262C36;border-radius:8px;padding:24px 16px;text-align:center;margin:0 0 24px 0;">
                <div style="font-size:11px;font-weight:700;letter-spacing:1.5px;color:#7C8594;text-transform:uppercase;margin-bottom:10px;">
                  ONE-TIME VERIFICATION CODE
                </div>
                <div style="font-family:'JetBrains Mono','Courier New',Courier,monospace;font-size:38px;font-weight:700;letter-spacing:10px;color:#10B981;padding-left:10px;">
                  {otp}
                </div>
                <div style="display:inline-block;background-color:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.25);border-radius:6px;padding:4px 12px;margin-top:12px;font-size:12px;color:#F59E0B;font-weight:600;">
                  ⏱ Expires in 5 minutes · Single-use only
                </div>
              </div>

              <!-- Security Notice -->
              <div style="background-color:rgba(245,158,11,0.06);border-left:3px solid #F59E0B;border-radius:0 6px 6px 0;padding:12px 14px;margin-bottom:20px;">
                <div style="font-size:12px;color:#F59E0B;font-weight:700;margin-bottom:4px;">
                  ⚠️ SECURITY NOTICE
                </div>
                <div style="font-size:12px;color:#B0B7C3;line-height:18px;">
                  Never share this verification code with anyone. AI Learning Universe administrators and instructors will never ask for your code or password.
                </div>
              </div>

              <!-- Ignore Notice -->
              <p style="margin:0 0 16px 0;font-size:13px;line-height:20px;color:#7C8594;">
                If you did not initiate this password reset request, no action is needed. Your account remains secure and your password will not be changed.
              </p>

              <!-- Footer -->
              <div style="border-top:1px solid #262C36;margin-top:28px;padding-top:20px;font-size:12px;color:#7C8594;line-height:18px;">
                Secure automated transmission by <strong>AI Learning Universe</strong>.<br>
                Interactive Machine Intelligence &amp; Data Science Platform
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


# ── Delivery Core Function ────────────────────────────────────────────

def send_password_reset_otp(to_email: str, full_name: str, otp: str) -> Tuple[bool, str]:
    """
    Sends a 6-digit numeric OTP strictly to ONE validated user email address via Gmail SMTP (STARTTLS port 587).
    Guarantees:
    - Strict single-recipient isolation: recipient cannot be a list or contain multiple addresses.
    - Explicit SMTP envelope to_addrs=[to_norm], preventing CC, BCC, or accidental broadcast.
    - Clear separation of sender (nacromancer.ai@gmail.com) and recipient (to_email).
    - In test mode (AILU_TEST_MODE=1), records to _DEV_EMAIL_OUTBOX without live SMTP traffic.
    - Never prints or logs the OTP value in console or logs.
    - Does not claim success if SMTP delivery fails or credentials are not configured.
    """
    _reload_env()

    if not isinstance(to_email, str):
        return False, "Recipient email must be a single string address."

    to_norm = to_email.strip().lower()

    # Strict header injection & multiple recipient prevention:
    # Reject any commas, semicolons, whitespace, carriage returns, or newlines
    if any(c in to_norm for c in (',', ';', ' ', '\r', '\n')):
        logger.error("Multiple recipients or header injection blocked: '%s'", to_norm)
        return False, "Invalid recipient email address format: multiple recipients not permitted."

    if not re.match(r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$", to_norm):
        return False, "Invalid recipient email address format."

    from_email = get_smtp_from_email()

    # Record strictly isolated recipient to internal outbox
    _DEV_EMAIL_OUTBOX.append({
        "to_email": to_norm,
        "full_name": full_name,
        "otp": otp,
        "from_email": from_email,
        "recipients": [to_norm],
        "cc": [],
        "bcc": [],
    })

    # If running under automated test suite, isolate testing completely: NO real network traffic
    if is_test_mode():
        logger.info("Test mode active: OTP recorded in test outbox for %s (no SMTP traffic).", to_norm)
        return True, "Simulated delivery (test suite mode)."

    # Validate SMTP configuration
    valid, validation_msg = validate_smtp_configuration()
    if not valid:
        logger.warning("Attempted OTP dispatch to %s but SMTP is not configured: %s", to_norm, validation_msg)
        return False, f"SMTP email service is not configured: {validation_msg}"

    host = get_smtp_host()
    port = get_smtp_port()
    user = get_smtp_user()
    password = get_smtp_password()
    from_name = get_smtp_from_name()
    timeout = get_smtp_timeout()

    subject = "AI Learning Universe — Password Reset Verification Code"
    plain_text = _render_plain_text(full_name, otp)
    html_content = _render_html(full_name, otp)

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{from_name} <{from_email}>"
    msg["To"] = to_norm
    # Explicitly ensure CC and BCC headers are absent
    if "Cc" in msg:
        del msg["Cc"]
    if "Bcc" in msg:
        del msg["Bcc"]

    msg["Date"] = email.utils.formatdate(localtime=True)
    sender_domain = from_email.split("@")[-1] if "@" in from_email else "gmail.com"
    msg["Message-ID"] = email.utils.make_msgid(domain=sender_domain)
    msg["Auto-Submitted"] = "auto-generated"
    msg["X-Auto-Response-Suppress"] = "All"
    msg["Reply-To"] = from_email

    msg.attach(MIMEText(plain_text, "plain", "utf-8"))
    msg.attach(MIMEText(html_content, "html", "utf-8"))

    logger.info("Connecting to SMTP %s:%s to send password reset code to %s (sender: %s)...", host, port, to_norm, from_email)

    # Explicit SMTP envelope recipient list with exactly ONE recipient
    envelope_recipients = [to_norm]

    try:
        if port == 465:
            with smtplib.SMTP_SSL(host, port, timeout=timeout) as server:
                server.login(user, password)
                server.sendmail(from_email, envelope_recipients, msg.as_string())
        else:
            with smtplib.SMTP(host, port, timeout=timeout) as server:
                server.ehlo()
                server.starttls()
                server.ehlo()
                server.login(user, password)
                server.sendmail(from_email, envelope_recipients, msg.as_string())

        logger.info("Successfully delivered password reset OTP email to %s via SMTP (%s:%s).", to_norm, host, port)
        return True, "Password reset verification code dispatched to email."

    except smtplib.SMTPAuthenticationError as exc:
        err_msg = (
            "Gmail SMTP authentication failed. Please verify that your Google account allows "
            "App Passwords and that SMTP_PASSWORD is a valid 16-character Google App Password "
            "(not your normal Gmail account password)."
        )
        logger.error("SMTP authentication error for %s: %s", user, exc)
        return False, err_msg

    except smtplib.SMTPServerDisconnected as exc:
        err_msg = (
            f"SMTP server ({host}:{port}) disconnected unexpectedly during transmission. "
            "This commonly occurs when Gmail rejects invalid login credentials or an unrecognized App Password. "
            "Please verify that SMTP_PASSWORD is a valid 16-character Google App Password (not your standard Gmail account password)."
        )
        logger.error("SMTP disconnected during dispatch to %s: %s", to_norm, exc)
        return False, err_msg

    except (smtplib.SMTPConnectError, socket.timeout, TimeoutError, ConnectionRefusedError, OSError) as exc:
        err_msg = (
            f"Unable to connect to SMTP server ({host}:{port}). Connection timed out or was blocked. "
            "Please verify network connectivity."
        )
        logger.error("SMTP connection error to %s:%s: %s", host, port, exc)
        return False, err_msg

    except smtplib.SMTPRecipientsRefused as exc:
        err_msg = f"The recipient email address '{to_norm}' was refused by the mail server."
        logger.error("Recipient %s refused: %s", to_norm, exc)
        return False, err_msg

    except smtplib.SMTPException as exc:
        err_msg = f"SMTP transmission failed: {str(exc)}"
        logger.error("SMTP error sending to %s: %s", to_norm, exc)
        return False, err_msg

    except Exception as exc:
        err_msg = f"Unexpected error delivering verification email: {str(exc)}"
        logger.error("Unexpected error sending email to %s: %s", to_norm, exc)
        return False, err_msg
