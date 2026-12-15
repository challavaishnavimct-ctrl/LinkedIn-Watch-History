import mysql.connector
from mysql.connector import Error


# =========================================================
# MYSQL CONFIGURATION
# =========================================================

DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "Challa@123",
    "database": "linkedin_watch_history"
}


# =========================================================
# GET DATABASE CONNECTION
# =========================================================

def get_connection():
    return mysql.connector.connect(
        host=DB_CONFIG["host"],
        user=DB_CONFIG["user"],
        password=DB_CONFIG["password"],
        database=DB_CONFIG["database"]
    )


# =========================================================
# CREATE DATABASE
# =========================================================

def create_database():

    connection = None
    cursor = None

    try:

        connection = mysql.connector.connect(
            host=DB_CONFIG["host"],
            user=DB_CONFIG["user"],
            password=DB_CONFIG["password"]
        )

        cursor = connection.cursor()

        cursor.execute("""
            CREATE DATABASE IF NOT EXISTS linkedin_watch_history
        """)

        connection.commit()

        print("Database checked successfully.")

    except Error as error:

        print(
            "Database creation error:",
            error
        )

    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# CREATE WATCH HISTORY TABLE
# =========================================================

def create_watch_history_table():

    connection = None
    cursor = None

    try:

        connection = get_connection()

        cursor = connection.cursor()

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS watch_history (

                id INT AUTO_INCREMENT PRIMARY KEY,

                post_id VARCHAR(100) NOT NULL,

                author VARCHAR(255) NOT NULL,

                author_image VARCHAR(500),

                role VARCHAR(255),

                post_type VARCHAR(50) NOT NULL,

                content TEXT,

                image VARCHAR(500),

                video VARCHAR(500),

                watched_at DATETIME
                    NOT NULL
                    DEFAULT CURRENT_TIMESTAMP,

                INDEX idx_history_post_id (post_id),

                INDEX idx_history_watched_at (watched_at)

            )
        """)

        connection.commit()

        print(
            "watch_history table ready."
        )

    except Error as error:

        print(
            "Watch history table error:",
            error
        )

    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# CREATE POSTS TABLE
# =========================================================

def create_posts_table():

    connection = None
    cursor = None

    try:

        connection = get_connection()

        cursor = connection.cursor()

        # -------------------------------------------------
        # Create table if it does not exist
        # -------------------------------------------------

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS posts (

                id INT AUTO_INCREMENT PRIMARY KEY,

                post_id VARCHAR(100) NOT NULL,

                author VARCHAR(255) NOT NULL,

                author_image VARCHAR(500),

                role VARCHAR(255),

                post_type VARCHAR(50) NOT NULL,

                content TEXT,

                image VARCHAR(500),

                video VARCHAR(500),

                likes INT DEFAULT 0,

                comments INT DEFAULT 0,

                created_at DATETIME
                    NOT NULL
                    DEFAULT CURRENT_TIMESTAMP,

                INDEX idx_posts_post_id (post_id),

                INDEX idx_posts_created_at (created_at)

            )
        """)

        connection.commit()


        # -------------------------------------------------
        # Check existing columns
        # -------------------------------------------------

        cursor.execute("""
            SHOW COLUMNS FROM posts
        """)

        columns = {
            row[0]
            for row in cursor.fetchall()
        }


        # -------------------------------------------------
        # Add missing columns
        # -------------------------------------------------

        required_columns = {

            "post_id": """
                ALTER TABLE posts
                ADD COLUMN post_id
                VARCHAR(100)
                NOT NULL
                AFTER id
            """,

            "author": """
                ALTER TABLE posts
                ADD COLUMN author
                VARCHAR(255)
                NOT NULL
            """,

            "author_image": """
                ALTER TABLE posts
                ADD COLUMN author_image
                VARCHAR(500)
            """,

            "role": """
                ALTER TABLE posts
                ADD COLUMN role
                VARCHAR(255)
            """,

            "post_type": """
                ALTER TABLE posts
                ADD COLUMN post_type
                VARCHAR(50)
                NOT NULL
            """,

            "content": """
                ALTER TABLE posts
                ADD COLUMN content
                TEXT
            """,

            "image": """
                ALTER TABLE posts
                ADD COLUMN image
                VARCHAR(500)
            """,

            "video": """
                ALTER TABLE posts
                ADD COLUMN video
                VARCHAR(500)
            """,

            "likes": """
                ALTER TABLE posts
                ADD COLUMN likes
                INT DEFAULT 0
            """,

            "comments": """
                ALTER TABLE posts
                ADD COLUMN comments
                INT DEFAULT 0
            """,

            "created_at": """
                ALTER TABLE posts
                ADD COLUMN created_at
                DATETIME
                NOT NULL
                DEFAULT CURRENT_TIMESTAMP
            """

        }


        for column_name, alter_query in required_columns.items():

            if column_name not in columns:

                print(
                    f"Adding missing column: {column_name}"
                )

                try:

                    cursor.execute(
                        alter_query
                    )

                    connection.commit()

                except Error as error:

                    print(
                        f"Could not add {column_name}:",
                        error
                    )


        print(
            "Posts table initialized successfully."
        )


    except Error as error:

        print(
            "Posts table error:",
            error
        )

    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =========================================================
# CREATE ALL TABLES
# =========================================================

def create_tables():

    create_watch_history_table()

    create_posts_table()


# =========================================================
# INITIALIZE DATABASE
# =========================================================

if __name__ == "__main__":

    create_database()

    create_tables()

    print(
        "Database initialization completed."
    )