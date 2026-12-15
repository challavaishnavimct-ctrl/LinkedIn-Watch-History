from datetime import datetime, timezone

from flask import Blueprint, request, jsonify

from database import get_db_connection
from models import create_history_data


# =========================================================
# BLUEPRINT
# =========================================================

watch_history_routes = Blueprint(
    "watch_history",
    __name__
)


# =========================================================
# 6-MONTH RETENTION CLEANUP
# =========================================================

def delete_old_history():

    connection = get_db_connection()

    cursor = connection.cursor()

    cursor.execute(
        """
        DELETE FROM watch_history
        WHERE datetime(last_viewed_at)
        < datetime('now', '-6 months')
        """
    )

    deleted_count = cursor.rowcount

    connection.commit()
    connection.close()

    return deleted_count


# =========================================================
# GET WATCH HISTORY
# =========================================================

@watch_history_routes.route(
    "/api/watch-history",
    methods=["GET"]
)
def get_watch_history():

    # Remove records older than 6 months
    delete_old_history()

    user_id = request.args.get(
        "user_id",
        "1"
    )

    connection = get_db_connection()

    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT

            watch_history.id,

            watch_history.user_id,

            watch_history.post_id,

            posts.post_type,

            posts.content,

            posts.media_url,

            users.name AS author_name,

            users.profile_image,

            users.headline,

            watch_history.trigger_type,

            watch_history.watch_duration,

            watch_history.first_viewed_at,

            watch_history.last_viewed_at,

            watch_history.view_count

        FROM watch_history

        INNER JOIN posts
            ON watch_history.post_id = posts.id

        INNER JOIN users
            ON watch_history.user_id = users.id

        WHERE watch_history.user_id = ?

        ORDER BY
            datetime(
                watch_history.last_viewed_at
            ) DESC
        """,
        (user_id,)
    )

    rows = cursor.fetchall()

    connection.close()

    history = [
        dict(row)
        for row in rows
    ]

    return jsonify(
        {
            "success": True,
            "count": len(history),
            "history": history
        }
    )


# =========================================================
# ADD / UPDATE WATCH HISTORY
# =========================================================

@watch_history_routes.route(
    "/api/watch-history",
    methods=["POST"]
)
def add_watch_history():

    data = request.get_json(
        silent=True
    )

    if not data:

        return jsonify(
            {
                "success": False,
                "message":
                    "Request body is required."
            }
        ), 400

    post_id = data.get(
        "post_id"
    )

    user_id = data.get(
        "user_id",
        1
    )

    if not post_id:

        return jsonify(
            {
                "success": False,
                "message":
                    "post_id is required."
            }
        ), 400

    connection = get_db_connection()

    cursor = connection.cursor()

    # =====================================================
    # CHECK USER
    # =====================================================

    cursor.execute(
        """
        SELECT id
        FROM users
        WHERE id = ?
        """,
        (user_id,)
    )

    user = cursor.fetchone()

    if not user:

        connection.close()

        return jsonify(
            {
                "success": False,
                "message":
                    "User does not exist."
            }
        ), 404

    # =====================================================
    # CHECK POST
    # =====================================================

    cursor.execute(
        """
        SELECT id
        FROM posts
        WHERE id = ?
        """,
        (post_id,)
    )

    post = cursor.fetchone()

    if not post:

        connection.close()

        return jsonify(
            {
                "success": False,
                "message":
                    "Post does not exist."
            }
        ), 404

    # =====================================================
    # CREATE HISTORY DATA
    # =====================================================

    history = create_history_data(
        data
    )

    # =====================================================
    # CHECK EXISTING HISTORY
    # =====================================================

    cursor.execute(
        """
        SELECT
            id,
            watch_duration,
            view_count

        FROM watch_history

        WHERE user_id = ?

        AND post_id = ?
        """,
        (
            user_id,
            post_id
        )
    )

    existing = cursor.fetchone()

    # =====================================================
    # UPDATE EXISTING RECORD
    # =====================================================

    if existing:

        new_duration = (
            existing["watch_duration"]
            + history["watch_duration"]
        )

        new_view_count = (
            existing["view_count"]
            + 1
        )

        cursor.execute(
            """
            UPDATE watch_history

            SET

                trigger_type = ?,

                watch_duration = ?,

                last_viewed_at = ?,

                view_count = ?

            WHERE id = ?
            """,
            (
                history["trigger_type"],

                new_duration,

                history["last_viewed_at"],

                new_view_count,

                existing["id"]
            )
        )

        history_id = existing["id"]

        action = "updated"

    # =====================================================
    # CREATE NEW RECORD
    # =====================================================

    else:

        cursor.execute(
            """
            INSERT INTO watch_history (

                user_id,

                post_id,

                trigger_type,

                watch_duration,

                first_viewed_at,

                last_viewed_at,

                view_count

            )

            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                history["user_id"],

                history["post_id"],

                history["trigger_type"],

                history["watch_duration"],

                history["first_viewed_at"],

                history["last_viewed_at"],

                history["view_count"]
            )
        )

        history_id = cursor.lastrowid

        action = "created"

    connection.commit()

    connection.close()

    # =====================================================
    # CLEAN OLD RECORDS
    # =====================================================

    delete_old_history()

    return jsonify(
        {
            "success": True,

            "message":
                "Watch history saved.",

            "action":
                action,

            "history_id":
                history_id
        }
    ), 201


# =========================================================
# DELETE ALL WATCH HISTORY
# =========================================================

@watch_history_routes.route(
    "/api/watch-history",
    methods=["DELETE"]
)
def clear_watch_history():

    user_id = request.args.get(
        "user_id",
        "1"
    )

    connection = get_db_connection()

    cursor = connection.cursor()

    cursor.execute(
        """
        DELETE FROM watch_history

        WHERE user_id = ?
        """,
        (user_id,)
    )

    deleted_count = cursor.rowcount

    connection.commit()

    connection.close()

    return jsonify(
        {
            "success": True,

            "message":
                "Watch History cleared.",

            "deleted_count":
                deleted_count
        }
    )