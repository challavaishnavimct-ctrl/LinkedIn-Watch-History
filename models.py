from datetime import datetime, timezone


# =========================================================
# CURRENT UTC TIME
# =========================================================

def current_utc_time():
    return datetime.now(timezone.utc).isoformat()


# =========================================================
# USER MODEL
# =========================================================

def create_user_data(data):

    return {
        "name": data.get("name", "Unknown User"),
        "email": data.get("email", ""),
        "profile_image": data.get("profile_image", ""),
        "headline": data.get("headline", ""),
        "created_at": current_utc_time()
    }


# =========================================================
# POST MODEL
# =========================================================

def create_post_data(data):

    return {
        "user_id": data.get("user_id"),
        "post_type": data.get("post_type", "post"),
        "content": data.get("content", ""),
        "media_url": data.get("media_url", ""),
        "created_at": current_utc_time()
    }


# =========================================================
# WATCH HISTORY MODEL
# =========================================================

def create_history_data(data):

    now = current_utc_time()

    return {
        "user_id": data.get("user_id", 1),
        "post_id": data.get("post_id"),
        "trigger_type": data.get(
            "trigger_type",
            "viewed"
        ),
        "watch_duration": int(
            data.get("watch_duration", 0)
        ),
        "first_viewed_at": now,
        "last_viewed_at": now,
        "view_count": 1
    }