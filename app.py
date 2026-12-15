from flask import Flask, request, jsonify
from flask_cors import CORS

from database import (
    create_database,
    create_tables,
    get_connection
)


# =========================================================
# FLASK APP
# =========================================================

app = Flask(__name__)

CORS(app)


# =========================================================
# SETTINGS
# =========================================================

RETENTION_MONTHS = 6


# =========================================================
# INITIALIZE DATABASE
# =========================================================

try:

    create_database()

    create_tables()

    print("Database initialized successfully.")

except Exception as error:

    print("Database initialization failed:")
    print(error)


# =========================================================
# HOME / HEALTH CHECK
# =========================================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({

        "success": True,

        "message":
            "LinkedIn Watch History API is running.",

        "service":
            "Watch History + Posts Backend"

    })


# =========================================================
# =========================================================
# POSTS API
# =========================================================
# =========================================================


# =========================================================
# CREATE NEW POST
# =========================================================

@app.route("/api/posts", methods=["POST"])
def create_post():

    connection = None
    cursor = None

    try:

        data = request.get_json()

        if not data:

            return jsonify({

                "success": False,

                "message":
                    "No post data received."

            }), 400


        # -------------------------------------------------
        # GET DATA
        # -------------------------------------------------

        author = str(
            data.get("author", "")
        ).strip()


        author_image = data.get(
            "authorImage"
        )


        role = data.get(
            "role"
        )


        post_type = data.get(
            "type",
            "text"
        )


        content = str(
            data.get("content", "")
        ).strip()


        image = data.get(
            "image"
        )


        video = data.get(
            "video"
        )


        # -------------------------------------------------
        # VALIDATION
        # -------------------------------------------------

        if not author:

            return jsonify({

                "success": False,

                "message":
                    "Author is required."

            }), 400


        if not content:

            return jsonify({

                "success": False,

                "message":
                    "Post content is required."

            }), 400


        # -------------------------------------------------
        # CONNECT MYSQL
        # -------------------------------------------------

        connection = get_connection()

        cursor = connection.cursor()


        # -------------------------------------------------
        # INSERT POST
        # -------------------------------------------------

        cursor.execute("""
            INSERT INTO posts (

                author,

                author_image,

                role,

                post_type,

                content,

                image,

                video,

                likes,

                comments,

                created_at

            )

            VALUES (

                %s,

                %s,

                %s,

                %s,

                %s,

                %s,

                %s,

                0,

                0,

                NOW()

            )
        """, (

            author,

            author_image,

            role,

            post_type,

            content,

            image,

            video

        ))


        post_id = cursor.lastrowid


        connection.commit()


        # -------------------------------------------------
        # RESPONSE
        # -------------------------------------------------

        return jsonify({

            "success": True,

            "message":
                "Post published successfully.",

            "postId":
                str(post_id)

        }), 201


    except Exception as error:

        print(
            "Create post error:",
            error
        )


        return jsonify({

            "success": False,

            "message":
                str(error)

        }), 500


    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# GET ALL POSTS
# =========================================================

@app.route("/api/posts", methods=["GET"])
def get_posts():

    connection = None
    cursor = None

    try:

        connection = get_connection()

        cursor = connection.cursor(
            dictionary=True
        )


        cursor.execute("""
            SELECT

                id,

                author,

                author_image,

                role,

                post_type,

                content,

                image,

                video,

                likes,

                comments,

                created_at

            FROM posts

            ORDER BY created_at DESC
        """)


        posts = cursor.fetchall()


        # -------------------------------------------------
        # CONVERT DATETIME
        # -------------------------------------------------

        for post in posts:

            if post["created_at"]:

                post["created_at"] = (
                    post["created_at"]
                    .strftime(
                        "%Y-%m-%d %H:%M:%S"
                    )
                )


            post["id"] = str(
                post["id"]
            )


        return jsonify({

            "success": True,

            "count":
                len(posts),

            "posts":
                posts

        }), 200


    except Exception as error:

        print(
            "Get posts error:",
            error
        )


        return jsonify({

            "success": False,

            "message":
                str(error),

            "posts":
                []

        }), 500


    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# DELETE ONE POST
# =========================================================

@app.route(
    "/api/posts/<int:post_id>",
    methods=["DELETE"]
)
def delete_post(post_id):

    connection = None
    cursor = None

    try:

        connection = get_connection()

        cursor = connection.cursor()


        cursor.execute("""
            DELETE FROM posts

            WHERE id = %s
        """, (post_id,))


        connection.commit()


        if cursor.rowcount == 0:

            return jsonify({

                "success": False,

                "message":
                    "Post not found."

            }), 404


        return jsonify({

            "success": True,

            "message":
                "Post deleted successfully."

        }), 200


    except Exception as error:

        print(
            "Delete post error:",
            error
        )


        return jsonify({

            "success": False,

            "message":
                str(error)

        }), 500


    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# =========================================================
# WATCH HISTORY API
# =========================================================
# =========================================================


# =========================================================
# SAVE WATCH HISTORY
# =========================================================

@app.route("/api/history", methods=["POST"])
def save_history():

    connection = None
    cursor = None

    try:

        data = request.get_json()

        if not data:

            return jsonify({

                "success": False,

                "message":
                    "No data received."

            }), 400


        post_id = str(
            data.get("postId", "")
        ).strip()


        author = str(
            data.get("author", "")
        ).strip()


        author_image = data.get(
            "authorImage"
        )


        role = data.get(
            "role"
        )


        post_type = data.get(
            "type",
            "text"
        )


        content = data.get(
            "content",
            ""
        )


        image = data.get(
            "image"
        )


        video = data.get(
            "video"
        )


        if not post_id:

            return jsonify({

                "success": False,

                "message":
                    "Post ID is required."

            }), 400


        if not author:

            return jsonify({

                "success": False,

                "message":
                    "Author is required."

            }), 400


        connection = get_connection()

        cursor = connection.cursor()


        # -------------------------------------------------
        # CHECK EXISTING HISTORY
        # -------------------------------------------------

        cursor.execute("""
            SELECT id

            FROM watch_history

            WHERE post_id = %s

            LIMIT 1
        """, (post_id,))


        existing = cursor.fetchone()


        if existing:

            history_id = existing[0]


            cursor.execute("""
                UPDATE watch_history

                SET

                    author = %s,

                    author_image = %s,

                    role = %s,

                    post_type = %s,

                    content = %s,

                    image = %s,

                    video = %s,

                    watched_at = NOW()

                WHERE id = %s

            """, (

                author,

                author_image,

                role,

                post_type,

                content,

                image,

                video,

                history_id

            ))


            action = "updated"


        else:

            cursor.execute("""
                INSERT INTO watch_history (

                    post_id,

                    author,

                    author_image,

                    role,

                    post_type,

                    content,

                    image,

                    video,

                    watched_at

                )

                VALUES (

                    %s,

                    %s,

                    %s,

                    %s,

                    %s,

                    %s,

                    %s,

                    %s,

                    NOW()

                )
            """, (

                post_id,

                author,

                author_image,

                role,

                post_type,

                content,

                image,

                video

            ))


            action = "created"


        connection.commit()


        # -------------------------------------------------
        # DELETE OLD HISTORY
        # -------------------------------------------------

        cursor.execute("""
            DELETE FROM watch_history

            WHERE watched_at < DATE_SUB(
                NOW(),
                INTERVAL 6 MONTH
            )
        """)


        connection.commit()


        return jsonify({

            "success": True,

            "message":
                "Watch history saved successfully.",

            "action":
                action,

            "post_id":
                post_id

        }), 200


    except Exception as error:

        print(
            "Save history error:",
            error
        )


        return jsonify({

            "success": False,

            "message":
                str(error)

        }), 500


    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# GET WATCH HISTORY
# =========================================================

@app.route("/api/history", methods=["GET"])
def get_history():

    connection = None
    cursor = None

    try:

        connection = get_connection()

        cursor = connection.cursor(
            dictionary=True
        )


        cursor.execute("""
            DELETE FROM watch_history

            WHERE watched_at < DATE_SUB(
                NOW(),
                INTERVAL 6 MONTH
            )
        """)


        connection.commit()


        cursor.execute("""
            SELECT

                id,

                post_id,

                author,

                author_image,

                role,

                post_type,

                content,

                image,

                video,

                watched_at

            FROM watch_history

            WHERE watched_at >= DATE_SUB(
                NOW(),
                INTERVAL 6 MONTH
            )

            ORDER BY watched_at DESC
        """)


        history = cursor.fetchall()


        for item in history:

            if item["watched_at"]:

                item["watched_at"] = (
                    item["watched_at"]
                    .strftime(
                        "%Y-%m-%d %H:%M:%S"
                    )
                )


        return jsonify({

            "success": True,

            "count":
                len(history),

            "history":
                history

        }), 200


    except Exception as error:

        print(
            "Get history error:",
            error
        )


        return jsonify({

            "success": False,

            "message":
                str(error),

            "history":
                []

        }), 500


    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# DELETE ONE HISTORY ITEM
# =========================================================

@app.route(
    "/api/history/<int:history_id>",
    methods=["DELETE"]
)
def delete_history(history_id):

    connection = None
    cursor = None

    try:

        connection = get_connection()

        cursor = connection.cursor()


        cursor.execute("""
            DELETE FROM watch_history

            WHERE id = %s
        """, (history_id,))


        connection.commit()


        if cursor.rowcount == 0:

            return jsonify({

                "success": False,

                "message":
                    "History item not found."

            }), 404


        return jsonify({

            "success": True,

            "message":
                "History item deleted."

        }), 200


    except Exception as error:

        print(
            "Delete history error:",
            error
        )


        return jsonify({

            "success": False,

            "message":
                str(error)

        }), 500


    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# CLEAR ALL HISTORY
# =========================================================

@app.route(
    "/api/history",
    methods=["DELETE"]
)
def clear_history():

    connection = None
    cursor = None

    try:

        connection = get_connection()

        cursor = connection.cursor()


        cursor.execute("""
            DELETE FROM watch_history
        """)


        connection.commit()


        return jsonify({

            "success": True,

            "message":
                "Watch history cleared."

        }), 200


    except Exception as error:

        print(
            "Clear history error:",
            error
        )


        return jsonify({

            "success": False,

            "message":
                str(error)

        }), 500


    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# RUN SERVER
# =========================================================

if __name__ == "__main__":

    print(
        "=========================================="
    )

    print(
        " LinkedIn Watch History Backend"
    )

    print(
        "=========================================="
    )

    print(
        "Server: http://127.0.0.1:5000"
    )

    print(
        "Posts API: http://127.0.0.1:5000/api/posts"
    )

    print(
        "History API: http://127.0.0.1:5000/api/history"
    )

    print(
        "Retention: 6 months"
    )

    print(
        "Posts: MySQL persistent storage"
    )

    print(
        "=========================================="
    )


    app.run(

        host="127.0.0.1",

        port=5000,

        debug=True

    )