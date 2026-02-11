import os, time, re
import requests
from flask import Flask, request, jsonify
from dotenv import load_dotenv

load_dotenv()
BOT_TOKEN = os.getenv("BOT_TOKEN")
CHAT_ID = os.getenv("CHAT_ID")

app = Flask(__name__)
_last = {}

def send_telegram(text: str):
    url = f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage"
    r = requests.post(url, json={"chat_id": CHAT_ID, "text": text}, timeout=15)
    r.raise_for_status()

def clean(s):
    return (s or "").strip()

def valid_phone(p):
    p = p.replace(" ", "").replace("-", "")
    return bool(re.fullmatch(r"\+?\d{7,15}", p))

@app.post("/api/signup")
def signup():
    ip = request.headers.get("X-Forwarded-For", request.remote_addr) or "unknown"
    now = time.time()
    if ip in _last and now - _last[ip] < 10:
        return jsonify(ok=False, error="Juda tez yuboryapsiz. 10 soniya kuting."), 429

    data = request.get_json(silent=True) or {}
    country = clean(data.get("country"))
    first = clean(data.get("firstName"))
    last = clean(data.get("lastName"))
    phone = clean(data.get("phone"))

    if not country:
        return jsonify(ok=False, error="Davlat tanlanmagan."), 400
    if len(first) < 2 or len(last) < 2:
        return jsonify(ok=False, error="Ism/familya noto‘g‘ri."), 400
    if not valid_phone(phone):
        return jsonify(ok=False, error="Telefon raqam noto‘g‘ri."), 400

    msg = (
        "📝 Yangi ro‘yxatdan o‘tish\n\n"
        f"🌍 Davlat: {country}\n"
        f"👤 Ism: {first} {last}\n"
        f"📞 Tel: {phone}\n"
    )

    try:
        send_telegram(msg)
    except Exception as e:
        return jsonify(ok=False, error=f"Telegramga yuborilmadi: {e}"), 500

    _last[ip] = now
    return jsonify(ok=True)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
