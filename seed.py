from database import get_db_connection
from datetime import datetime, timezone


# =========================================================
# CURRENT TIME
# =========================================================

now = datetime.now(
    timezone.utc
).isoformat()


# =========================================================
# SAMPLE USERS
# =========================================================

users = [
    (
        "Ananya Sharma",
        "ananya@example.com",
        "images/ananya.png",
        "Software Developer",
        now
    ),

    (
        "Arjun Kumar",
        "arjun@example.com",
        "images/arjun.webp",
        "Full Stack Developer",
        now
    ),

    (
        "Priya Reddy",
        "priya@example.com",
        "images/priya.png",
        "UI/UX Designer",
        now
    ),

    (
        "Rahul Verma",
        "rahul@example.com",
        "images/rahul.jpg",
        "Data Analyst",
        now
    )
]


# =========================================================
# SAMPLE POSTS
# =========================================================

posts = [
    (
        1,
        "post",
        "Excited to share my latest learning journey!",
        "",
        now
    ),

    (
        2,
        "image",
        "Working on a new technology project today.",
        "images/post1.jpg",
        now
    ),

    (
        3,
        "video",
        "Here is a short video about my development journey.",
        "videos/post3.mp4",
        now
    ),

    (
        4,
        "post",
        "Learning Python and database development.",
        "",
        now
    )
]


# =========================================================
# INSERT DATA
# =========================================================

def seed_database():

    connection = get_db_connection()

    cursor = connection.cursor()


    # -----------------------------------------------------
    # USERS
    # -----------------------------------------------------

    for user in users:

        cursor.execute(
            """
            INSERT OR IGNORE INTO users (
                name,
                email,
                profile_image,
                headline,
                created_at
            )

            VALUES (?, ?, ?, ?, ?)
            """,
            user
        )


    # -----------------------------------------------------
    # POSTS
    # -----------------------------------------------------

    for post in posts:

        cursor.execute(
            """
            INSERT OR IGNORE INTO posts (
                user_id,
                post_type,
                content,
                media_url,
                created_at
            )

            VALUES (?, ?, ?, ?, ?)
            """,
            post
        )


    connection.commit()

    connection.close()


    print()
    print("======================================")
    print("Sample data inserted successfully.")
    print("======================================")
    print("Users : 4")
    print("Posts : 4")
    print("======================================")


# =========================================================
# RUN
# =========================================================

if __name__ == "__main__":

    seed_database()