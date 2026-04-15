"""
Virtual Try-On Demo
Based on Alibaba Cloud DashScope AI Try-On API (OutfitAnyone)
"""

import os
import time
import requests
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

DASHSCOPE_BASE = "https://dashscope.aliyuncs.com/api/v1"
SUBMIT_URL = f"{DASHSCOPE_BASE}/services/aigc/image2image/image-synthesis/"
TASK_URL = f"{DASHSCOPE_BASE}/tasks"


def get_api_key():
    """Get API key from request header or environment variable."""
    return request.headers.get("X-Api-Key") or os.environ.get("DASHSCOPE_API_KEY", "")


def submit_tryon_task(api_key, person_url, top_url=None, bottom_url=None,
                      resolution=-1, restore_face=True):
    """Submit an async try-on task to DashScope."""
    input_data = {"person_image_url": person_url}
    if top_url:
        input_data["top_garment_url"] = top_url
    if bottom_url:
        input_data["bottom_garment_url"] = bottom_url

    payload = {
        "model": "aitryon",
        "input": input_data,
        "parameters": {
            "resolution": resolution,
            "restore_face": restore_face,
        },
    }

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "X-DashScope-Async": "enable",
    }

    resp = requests.post(SUBMIT_URL, json=payload, headers=headers, timeout=30)
    return resp.json()


def query_task(api_key, task_id):
    """Query task status and result."""
    headers = {"Authorization": f"Bearer {api_key}"}
    resp = requests.get(f"{TASK_URL}/{task_id}", headers=headers, timeout=15)
    return resp.json()


# ── Routes ──────────────────────────────────────────────

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/tryon", methods=["POST"])
def api_tryon():
    """Submit a try-on task. Returns task_id for polling."""
    api_key = get_api_key()
    if not api_key:
        return jsonify({"error": "Missing API key"}), 401

    data = request.get_json()
    person_url = data.get("person_image_url")
    top_url = data.get("top_garment_url")
    bottom_url = data.get("bottom_garment_url")

    if not person_url:
        return jsonify({"error": "person_image_url is required"}), 400
    if not top_url and not bottom_url:
        return jsonify({"error": "At least one garment URL is required"}), 400

    result = submit_tryon_task(
        api_key, person_url,
        top_url=top_url,
        bottom_url=bottom_url,
        resolution=data.get("resolution", -1),
        restore_face=data.get("restore_face", True),
    )

    if "output" in result and "task_id" in result["output"]:
        return jsonify({
            "task_id": result["output"]["task_id"],
            "status": result["output"]["task_status"],
        })

    return jsonify({"error": result.get("message", "Unknown error"), "detail": result}), 500


@app.route("/api/task/<task_id>")
def api_task_status(task_id):
    """Poll task status. Returns image_url when SUCCEEDED."""
    api_key = get_api_key()
    if not api_key:
        return jsonify({"error": "Missing API key"}), 401

    result = query_task(api_key, task_id)
    output = result.get("output", {})

    return jsonify({
        "task_id": output.get("task_id", task_id),
        "status": output.get("task_status", "UNKNOWN"),
        "image_url": output.get("image_url"),
        "code": output.get("code"),
        "message": output.get("message"),
    })


if __name__ == "__main__":
    app.run(debug=True, port=5000)
