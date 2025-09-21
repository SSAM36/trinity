import os
from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
from dotenv import load_dotenv

load_dotenv()


def create_app() -> Flask:
    app = Flask(__name__)
    CORS(app)

    api_prefix = os.getenv("API_PREFIX", "/api")

    @app.get(f"{api_prefix}/health")
    def health_check():
        return jsonify({"status": "ok"})

    @app.get(f"{api_prefix}/leaderboard")
    def get_leaderboard():
      
        supabase_url = os.getenv("SUPABASE_URL")
        supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_ANON_KEY")
        table = os.getenv("SUPABASE_LEADERBOARD_TABLE", "scores")
        select_cols = os.getenv("SUPABASE_SELECT", "*")
        order_by = os.getenv("SUPABASE_ORDER_BY")  # e.g., "points.desc"
        max_rows = os.getenv("SUPABASE_MAX_ROWS")

        if not supabase_url or not supabase_key:
            return jsonify({"error": "Supabase credentials not configured"}), 500

        rest_url = f"{supabase_url.rstrip('/')}/rest/v1/{table}"
        params = {"select": select_cols}
        if order_by:
            params["order"] = order_by
        if max_rows:
            params["limit"] = max_rows

        headers = {
            "apikey": supabase_key,
            "Authorization": f"Bearer {supabase_key}",
            "Accept": "application/json",
        }

        try:
            resp = requests.get(rest_url, headers=headers, params=params, timeout=15)
            resp.raise_for_status()
            data = resp.json()
            return jsonify({"data": data})
        except requests.HTTPError as http_err:
            return (
                jsonify({"error": "Supabase request failed", "details": str(http_err), "body": resp.text}),
                resp.status_code if 'resp' in locals() else 500,
            )
        except Exception as e:
            return jsonify({"error": "Unexpected error", "details": str(e)}), 500

    @app.post(f"{api_prefix}/register")
    def register():
      
        webhook_url = os.getenv("GOOGLE_APPS_SCRIPT_WEBAPP_URL")
        if not webhook_url:
            return jsonify({"error": "Google Apps Script Web App URL not configured"}), 500

        try:
            payload = request.get_json(silent=True) or {}
            headers = {"Content-Type": "application/json"}
            resp = requests.post(webhook_url, json=payload, headers=headers, timeout=15)
            ok = 200 <= resp.status_code < 300
            return (
                jsonify({"ok": ok, "status": resp.status_code, "response": safe_json(resp)}),
                200 if ok else 502,
            )
        except Exception as e:
            return jsonify({"error": "Registration forwarding failed", "details": str(e)}), 500

    return app


def safe_json(resp: requests.Response):
    try:
        return resp.json()
    except Exception:
        return resp.text


app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=True)


