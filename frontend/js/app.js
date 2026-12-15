/* =========================================================
   LINKEDIN PROJECT
   COMPLETE app.js

   FEATURES:
   1. Feed posts
   2. Create post
   3. Save created posts to MySQL
   4. Load created posts from MySQL
   5. Watch history -> MySQL
   6. Like
   7. Comment
   8. Share
   9. Save
   10. Open post
   11. Search
   12. Sorting
   13. Automatic 5-second history tracking
   ========================================================= */


/* =========================================================
   1. BACKEND CONFIGURATION
   ========================================================= */

const API_BASE_URL = "http://127.0.0.1:5000";


/* =========================================================
   2. CURRENT USER
   ========================================================= */

const CURRENT_USER = {

    name: "Vaishnavi",

    image: "images/profile.jpeg",

    role: "B.Tech Computer Science Student"

};


/* =========================================================
   3. GLOBAL VARIABLES
   ========================================================= */

let selectedPostType = "text";

let posts = [

    /* -----------------------------------------------------
       SAMPLE POST 1
       ----------------------------------------------------- */

    {
        id: "1",

        type: "text",

        author: "Ananya Sharma",

        authorImage: "images/ananya.png",

        role: "AI & Machine Learning Enthusiast",

        content:
            "Artificial Intelligence is transforming the way we build software applications. Learning AI and Machine Learning today opens many opportunities for tomorrow.",

        likes: 128,

        comments: 32,

        liked: false,

        saved: false

    },


    /* -----------------------------------------------------
       SAMPLE POST 2
       ----------------------------------------------------- */

    {
        id: "2",

        type: "image",

        author: "Rahul Kumar",

        authorImage: "images/rahul.jpg",

        role: "Software Developer",

        content:
            "Just completed my latest web development project! Building projects is one of the best ways to improve programming skills.",

        likes: 245,

        comments: 47,

        liked: false,

        saved: false,

        image: "images/post1.jpeg"

    },


    /* -----------------------------------------------------
       SAMPLE POST 3
       ----------------------------------------------------- */

    {
        id: "3",

        type: "video",

        author: "Priya Reddy",

        authorImage: "images/priya.png",

        role: "Data Science Student",

        content:
            "Understanding Python fundamentals is the first step towards becoming a strong data professional.",

        likes: 312,

        comments: 68,

        liked: false,

        saved: false,

        video: "images/video.mp4"

    },


    /* -----------------------------------------------------
       SAMPLE POST 4
       ----------------------------------------------------- */

    {
        id: "4",

        type: "article",

        author: "Arjun Mehta",

        authorImage: "images/arjun.webp",

        role: "Full Stack Developer",

        content:
            "Explore how modern technologies are changing the way developers design and build web applications.",

        likes: 186,

        comments: 29,

        liked: false,

        saved: false,

        image: "images/post2.png"

    }

];


/* =========================================================
   4. DOM ELEMENTS
   ========================================================= */

const searchInput =
    document.getElementById("searchInput");


const postsContainer =
    document.getElementById("postsContainer");


const createPostButton =
    document.getElementById("createPostButton");


const createPostModal =
    document.getElementById("createPostModal");


const closeCreatePost =
    document.getElementById("closeCreatePost");


const cancelCreatePost =
    document.getElementById("cancelCreatePost");


const publishPost =
    document.getElementById("publishPost");


const newPostContent =
    document.getElementById("newPostContent");


const postDetailModal =
    document.getElementById("postDetailModal");


const closePostDetail =
    document.getElementById("closePostDetail");


const postDetailContent =
    document.getElementById("postDetailContent");


const sortButton =
    document.getElementById("sortButton");


/* =========================================================
   5. INITIALIZATION
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        console.log(
            "LinkedIn application starting..."
        );


        /*
         * Load posts that the current user
         * actually created from MySQL.
         */

        await loadMyPosts();


        initializePostButtons();

        initializeCreatePost();

        initializeSearch();

        initializePostTypeSelector();

        initializeNavigation();

        initializeSorting();

        initializeQuickPostButtons();

        initializeConnectButtons();

        initializeVideoWatchTracking();


        console.log(
            "✅ LinkedIn application initialized."
        );

    }
);


/* =========================================================
   6. LOAD POSTS CREATED BY CURRENT USER
   ========================================================= */

async function loadMyPosts() {

    try {

        console.log(
            "📥 Loading your posts from MySQL..."
        );


        const response =
            await fetch(
                `${API_BASE_URL}/api/posts`
            );


        if (!response.ok) {

            throw new Error(
                `Server returned ${response.status}`
            );

        }


        const result =
            await response.json();


        if (
            !result.success
        ) {

            console.error(
                "Backend rejected posts request:",
                result.message
            );

            return;

        }


        const databasePosts =
            Array.isArray(result.posts)
                ? result.posts
                : [];


        console.log(
            "✅ Posts loaded from MySQL:",
            databasePosts
        );


        /*
         * Convert database records into
         * frontend post objects.
         */

        const convertedPosts =
            databasePosts.map(
                convertDatabasePost
            );


        /*
         * Put user's actual posts at the
         * beginning of the feed.
         */

        if (convertedPosts.length > 0) {

            posts =
                [
                    ...convertedPosts,
                    ...posts
                ];

        }


        /*
         * Render database posts.
         */

        convertedPosts
            .reverse()
            .forEach(post => {

                renderNewPost(
                    post,
                    false
                );

            });


        updatePostCount(
            convertedPosts.length
        );


    } catch (error) {

        console.error(
            "❌ Could not load posts:",
            error
        );


        /*
         * Do not stop the application if
         * backend is unavailable.
         */

        showMessage(
            "Could not load your posts from server."
        );

    }

}


/* =========================================================
   7. CONVERT DATABASE POST
   ========================================================= */

function convertDatabasePost(data) {

    return {

        id:
            String(
                data.id ||
                data.post_id ||
                Date.now()
            ),

        type:
            data.post_type ||
            data.type ||
            "text",

        author:
            data.author ||
            CURRENT_USER.name,

        authorImage:
            data.author_image ||
            CURRENT_USER.image,

        role:
            data.role ||
            CURRENT_USER.role,

        content:
            data.content ||
            "",

        likes:
            Number(data.likes || 0),

        comments:
            Number(data.comments || 0),

        liked:
            false,

        saved:
            false,

        image:
            data.image ||
            null,

        video:
            data.video ||
            null,

        createdAt:
            data.created_at ||
            data.createdAt ||
            null,

        isMyPost:
            true

    };

}


/* =========================================================
   8. UPDATE POST COUNT
   ========================================================= */

function updatePostCount(count) {

    const element =
        document.getElementById(
            "postImpressionCount"
        );


    if (!element) {
        return;
    }


    /*
     * Keep the existing profile number
     * and only display the number of
     * actual created posts when useful.
     */

    if (count > 0) {

        element.textContent =
            `${count} posts`;

    }

}


/* =========================================================
   9. POST BUTTONS
   ========================================================= */

function initializePostButtons() {

    const postCards =
        document.querySelectorAll(
            ".post-card"
        );


    postCards.forEach(postCard => {

        const postId =
            postCard.dataset.postId;


        const post =
            posts.find(
                item =>
                    item.id === postId
            );


        if (!post) {
            return;
        }


        initializeSinglePost(
            postCard,
            post
        );

    });

}


/* =========================================================
   10. INITIALIZE SINGLE POST
   ========================================================= */

function initializeSinglePost(
    postCard,
    post
) {

    if (
        !postCard ||
        !post
    ) {

        return;

    }


    /* -----------------------------------------------------
       LIKE
       ----------------------------------------------------- */

    const likeButton =
        postCard.querySelector(
            ".like-button"
        );


    if (likeButton) {

        likeButton.addEventListener(
            "click",
            () => {

                toggleLike(
                    post,
                    postCard,
                    likeButton
                );

            }
        );

    }


    /* -----------------------------------------------------
       COMMENT
       ----------------------------------------------------- */

    const commentButton =
        postCard.querySelector(
            ".comment-button"
        );


    if (commentButton) {

        commentButton.addEventListener(
            "click",
            () => {

                openCommentBox(
                    post
                );

            }
        );

    }


    /* -----------------------------------------------------
       SHARE
       ----------------------------------------------------- */

    const shareButton =
        postCard.querySelector(
            ".share-button"
        );


    if (shareButton) {

        shareButton.addEventListener(
            "click",
            () => {

                sharePost(
                    post
                );

            }
        );

    }


    /* -----------------------------------------------------
       SAVE
       ----------------------------------------------------- */

    const saveButton =
        postCard.querySelector(
            ".save-button"
        );


    if (saveButton) {

        saveButton.addEventListener(
            "click",
            () => {

                toggleSave(
                    post,
                    saveButton
                );

            }
        );

    }


    /* -----------------------------------------------------
       OPEN
       ----------------------------------------------------- */

    const openButton =
        postCard.querySelector(
            ".open-post-button"
        );


    if (openButton) {

        openButton.addEventListener(
            "click",
            () => {

                openPost(
                    post
                );

            }
        );

    }


    /* -----------------------------------------------------
       MENU
       ----------------------------------------------------- */

    const menuButton =
        postCard.querySelector(
            ".post-menu"
        );


    if (menuButton) {

        menuButton.addEventListener(
            "click",
            () => {

                showMessage(
                    "Post menu will be available in a later phase."
                );

            }
        );

    }

}


/* =========================================================
   11. LIKE
   ========================================================= */

function toggleLike(
    post,
    postCard,
    button
) {

    post.liked =
        !post.liked;


    if (post.liked) {

        post.likes++;

        button.classList.add(
            "liked"
        );

        button.innerHTML =
            "👍 <span>Liked</span>";

    } else {

        post.likes--;

        button.classList.remove(
            "liked"
        );

        button.innerHTML =
            "👍 <span>Like</span>";

    }


    updatePostStats(
        postCard,
        post
    );

}


/* =========================================================
   12. SAVE
   ========================================================= */

function toggleSave(
    post,
    button
) {

    post.saved =
        !post.saved;


    if (post.saved) {

        button.classList.add(
            "saved"
        );

        button.innerHTML =
            "🔖 <span>Saved</span>";


        showMessage(
            "Post saved successfully."
        );

    } else {

        button.classList.remove(
            "saved"
        );

        button.innerHTML =
            "🔖 <span>Save</span>";


        showMessage(
            "Post removed from saved posts."
        );

    }

}


/* =========================================================
   13. UPDATE POST STATS
   ========================================================= */

function updatePostStats(
    postCard,
    post
) {

    const stats =
        postCard.querySelector(
            ".post-stats"
        );


    if (!stats) {
        return;
    }


    const spans =
        stats.querySelectorAll(
            "span"
        );


    if (
        spans.length >= 2
    ) {

        spans[0].textContent =
            `👍 ${post.likes}`;


        spans[1].textContent =
            `${post.comments} comments`;

    }

}


/* =========================================================
   14. COMMENTS
   ========================================================= */

function openCommentBox(post) {

    const comment =
        prompt(
            `Add a comment to ${post.author}'s post:`
        );


    if (
        comment === null ||
        comment.trim() === ""
    ) {

        return;

    }


    post.comments++;


    const postCard =
        document.querySelector(
            `[data-post-id="${post.id}"]`
        );


    if (postCard) {

        updatePostStats(
            postCard,
            post
        );

    }


    showMessage(
        "Comment added successfully."
    );

}


/* =========================================================
   15. SHARE
   ========================================================= */

function sharePost(post) {

    const shareText =
        `Check out ${post.author}'s post on LinkedIn.`;


    if (
        navigator.share
    ) {

        navigator.share({

            title:
                "LinkedIn",

            text:
                shareText

        })
        .then(() => {

            showMessage(
                "Post shared successfully."
            );

        })
        .catch(error => {

            if (
                error.name !==
                "AbortError"
            ) {

                copyToClipboard(
                    shareText
                );

            }

        });


        return;

    }


    copyToClipboard(
        shareText
    );

}


/* =========================================================
   16. COPY TO CLIPBOARD
   ========================================================= */

function copyToClipboard(text) {

    if (
        navigator.clipboard &&
        navigator.clipboard.writeText
    ) {

        navigator.clipboard
            .writeText(text)
            .then(() => {

                showMessage(
                    "Post information copied to clipboard."
                );

            })
            .catch(() => {

                fallbackCopy(
                    text
                );

            });


        return;

    }


    fallbackCopy(
        text
    );

}


function fallbackCopy(text) {

    const textArea =
        document.createElement(
            "textarea"
        );


    textArea.value =
        text;


    textArea.style.position =
        "fixed";


    textArea.style.left =
        "-9999px";


    document.body.appendChild(
        textArea
    );


    textArea.select();


    try {

        document.execCommand(
            "copy"
        );


        showMessage(
            "Post information copied to clipboard."
        );

    } catch (error) {

        showMessage(
            "Post is ready to share."
        );

    }


    document.body.removeChild(
        textArea
    );

}


/* =========================================================
   17. OPEN POST
   ========================================================= */

function openPost(post) {

    if (
        !postDetailModal ||
        !postDetailContent
    ) {

        return;

    }


    /*
     * Opening a post counts as watching it.
     */

    recordWatchHistory(
        post
    );


    postDetailContent.innerHTML =
        "";


    const header =
        document.createElement(
            "div"
        );


    header.className =
        "post-header";


    header.innerHTML = `

        <img
            src="${escapeHTML(post.authorImage)}"
            alt="${escapeHTML(post.author)}"
            class="post-avatar"
        >

        <div class="post-author">

            <h3>
                ${escapeHTML(post.author)}
            </h3>

            <p>
                ${escapeHTML(post.role)}
            </p>

            <span>
                Just now • 🌐
            </span>

        </div>

    `;


    const content =
        document.createElement(
            "div"
        );


    content.className =
        "post-content";


    content.innerHTML = `

        <p>
            ${escapeHTML(post.content)}
        </p>

    `;


    /* -----------------------------------------------------
       IMAGE
       ----------------------------------------------------- */

    if (
        post.type === "image" &&
        post.image
    ) {

        content.innerHTML += `

            <img
                src="${escapeHTML(post.image)}"
                alt="Post image"
                class="post-image"
            >

        `;

    }


    /* -----------------------------------------------------
       VIDEO
       ----------------------------------------------------- */

    if (
        post.type === "video" &&
        post.video
    ) {

        content.innerHTML += `

            <div class="video-container">

                <video
                    class="post-video"
                    controls
                    preload="metadata"
                >

                    <source
                        src="${escapeHTML(post.video)}"
                        type="video/mp4"
                    >

                    Your browser does not support video.

                </video>

            </div>

        `;

    }


    /* -----------------------------------------------------
       ARTICLE
       ----------------------------------------------------- */

    if (
        post.type === "article"
    ) {

        content.innerHTML += `

            <div class="article-card">

                ${
                    post.image
                    ?
                    `
                    <img
                        src="${escapeHTML(post.image)}"
                        alt="Article image"
                        class="article-image"
                    >
                    `
                    :
                    ""
                }

                <div class="article-info">

                    <strong>
                        The Future of Web Development
                    </strong>

                    <span>
                        Technology • Article
                    </span>

                </div>

            </div>

        `;

    }


    postDetailContent.appendChild(
        header
    );


    postDetailContent.appendChild(
        content
    );


    postDetailModal.hidden =
        false;


    document.body.classList.add(
        "no-scroll"
    );


    const detailVideo =
        postDetailContent.querySelector(
            ".post-video"
        );


    if (detailVideo) {

        detailVideo.addEventListener(
            "play",
            () => {

                recordWatchHistory(
                    post
                );

            }
        );

    }

}


/* =========================================================
   18. CLOSE POST DETAIL
   ========================================================= */

if (closePostDetail) {

    closePostDetail.addEventListener(
        "click",
        closePostModal
    );

}


function closePostModal() {

    if (!postDetailModal) {
        return;
    }


    postDetailModal.hidden =
        true;


    document.body.classList.remove(
        "no-scroll"
    );

}


/* =========================================================
   19. CREATE POST
   ========================================================= */

function initializeCreatePost() {

    if (!createPostButton) {
        return;
    }


    createPostButton.addEventListener(
        "click",
        () => {

            if (!createPostModal) {
                return;
            }


            createPostModal.hidden =
                false;


            document.body.classList.add(
                "no-scroll"
            );


            if (newPostContent) {

                newPostContent.focus();

            }

        }
    );


    if (closeCreatePost) {

        closeCreatePost.addEventListener(
            "click",
            closeCreatePostModal
        );

    }


    if (cancelCreatePost) {

        cancelCreatePost.addEventListener(
            "click",
            closeCreatePostModal
        );

    }


    if (publishPost) {

        publishPost.addEventListener(
            "click",
            createNewPost
        );

    }

}


/* =========================================================
   20. CLOSE CREATE POST
   ========================================================= */

function closeCreatePostModal() {

    if (createPostModal) {

        createPostModal.hidden =
            true;

    }


    document.body.classList.remove(
        "no-scroll"
    );


    if (newPostContent) {

        newPostContent.value =
            "";

    }


    selectedPostType =
        "text";


    const typeButtons =
        document.querySelectorAll(
            ".type-button"
        );


    typeButtons.forEach(
        button => {

            button.classList.remove(
                "active"
            );

        }
    );


    const textButton =
        document.querySelector(
            '.type-button[data-type="text"]'
        );


    if (textButton) {

        textButton.classList.add(
            "active"
        );

    }

}


/* =========================================================
   21. POST TYPE SELECTOR
   ========================================================= */

function initializePostTypeSelector() {

    const typeButtons =
        document.querySelectorAll(
            ".type-button"
        );


    typeButtons.forEach(
        button => {

            button.addEventListener(
                "click",
                () => {

                    typeButtons.forEach(
                        item => {

                            item.classList.remove(
                                "active"
                            );

                        }
                    );


                    button.classList.add(
                        "active"
                    );


                    selectedPostType =
                        button.dataset.type;

                }
            );

        }
    );

}


/* =========================================================
   22. QUICK POST BUTTONS
   ========================================================= */

function initializeQuickPostButtons() {

    const buttons =
        document.querySelectorAll(
            ".quick-post-button"
        );


    buttons.forEach(
        button => {

            button.addEventListener(
                "click",
                () => {

                    selectedPostType =
                        button.dataset.type;


                    if (createPostModal) {

                        createPostModal.hidden =
                            false;

                    }


                    document.body.classList.add(
                        "no-scroll"
                    );


                    const typeButtons =
                        document.querySelectorAll(
                            ".type-button"
                        );


                    typeButtons.forEach(
                        item => {

                            item.classList.remove(
                                "active"
                            );

                        }
                    );


                    const selectedButton =
                        document.querySelector(
                            `.type-button[data-type="${selectedPostType}"]`
                        );


                    if (selectedButton) {

                        selectedButton.classList.add(
                            "active"
                        );

                    }


                    if (newPostContent) {

                        newPostContent.focus();

                    }

                }
            );

        }
    );

}


/* =========================================================
   23. CREATE NEW POST
   ========================================================= */

async function createNewPost() {

    if (!newPostContent) {
        return;
    }


    const content =
        newPostContent.value.trim();


    if (
        content === ""
    ) {

        showMessage(
            "Please write something before posting."
        );

        return;

    }


    /*
     * Disable Post button while saving.
     */

    if (publishPost) {

        publishPost.disabled =
            true;

        publishPost.textContent =
            "Posting...";

    }


    /*
     * Create frontend object.
     *
     * IMPORTANT:
     *
     * We do NOT use localStorage.
     *
     * The backend will create the real
     * database ID.
     */

    const postData = {

        author:
            CURRENT_USER.name,

        authorImage:
            CURRENT_USER.image,

        role:
            CURRENT_USER.role,

        type:
            selectedPostType,

        content:
            content,

        image:
            null,

        video:
            null

    };


    console.log(
        "📤 Sending new post to MySQL:",
        postData
    );


    try {

        const response =
            await fetch(
                `${API_BASE_URL}/api/posts`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(
                            postData
                        )

                }
            );


        if (!response.ok) {

            throw new Error(
                `Server returned ${response.status}`
            );

        }


        const result =
            await response.json();


        if (
            !result.success
        ) {

            throw new Error(
                result.message ||
                "Post could not be saved."
            );

        }


        /*
         * Backend returns the newly created
         * post.
         */

        const newPost =
            convertDatabasePost(
                result.post
            );


        /*
         * Mark as user's actual post.
         */

        newPost.isMyPost =
            true;


        /*
         * Add to frontend array.
         */

        posts.unshift(
            newPost
        );


        /*
         * Display it immediately.
         */

        renderNewPost(
            newPost,
            true
        );


        /*
         * Close modal.
         */

        closeCreatePostModal();


        showMessage(
            "Your post was published and saved to MySQL."
        );


        console.log(
            "✅ Post successfully saved:",
            newPost
        );


    } catch (error) {

        console.error(
            "❌ Create post error:",
            error
        );


        showMessage(
            "Could not publish post. Check whether Flask and MySQL are running."
        );

    } finally {

        if (publishPost) {

            publishPost.disabled =
                false;

            publishPost.textContent =
                "Post";

        }

    }

}


/* =========================================================
   24. RENDER NEW POST
   ========================================================= */

function renderNewPost(
    post,
    initializeTracking = true
) {

    if (!postsContainer) {
        return;
    }


    /*
     * Prevent duplicate rendering.
     */

    const existing =
        document.querySelector(
            `[data-post-id="${post.id}"]`
        );


    if (existing) {

        /*
         * Do not remove sample post
         * if database ID accidentally
         * matches 1-4.
         */

        if (
            existing.dataset.samplePost ===
            "true"
        ) {

            return;

        }


        existing.remove();

    }


    const article =
        document.createElement(
            "article"
        );


    article.className =
        "post-card";


    article.dataset.postId =
        post.id;


    article.dataset.postType =
        post.type;


    article.dataset.myPost =
        "true";


    let additionalContent =
        "";


    /* -----------------------------------------------------
       IMAGE
       ----------------------------------------------------- */

    if (
        post.type === "image"
    ) {

        if (post.image) {

            additionalContent = `

                <img
                    src="${escapeHTML(post.image)}"
                    alt="Post image"
                    class="post-image"
                >

            `;

        } else {

            additionalContent = `

                <div class="post-image-placeholder">

                    🖼️

                    <span>
                        Image Post
                    </span>

                </div>

            `;

        }

    }


    /* -----------------------------------------------------
       VIDEO
       ----------------------------------------------------- */

    if (
        post.type === "video"
    ) {

        if (post.video) {

            additionalContent = `

                <div class="video-container">

                    <video
                        class="post-video"
                        controls
                        preload="metadata"
                    >

                        <source
                            src="${escapeHTML(post.video)}"
                            type="video/mp4"
                        >

                        Your browser does not support video.

                    </video>

                </div>

            `;

        } else {

            additionalContent = `

                <div class="video-placeholder">

                    <div class="video-play">
                        ▶
                    </div>

                    <span>
                        Video Post
                    </span>

                </div>

            `;

        }

    }


    /* -----------------------------------------------------
       ARTICLE
       ----------------------------------------------------- */

    if (
        post.type === "article"
    ) {

        additionalContent = `

            <div class="article-placeholder">

                <div class="article-icon">
                    📄
                </div>

                <div>

                    <strong>
                        New Article
                    </strong>

                    <span>
                        Technology • Article
                    </span>

                </div>

            </div>

        `;

    }


    article.innerHTML = `

        <div class="post-header">

            <img
                src="${escapeHTML(post.authorImage)}"
                alt="${escapeHTML(post.author)}"
                class="post-avatar"
            >


            <div class="post-author">

                <h3>
                    ${escapeHTML(post.author)}
                </h3>


                <p>
                    ${escapeHTML(post.role)}
                </p>


                <span>
                    Just now • 🌐
                </span>

            </div>


            <button
                class="post-menu"
                type="button"
            >
                •••
            </button>

        </div>


        <div class="post-content">

            <p>
                ${escapeHTML(post.content)}
            </p>

            ${additionalContent}

        </div>


        <div class="post-stats">

            <span>
                👍 ${post.likes || 0}
            </span>


            <span>
                ${post.comments || 0} comments
            </span>

        </div>


        <div class="post-actions">

            <button
                class="post-action like-button"
                type="button"
            >
                👍 <span>Like</span>
            </button>


            <button
                class="post-action comment-button"
                type="button"
            >
                💬 <span>Comment</span>
            </button>


            <button
                class="post-action share-button"
                type="button"
            >
                ↗️ <span>Share</span>
            </button>


            <button
                class="post-action save-button"
                type="button"
            >
                🔖 <span>Save</span>
            </button>


            <button
                class="post-action open-post-button"
                type="button"
            >
                👁️ <span>Open</span>
            </button>

        </div>

    `;


    /*
     * Add to top of feed.
     */

    postsContainer.prepend(
        article
    );


    /*
     * Activate buttons.
     */

    initializeSinglePost(
        article,
        post
    );


    /*
     * Track history if required.
     */

    if (
        initializeTracking
    ) {

        initializeSinglePostWatchTracking(
            article,
            post
        );

    }

}


/* =========================================================
   25. SEARCH
   ========================================================= */

function initializeSearch() {

    if (!searchInput) {
        return;
    }


    searchInput.addEventListener(
        "input",
        () => {

            const searchTerm =
                searchInput.value
                    .trim()
                    .toLowerCase();


            const postCards =
                document.querySelectorAll(
                    ".post-card"
                );


            postCards.forEach(
                card => {

                    const text =
                        card.textContent
                            .toLowerCase();


                    card.style.display =
                        text.includes(
                            searchTerm
                        )
                            ? ""
                            : "none";

                }
            );

        }
    );

}


/* =========================================================
   26. NAVIGATION
   ========================================================= */

function initializeNavigation() {

    const navItems =
        document.querySelectorAll(
            ".nav-item"
        );


    navItems.forEach(
        item => {

            if (
                item.tagName.toLowerCase()
                === "a"
            ) {

                return;

            }


            item.addEventListener(
                "click",
                event => {

                    event.preventDefault();


                    navItems.forEach(
                        nav => {

                            nav.classList.remove(
                                "active"
                            );

                        }
                    );


                    item.classList.add(
                        "active"
                    );


                    const label =
                        item.textContent.trim();


                    showMessage(
                        `${label} section will be available in a later phase.`
                    );

                }
            );

        }
    );


    const watchHistoryButton =
        document.getElementById(
            "watchHistoryButton"
        );


    if (watchHistoryButton) {

        watchHistoryButton.addEventListener(
            "click",
            () => {

                window.location.href =
                    "history.html";

            }
        );

    }


    const sidebarButtons =
        document.querySelectorAll(
            ".sidebar-card button.sidebar-link"
        );


    sidebarButtons.forEach(
        button => {

            button.addEventListener(
                "click",
                () => {

                    showMessage(
                        `${button.textContent.trim()} will be available in a later phase.`
                    );

                }
            );

        }
    );

}


/* =========================================================
   27. SORTING
   ========================================================= */

function initializeSorting() {

    if (!sortButton) {
        return;
    }


    sortButton.addEventListener(
        "click",
        () => {

            if (
                sortButton.textContent.includes(
                    "Most relevant"
                )
            ) {

                sortButton.textContent =
                    "Newest first ▾";


                sortPostsNewest();

            } else {

                sortButton.textContent =
                    "Most relevant ▾";


                sortPostsOriginal();

            }

        }
    );

}


/* =========================================================
   28. SORT NEWEST
   ========================================================= */

function sortPostsNewest() {

    if (!postsContainer) {
        return;
    }


    const postCards =
        Array.from(
            postsContainer.querySelectorAll(
                ".post-card"
            )
        );


    postCards.reverse();


    postCards.forEach(
        card => {

            postsContainer.appendChild(
                card
            );

        }
    );

}


/* =========================================================
   29. SORT ORIGINAL
   ========================================================= */

function sortPostsOriginal() {

    if (!postsContainer) {
        return;
    }


    const postCards =
        Array.from(
            postsContainer.querySelectorAll(
                ".post-card"
            )
        );


    postCards.sort(
        (a, b) => {

            const aId =
                parseInt(
                    a.dataset.postId,
                    10
                );


            const bId =
                parseInt(
                    b.dataset.postId,
                    10
                );


            if (
                Number.isNaN(aId) ||
                Number.isNaN(bId)
            ) {

                return 0;

            }


            return aId - bId;

        }
    );


    postCards.forEach(
        card => {

            postsContainer.appendChild(
                card
            );

        }
    );

}


/* =========================================================
   30. CONNECT BUTTONS
   ========================================================= */

function initializeConnectButtons() {

    const buttons =
        document.querySelectorAll(
            ".connect-button"
        );


    buttons.forEach(
        button => {

            button.addEventListener(
                "click",
                () => {

                    if (
                        button.textContent.trim()
                        === "Connect"
                    ) {

                        button.textContent =
                            "Pending";


                        button.classList.add(
                            "pending"
                        );


                        showMessage(
                            "Connection request sent."
                        );

                    } else {

                        showMessage(
                            "Connection request is already pending."
                        );

                    }

                }
            );

        }
    );

}


/* =========================================================
   31. AUTOMATIC WATCH HISTORY
   ========================================================= */

function initializeVideoWatchTracking() {

    const postCards =
        document.querySelectorAll(
            ".post-card"
        );


    if (
        !postCards.length
    ) {

        return;

    }


    const watchedPosts =
        new Set();


    const observer =
        new IntersectionObserver(
            entries => {

                entries.forEach(
                    entry => {

                        const postCard =
                            entry.target;


                        const postId =
                            postCard.dataset.postId;


                        const post =
                            posts.find(
                                item =>
                                    item.id ===
                                    postId
                            );


                        if (!post) {

                            return;

                        }


                        if (
                            entry.isIntersecting
                        ) {

                            if (
                                postCard.watchTimer ||
                                watchedPosts.has(
                                    postId
                                )
                            ) {

                                return;

                            }


                            console.log(
                                "👀 Post visible:",
                                post.author
                            );


                            postCard.watchTimer =
                                setTimeout(
                                    () => {

                                        if (
                                            !watchedPosts.has(
                                                postId
                                            )
                                        ) {

                                            watchedPosts.add(
                                                postId
                                            );


                                            console.log(
                                                "⏱️ Post watched for 5 seconds:",
                                                post.author
                                            );


                                            recordWatchHistory(
                                                post
                                            );

                                        }

                                    },
                                    5000
                                );

                        } else {

                            if (
                                postCard.watchTimer
                            ) {

                                clearTimeout(
                                    postCard.watchTimer
                                );


                                postCard.watchTimer =
                                    null;

                            }

                        }

                    }
                );

            },
            {
                threshold: 0.5
            }
        );


    postCards.forEach(
        postCard => {

            observer.observe(
                postCard
            );

        }
    );


    console.log(
        "✅ 5-second watch tracking enabled."
    );

}


/* =========================================================
   32. WATCH TRACKING FOR NEW POSTS
   ========================================================= */

function initializeSinglePostWatchTracking(
    postCard,
    post
) {

    if (
        !postCard ||
        !post
    ) {

        return;

    }


    let timer =
        null;


    let alreadyWatched =
        false;


    const observer =
        new IntersectionObserver(
            entries => {

                entries.forEach(
                    entry => {

                        if (
                            entry.isIntersecting &&
                            !alreadyWatched &&
                            !timer
                        ) {

                            timer =
                                setTimeout(
                                    () => {

                                        if (
                                            !alreadyWatched
                                        ) {

                                            alreadyWatched =
                                                true;


                                            recordWatchHistory(
                                                post
                                            );

                                        }

                                    },
                                    5000
                                );

                        } else if (
                            !entry.isIntersecting &&
                            timer
                        ) {

                            clearTimeout(
                                timer
                            );


                            timer =
                                null;

                        }

                    }
                );

            },
            {
                threshold: 0.5
            }
        );


    observer.observe(
        postCard
    );

}


/* =========================================================
   33. SAVE WATCH HISTORY TO MYSQL
   ========================================================= */

async function recordWatchHistory(post) {

    if (!post) {
        return;
    }


    const historyData = {

        postId:
            String(post.id),

        author:
            post.author,

        authorImage:
            post.authorImage ||
            null,

        role:
            post.role ||
            null,

        type:
            post.type ||
            "text",

        content:
            post.content ||
            "",

        image:
            post.image ||
            null,

        video:
            post.video ||
            null

    };


    console.log(
        "📤 Sending watch history:",
        historyData
    );


    try {

        const response =
            await fetch(
                `${API_BASE_URL}/api/history`,
                {

                    method:
                        "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify(
                            historyData
                        )

                }
            );


        if (!response.ok) {

            throw new Error(
                `Server returned ${response.status}`
            );

        }


        const result =
            await response.json();


        if (
            result.success
        ) {

            console.log(
                "✅ Watch history saved."
            );

        } else {

            console.error(
                "❌ History error:",
                result.message
            );

        }

    } catch (error) {

        console.error(
            "❌ Could not save watch history:",
            error
        );

    }

}


/* =========================================================
   34. MODAL BACKGROUND CLICK
   ========================================================= */

document.addEventListener(
    "click",
    event => {

        if (
            createPostModal &&
            event.target ===
            createPostModal
        ) {

            closeCreatePostModal();

        }


        if (
            postDetailModal &&
            event.target ===
            postDetailModal
        ) {

            closePostModal();

        }

    }
);


/* =========================================================
   35. ESCAPE KEY
   ========================================================= */

document.addEventListener(
    "keydown",
    event => {

        if (
            event.key !== "Escape"
        ) {

            return;

        }


        if (
            createPostModal &&
            !createPostModal.hidden
        ) {

            closeCreatePostModal();

        }


        if (
            postDetailModal &&
            !postDetailModal.hidden
        ) {

            closePostModal();

        }

    }
);


/* =========================================================
   36. TOAST MESSAGE
   ========================================================= */

function showMessage(message) {

    let toast =
        document.getElementById(
            "toastMessage"
        );


    if (!toast) {

        toast =
            document.createElement(
                "div"
            );


        toast.id =
            "toastMessage";


        toast.style.position =
            "fixed";


        toast.style.bottom =
            "25px";


        toast.style.left =
            "50%";


        toast.style.transform =
            "translateX(-50%)";


        toast.style.zIndex =
            "5000";


        toast.style.padding =
            "12px 20px";


        toast.style.background =
            "#1d2226";


        toast.style.color =
            "#ffffff";


        toast.style.borderRadius =
            "6px";


        toast.style.fontSize =
            "14px";


        toast.style.boxShadow =
            "0 4px 15px rgba(0,0,0,0.2)";


        document.body.appendChild(
            toast
        );

    }


    toast.textContent =
        message;


    toast.style.display =
        "block";


    clearTimeout(
        toast.hideTimer
    );


    toast.hideTimer =
        setTimeout(
            () => {

                toast.style.display =
                    "none";

            },
            2500
        );

}


/* =========================================================
   37. HTML SECURITY
   ========================================================= */

function escapeHTML(value) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        value || "";


    return div.innerHTML;

}


/* =========================================================
   38. APPLICATION READY
   ========================================================= */

console.log(
    "✅ LinkedIn app.js loaded successfully."
);