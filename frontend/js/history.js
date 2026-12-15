/* =========================================================
   WATCH HISTORY JAVASCRIPT
   COMPLETE CORRECTED VERSION
========================================================= */

const API_URL = "http://127.0.0.1:5000/api/history";

let historyData = [];
let filteredHistory = [];

let currentFilter = "all";
let currentSearch = "";
let currentSort = "latest";


// =========================================================
// PAGE LOAD
// =========================================================

document.addEventListener("DOMContentLoaded", () => {

    loadHistory();

    setupSearch();

    setupFilters();

    setupSorting();

    setupClearHistory();

    setupNavigation();

});


// =========================================================
// LOAD HISTORY
// =========================================================

async function loadHistory() {

    const loading =
        document.getElementById("historyLoading");

    if (loading) {
        loading.hidden = false;
    }

    try {

        const response =
            await fetch(API_URL, {
                cache: "no-store"
            });

        if (!response.ok) {
            throw new Error(
                `Server returned ${response.status}`
            );
        }

        const data =
            await response.json();

        if (!data.success) {

            throw new Error(
                data.message ||
                "Unable to load history."
            );

        }

        historyData =
            Array.isArray(data.history)
                ? data.history
                : [];

        applyFiltersAndRender();

    }

    catch (error) {

        console.error(
            "History loading error:",
            error
        );

        historyData = [];

        applyFiltersAndRender();

        showToast(
            "Unable to load Watch History."
        );

    }

    finally {

        if (loading) {
            loading.hidden = true;
        }

    }

}


// =========================================================
// SEARCH
// =========================================================

function setupSearch() {

    const topSearch =
        document.getElementById(
            "historySearch"
        );

    const pageSearch =
        document.getElementById(
            "historyPageSearch"
        );


    if (topSearch) {

        topSearch.addEventListener(
            "input",
            () => {

                currentSearch =
                    topSearch.value
                        .trim()
                        .toLowerCase();

                if (pageSearch) {
                    pageSearch.value =
                        topSearch.value;
                }

                applyFiltersAndRender();

            }
        );

    }


    if (pageSearch) {

        pageSearch.addEventListener(
            "input",
            () => {

                currentSearch =
                    pageSearch.value
                        .trim()
                        .toLowerCase();

                if (topSearch) {
                    topSearch.value =
                        pageSearch.value;
                }

                applyFiltersAndRender();

            }
        );

    }

}


// =========================================================
// FILTERS
// =========================================================

function setupFilters() {

    const filters =
        document.querySelectorAll(
            ".history-filter"
        );


    filters.forEach(button => {

        button.addEventListener(
            "click",
            () => {

                filters.forEach(item => {
                    item.classList.remove(
                        "active"
                    );
                });

                button.classList.add(
                    "active"
                );

                currentFilter =
                    button.dataset.filter ||
                    "all";

                applyFiltersAndRender();

            }
        );

    });

}


// =========================================================
// SORTING
// =========================================================

function setupSorting() {

    const sort =
        document.getElementById(
            "historySort"
        );


    if (!sort) {
        return;
    }


    sort.addEventListener(
        "change",
        () => {

            currentSort =
                sort.value;

            applyFiltersAndRender();

        }
    );

}


// =========================================================
// FILTER + SEARCH + SORT
// =========================================================

function applyFiltersAndRender() {

    let result =
        [...historyData];


    // -----------------------------------------------------
    // FILTER
    // -----------------------------------------------------

    if (currentFilter !== "all") {

        result =
            result.filter(item => {

                const type =
                    String(
                        item.post_type || ""
                    ).toLowerCase();


                if (
                    currentFilter === "post"
                ) {

                    return (
                        type === "post" ||
                        type === "text"
                    );

                }


                return type === currentFilter;

            });

    }


    // -----------------------------------------------------
    // SEARCH
    // -----------------------------------------------------

    if (currentSearch) {

        result =
            result.filter(item => {

                const searchableText = [

                    item.author,
                    item.role,
                    item.content,
                    item.post_type,
                    item.title

                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();


                return searchableText.includes(
                    currentSearch
                );

            });

    }


    // -----------------------------------------------------
    // DATE SORT
    // -----------------------------------------------------

    if (
        currentSort === "latest" ||
        currentSort === "oldest"
    ) {

        result.sort(
            (a, b) => {

                const dateA =
                    parseDate(
                        a.watched_at
                    );

                const dateB =
                    parseDate(
                        b.watched_at
                    );


                return currentSort === "latest"
                    ? dateB - dateA
                    : dateA - dateB;

            }
        );

    }


    // -----------------------------------------------------
    // TYPE SORT
    // -----------------------------------------------------

    else {

        const sortType =
            currentSort.replace(
                /s$/,
                ""
            );


        result.sort(
            (a, b) => {

                const aType =
                    String(
                        a.post_type || ""
                    ).toLowerCase();

                const bType =
                    String(
                        b.post_type || ""
                    ).toLowerCase();


                if (
                    aType === sortType &&
                    bType !== sortType
                ) {

                    return -1;

                }


                if (
                    aType !== sortType &&
                    bType === sortType
                ) {

                    return 1;

                }


                return 0;

            }
        );

    }


    filteredHistory =
        result;


    renderHistory();

}


// =========================================================
// RENDER HISTORY
// =========================================================

function renderHistory() {

    const list =
        document.getElementById(
            "historyList"
        );

    const empty =
        document.getElementById(
            "historyEmpty"
        );

    const noSearch =
        document.getElementById(
            "noSearchResults"
        );

    const count =
        document.getElementById(
            "historyCount"
        );


    if (!list) {
        return;
    }


    // -----------------------------------------------------
    // IMPORTANT
    // -----------------------------------------------------
    // Destroy old cards only once.
    // We do not continuously modify image src.
    // -----------------------------------------------------

    list.innerHTML = "";


    // -----------------------------------------------------
    // COUNT
    // -----------------------------------------------------

    if (count) {

        count.textContent =
            `${filteredHistory.length} item${
                filteredHistory.length === 1
                    ? ""
                    : "s"
            }`;

    }


    // -----------------------------------------------------
    // EMPTY
    // -----------------------------------------------------

    if (
        filteredHistory.length === 0
    ) {

        if (currentSearch) {

            if (noSearch) {
                noSearch.hidden = false;
            }

            if (empty) {
                empty.hidden = true;
            }

        }

        else {

            if (empty) {
                empty.hidden = false;
            }

            if (noSearch) {
                noSearch.hidden = true;
            }

        }

        return;

    }


    if (empty) {
        empty.hidden = true;
    }

    if (noSearch) {
        noSearch.hidden = true;
    }


    // -----------------------------------------------------
    // CREATE CARDS
    // -----------------------------------------------------

    const fragment =
        document.createDocumentFragment();


    filteredHistory.forEach(item => {

        const card =
            createHistoryCard(item);

        fragment.appendChild(card);

    });


    list.appendChild(fragment);

}


// =========================================================
// CREATE HISTORY CARD
// =========================================================

function createHistoryCard(item) {

    const card =
        document.createElement("article");


    card.className =
        "history-item";


    card.setAttribute(
        "data-post-id",
        item.post_id || ""
    );


    // -----------------------------------------------------
    // CARD CLICK
    // -----------------------------------------------------

    card.addEventListener(
        "click",
        event => {

            if (
                event.target.closest(
                    ".history-delete-button"
                )
            ) {

                return;

            }


            openActualContent(item);

        }
    );


    // =====================================================
    // THUMBNAIL
    // =====================================================

    const thumbnail =
        document.createElement("div");


    thumbnail.className =
        "history-thumbnail-wrapper";


    const image =
        document.createElement("img");


    image.className =
        "history-thumbnail";


    image.alt =
        item.content ||
        "Post content";


    image.loading =
        "lazy";


    /*
       IMPORTANT FIX

       Do not keep changing image.src inside
       the error event.

       Repeatedly doing:

       image.src = defaultImage

       can cause blinking when the original
       image is unavailable.

       We decide the source only once.
    */

    const mediaPath =
        getThumbnailPath(item);


    if (mediaPath) {

        image.src =
            mediaPath;

    }

    else {

        image.src =
            getMediaURL(
                "images/default-post.jpg"
            );

    }


    /*
       IMPORTANT FIX

       If the image fails, simply hide it.

       DO NOT assign another src here.
       This prevents repeated loading/blinking.
    */

    image.addEventListener(
        "error",
        () => {

            image.onerror = null;

            image.classList.add(
                "thumbnail-load-failed"
            );

        },
        {
            once: true
        }
    );


    thumbnail.appendChild(
        image
    );


    // =====================================================
    // VIDEO PLAY ICON
    // =====================================================

    if (
        String(
            item.post_type || ""
        ).toLowerCase() === "video"
    ) {

        const playIcon =
            document.createElement("div");


        playIcon.className =
            "history-play-icon";


        playIcon.innerHTML =
            "▶";


        thumbnail.appendChild(
            playIcon
        );

    }


    // =====================================================
    // CONTENT
    // =====================================================

    const content =
        document.createElement("div");


    content.className =
        "history-item-content";


    // =====================================================
    // AUTHOR ROW
    // =====================================================

    const authorRow =
        document.createElement("div");


    authorRow.className =
        "history-author-row";


    // -----------------------------------------------------
    // AUTHOR IMAGE
    // -----------------------------------------------------

    if (item.author_image) {

        const profileImage =
            document.createElement("img");


        profileImage.className =
            "history-author-image";


        profileImage.alt =
            item.author ||
            "Profile";


        const authorImageURL =
            getMediaURL(
                item.author_image
            );


        if (authorImageURL) {

            profileImage.src =
                authorImageURL;

        }


        profileImage.addEventListener(
            "error",
            () => {

                profileImage.onerror =
                    null;

                profileImage.style.display =
                    "none";

            },
            {
                once: true
            }
        );


        authorRow.appendChild(
            profileImage
        );

    }


    // -----------------------------------------------------
    // AUTHOR NAME
    // -----------------------------------------------------

    const author =
        document.createElement("strong");


    author.textContent =
        item.author ||
        "Unknown person";


    authorRow.appendChild(
        author
    );


    content.appendChild(
        authorRow
    );


    // =====================================================
    // ROLE
    // =====================================================

    if (item.role) {

        const role =
            document.createElement("span");


        role.className =
            "history-author-role";


        role.textContent =
            item.role;


        content.appendChild(
            role
        );

    }


    // =====================================================
    // POST CONTENT
    // =====================================================

    const text =
        document.createElement("p");


    text.className =
        "history-content-text";


    text.textContent =
        item.content ||
        getContentTypeLabel(
            item.post_type
        );


    content.appendChild(
        text
    );


    // =====================================================
    // VIEWED TIME
    // =====================================================

    const watched =
        document.createElement("small");


    watched.className =
        "history-watched-time";


    watched.textContent =
        "Viewed " +
        formatDate(
            item.watched_at
        );


    content.appendChild(
        watched
    );


    // =====================================================
    // TYPE BADGE
    // =====================================================

    const badge =
        document.createElement("span");


    badge.className =
        "history-type-badge";


    badge.textContent =
        getContentTypeLabel(
            item.post_type
        );


    content.appendChild(
        badge
    );


    // =====================================================
    // DELETE BUTTON
    // =====================================================

    const deleteButton =
        document.createElement("button");


    deleteButton.type =
        "button";


    deleteButton.className =
        "history-delete-button";


    deleteButton.textContent =
        "×";


    deleteButton.title =
        "Remove from history";


    deleteButton.addEventListener(
        "click",
        async event => {

            event.preventDefault();

            event.stopPropagation();

            await deleteHistoryItem(
                item.id
            );

        }
    );


    // =====================================================
    // APPEND
    // =====================================================

    card.appendChild(
        thumbnail
    );

    card.appendChild(
        content
    );

    card.appendChild(
        deleteButton
    );


    return card;

}


// =========================================================
// GET THUMBNAIL PATH
// =========================================================

function getThumbnailPath(item) {

    const type =
        String(
            item.post_type || ""
        ).toLowerCase();


    /*
       VIDEO

       Use saved image/thumbnail.
       Do NOT load the actual video into
       the thumbnail.
    */

    if (type === "video") {

        if (item.image) {

            return getMediaURL(
                item.image
            );

        }

        return getMediaURL(
            "images/default-post.jpg"
        );

    }


    /*
       IMAGE
    */

    if (type === "image") {

        if (item.image) {

            return getMediaURL(
                item.image
            );

        }

        return getMediaURL(
            "images/default-post.jpg"
        );

    }


    /*
       ARTICLE
    */

    if (type === "article") {

        if (item.image) {

            return getMediaURL(
                item.image
            );

        }

        return getMediaURL(
            "images/default-post.jpg"
        );

    }


    /*
       FILE
    */

    if (type === "file") {

        if (item.image) {

            return getMediaURL(
                item.image
            );

        }

        return getMediaURL(
            "images/default-post.jpg"
        );

    }


    /*
       NORMAL POST

       This is the important part for
       your post thumbnail.

       Use the saved image if available.
    */

    if (
        item.image
    ) {

        return getMediaURL(
            item.image
        );

    }


    return getMediaURL(
        "images/default-post.jpg"
    );

}


// =========================================================
// MEDIA URL
// =========================================================

function getMediaURL(path) {

    if (!path) {
        return "";
    }


    const original =
        String(path).trim();


    // -----------------------------------------------------
    // ABSOLUTE URL
    // -----------------------------------------------------

    if (
        /^https?:\/\//i.test(
            original
        )
    ) {

        return original;

    }


    // -----------------------------------------------------
    // BLOB / DATA
    // -----------------------------------------------------

    if (
        /^(blob:|data:)/i.test(
            original
        )
    ) {

        return original;

    }


    // -----------------------------------------------------
    // CLEAN PATH
    // -----------------------------------------------------

    const cleanPath =
        original
            .replace(
                /\\/g,
                "/"
            )
            .replace(
                /^(\.\.\/)+/,
                ""
            )
            .replace(
                /^\/+/,
                ""
            );


    return cleanPath;

}


// =========================================================
// OPEN ACTUAL CONTENT
// =========================================================

function openActualContent(item) {

    const type =
        String(
            item.post_type || ""
        ).toLowerCase();


    console.log(
        "Opening history item:",
        item
    );


    // -----------------------------------------------------
    // VIDEO
    // -----------------------------------------------------

    if (type === "video") {

        if (item.video) {

            openVideoPlayer(item);

        }

        else {

            showToast(
                "Video file is not available."
            );

        }

        return;

    }


    // -----------------------------------------------------
    // IMAGE
    // -----------------------------------------------------

    if (type === "image") {

        if (item.image) {

            openImageViewer(item);

        }

        else {

            showToast(
                "Image is not available."
            );

        }

        return;

    }


    // -----------------------------------------------------
    // ARTICLE
    // -----------------------------------------------------

    if (type === "article") {

        openArticleViewer(item);

        return;

    }


    // -----------------------------------------------------
    // FILE
    // -----------------------------------------------------

    if (type === "file") {

        openFileViewer(item);

        return;

    }


    // -----------------------------------------------------
    // NORMAL POST
    // -----------------------------------------------------

    openPostViewer(item);

}


// =========================================================
// VIDEO PLAYER
// =========================================================

function openVideoPlayer(item) {

    if (!item.video) {

        showToast(
            "Video file is not available."
        );

        return;

    }


    const overlay =
        document.createElement("div");


    overlay.className =
        "history-content-overlay";


    const container =
        document.createElement("div");


    container.className =
        "history-video-container";


    const closeButton =
        document.createElement("button");


    closeButton.type =
        "button";


    closeButton.className =
        "history-content-close";


    closeButton.innerHTML =
        "×";


    closeButton.setAttribute(
        "aria-label",
        "Close video"
    );


    const title =
        document.createElement("h2");


    title.textContent =
        item.author
            ? `${item.author}'s Video`
            : "Video";


    const video =
        document.createElement("video");


    video.className =
        "history-video-player";


    video.controls =
        true;


    video.autoplay =
        true;


    video.playsInline =
        true;


    video.preload =
        "metadata";


    video.src =
        getMediaURL(
            item.video
        );


    // -----------------------------------------------------
    // CLOSE
    // -----------------------------------------------------

    function closeVideo() {

        video.pause();

        video.removeAttribute(
            "src"
        );

        video.load();

        overlay.remove();

    }


    closeButton.addEventListener(
        "click",
        closeVideo
    );


    video.addEventListener(
        "error",
        () => {

            console.error(
                "Video could not be loaded:",
                video.src
            );

            showToast(
                "Unable to play this video."
            );

        },
        {
            once: true
        }
    );


    container.appendChild(
        closeButton
    );

    container.appendChild(
        title
    );

    container.appendChild(
        video
    );


    overlay.appendChild(
        container
    );


    document.body.appendChild(
        overlay
    );


    // -----------------------------------------------------
    // PLAY
    // -----------------------------------------------------

    video.play().catch(
        error => {

            console.log(
                "Autoplay blocked:",
                error
            );

        }
    );


    // -----------------------------------------------------
    // CLICK OUTSIDE
    // -----------------------------------------------------

    overlay.addEventListener(
        "click",
        event => {

            if (
                event.target === overlay
            ) {

                closeVideo();

            }

        }
    );

}


// =========================================================
// IMAGE VIEWER
// =========================================================

function openImageViewer(item) {

    if (!item.image) {

        showToast(
            "Image is not available."
        );

        return;

    }


    const overlay =
        document.createElement("div");


    overlay.className =
        "history-content-overlay";


    const container =
        document.createElement("div");


    container.className =
        "history-image-container";


    const image =
        document.createElement("img");


    image.className =
        "history-full-image";


    image.src =
        getMediaURL(
            item.image
        );


    image.alt =
        item.content ||
        "Post image";


    image.addEventListener(
        "error",
        () => {

            image.style.display =
                "none";

            showToast(
                "Unable to load image."
            );

        },
        {
            once: true
        }
    );


    const close =
        document.createElement("button");


    close.type =
        "button";


    close.className =
        "history-content-close";


    close.innerHTML =
        "×";


    close.setAttribute(
        "aria-label",
        "Close image"
    );


    close.addEventListener(
        "click",
        () => {

            overlay.remove();

        }
    );


    container.appendChild(
        close
    );

    container.appendChild(
        image
    );


    overlay.appendChild(
        container
    );


    document.body.appendChild(
        overlay
    );


    overlay.addEventListener(
        "click",
        event => {

            if (
                event.target === overlay
            ) {

                overlay.remove();

            }

        }
    );

}


// =========================================================
// POST VIEWER
// =========================================================
// IMPORTANT:
// Normal posts no longer redirect to index.html.
// They open directly inside History.
// =========================================================

function openPostViewer(item) {

    const overlay =
        document.createElement("div");


    overlay.className =
        "history-content-overlay";


    const postBox =
        document.createElement("div");


    postBox.className =
        "history-article-container";


    // -----------------------------------------------------
    // CLOSE BUTTON
    // -----------------------------------------------------

    const closeButton =
        document.createElement("button");


    closeButton.type =
        "button";


    closeButton.className =
        "history-content-close";


    closeButton.innerHTML =
        "×";


    closeButton.setAttribute(
        "aria-label",
        "Close post"
    );


    closeButton.addEventListener(
        "click",
        () => {

            overlay.remove();

        }
    );


    // -----------------------------------------------------
    // TYPE
    // -----------------------------------------------------

    const typeLabel =
        document.createElement("div");


    typeLabel.className =
        "history-article-type";


    typeLabel.textContent =
        "📝 Post";


    // -----------------------------------------------------
    // AUTHOR
    // -----------------------------------------------------

    const author =
        document.createElement("h3");


    author.className =
        "history-article-author";


    author.textContent =
        item.author ||
        "Unknown person";


    // -----------------------------------------------------
    // ROLE
    // -----------------------------------------------------

    let role = null;


    if (item.role) {

        role =
            document.createElement("p");


        role.className =
            "history-article-role";


        role.textContent =
            item.role;

    }


    // -----------------------------------------------------
    // IMAGE
    // -----------------------------------------------------

    let postImage = null;


    if (item.image) {

        postImage =
            document.createElement("img");


        postImage.className =
            "history-article-image";


        postImage.src =
            getMediaURL(
                item.image
            );


        postImage.alt =
            item.content ||
            "Post image";


        postImage.addEventListener(
            "error",
            () => {

                postImage.style.display =
                    "none";

            },
            {
                once: true
            }
        );

    }


    // -----------------------------------------------------
    // CONTENT
    // -----------------------------------------------------

    const postContent =
        document.createElement("p");


    postContent.className =
        "history-article-content";


    postContent.textContent =
        item.content ||
        "No post content is available.";


    // -----------------------------------------------------
    // VIEWED TIME
    // -----------------------------------------------------

    const viewed =
        document.createElement("small");


    viewed.className =
        "history-article-viewed";


    viewed.textContent =
        "Viewed " +
        formatDate(
            item.watched_at
        );


    // -----------------------------------------------------
    // APPEND
    // -----------------------------------------------------

    postBox.appendChild(
        closeButton
    );


    postBox.appendChild(
        typeLabel
    );


    postBox.appendChild(
        author
    );


    if (role) {

        postBox.appendChild(
            role
        );

    }


    if (postImage) {

        postBox.appendChild(
            postImage
        );

    }


    postBox.appendChild(
        postContent
    );


    postBox.appendChild(
        viewed
    );


    overlay.appendChild(
        postBox
    );


    document.body.appendChild(
        overlay
    );


    // -----------------------------------------------------
    // CLOSE OUTSIDE
    // -----------------------------------------------------

    overlay.addEventListener(
        "click",
        event => {

            if (
                event.target === overlay
            ) {

                overlay.remove();

            }

        }
    );

}


// =========================================================
// ARTICLE VIEWER
// =========================================================

function openArticleViewer(item) {

    const overlay =
        document.createElement("div");


    overlay.className =
        "history-content-overlay";


    const articleBox =
        document.createElement("div");


    articleBox.className =
        "history-article-container";


    // -----------------------------------------------------
    // CLOSE
    // -----------------------------------------------------

    const closeButton =
        document.createElement("button");


    closeButton.type =
        "button";


    closeButton.className =
        "history-content-close";


    closeButton.innerHTML =
        "×";


    closeButton.setAttribute(
        "aria-label",
        "Close article"
    );


    closeButton.addEventListener(
        "click",
        () => {

            overlay.remove();

        }
    );


    // -----------------------------------------------------
    // TYPE
    // -----------------------------------------------------

    const typeLabel =
        document.createElement("div");


    typeLabel.className =
        "history-article-type";


    typeLabel.textContent =
        "📄 Article";


    // -----------------------------------------------------
    // AUTHOR
    // -----------------------------------------------------

    const author =
        document.createElement("h3");


    author.className =
        "history-article-author";


    author.textContent =
        item.author ||
        "Unknown author";


    // -----------------------------------------------------
    // ROLE
    // -----------------------------------------------------

    if (item.role) {

        const role =
            document.createElement("p");


        role.className =
            "history-article-role";


        role.textContent =
            item.role;


        articleBox.appendChild(
            role
        );

    }


    // -----------------------------------------------------
    // IMAGE
    // -----------------------------------------------------

    if (item.image) {

        const articleImage =
            document.createElement("img");


        articleImage.className =
            "history-article-image";


        articleImage.src =
            getMediaURL(
                item.image
            );


        articleImage.alt =
            item.content ||
            "Article image";


        articleImage.addEventListener(
            "error",
            () => {

                articleImage.style.display =
                    "none";

            },
            {
                once: true
            }
        );


        articleBox.appendChild(
            articleImage
        );

    }


    // -----------------------------------------------------
    // TITLE
    // -----------------------------------------------------

    const title =
        document.createElement("h2");


    title.className =
        "history-article-title";


    title.textContent =
        getArticleTitle(item);


    // -----------------------------------------------------
    // CONTENT
    // -----------------------------------------------------

    const articleContent =
        document.createElement("p");


    articleContent.className =
        "history-article-content";


    articleContent.textContent =
        item.content ||
        "No article content is available.";


    // -----------------------------------------------------
    // VIEWED
    // -----------------------------------------------------

    const viewed =
        document.createElement("small");


    viewed.className =
        "history-article-viewed";


    viewed.textContent =
        "Viewed " +
        formatDate(
            item.watched_at
        );


    // -----------------------------------------------------
    // APPEND
    // -----------------------------------------------------

    articleBox.appendChild(
        closeButton
    );

    articleBox.appendChild(
        typeLabel
    );

    articleBox.appendChild(
        author
    );

    articleBox.appendChild(
        title
    );

    articleBox.appendChild(
        articleContent
    );

    articleBox.appendChild(
        viewed
    );


    overlay.appendChild(
        articleBox
    );


    document.body.appendChild(
        overlay
    );


    // -----------------------------------------------------
    // CLOSE OUTSIDE
    // -----------------------------------------------------

    overlay.addEventListener(
        "click",
        event => {

            if (
                event.target === overlay
            ) {

                overlay.remove();

            }

        }
    );

}


// =========================================================
// FILE VIEWER
// =========================================================

function openFileViewer(item) {

    const overlay =
        document.createElement("div");


    overlay.className =
        "history-content-overlay";


    const fileBox =
        document.createElement("div");


    fileBox.className =
        "history-article-container";


    // -----------------------------------------------------
    // CLOSE
    // -----------------------------------------------------

    const closeButton =
        document.createElement("button");


    closeButton.type =
        "button";


    closeButton.className =
        "history-content-close";


    closeButton.innerHTML =
        "×";


    closeButton.setAttribute(
        "aria-label",
        "Close file"
    );


    closeButton.addEventListener(
        "click",
        () => {

            overlay.remove();

        }
    );


    // -----------------------------------------------------
    // TYPE
    // -----------------------------------------------------

    const typeLabel =
        document.createElement("div");


    typeLabel.className =
        "history-article-type";


    typeLabel.textContent =
        "📁 File";


    // -----------------------------------------------------
    // AUTHOR
    // -----------------------------------------------------

    const author =
        document.createElement("h3");


    author.className =
        "history-article-author";


    author.textContent =
        item.author ||
        "Unknown person";


    // -----------------------------------------------------
    // CONTENT
    // -----------------------------------------------------

    const content =
        document.createElement("p");


    content.className =
        "history-article-content";


    content.textContent =
        item.content ||
        "File information is not available.";


    // -----------------------------------------------------
    // FILE LINK
    // -----------------------------------------------------

    if (item.file) {

        const fileLink =
            document.createElement("a");


        fileLink.href =
            getMediaURL(
                item.file
            );


        fileLink.target =
            "_blank";


        fileLink.rel =
            "noopener noreferrer";


        fileLink.className =
            "go-to-feed-button";


        fileLink.textContent =
            "Open File";


        fileBox.appendChild(
            fileLink
        );

    }


    // -----------------------------------------------------
    // VIEWED
    // -----------------------------------------------------

    const viewed =
        document.createElement("small");


    viewed.className =
        "history-article-viewed";


    viewed.textContent =
        "Viewed " +
        formatDate(
            item.watched_at
        );


    // -----------------------------------------------------
    // APPEND
    // -----------------------------------------------------

    fileBox.appendChild(
        closeButton
    );

    fileBox.appendChild(
        typeLabel
    );

    fileBox.appendChild(
        author
    );

    fileBox.appendChild(
        content
    );

    fileBox.appendChild(
        viewed
    );


    overlay.appendChild(
        fileBox
    );


    document.body.appendChild(
        overlay
    );


    overlay.addEventListener(
        "click",
        event => {

            if (
                event.target === overlay
            ) {

                overlay.remove();

            }

        }
    );

}


// =========================================================
// ARTICLE TITLE
// =========================================================

function getArticleTitle(item) {

    if (item.title) {

        return item.title;

    }


    if (item.content) {

        const words =
            item.content
                .trim()
                .split(/\s+/);


        if (words.length <= 10) {

            return item.content.trim();

        }


        return (
            words
                .slice(0, 10)
                .join(" ") +
            "..."
        );

    }


    return "Article";

}


// =========================================================
// DELETE ONE HISTORY ITEM
// =========================================================

async function deleteHistoryItem(
    historyId
) {

    try {

        const response =
            await fetch(
                `${API_URL}/${historyId}`,
                {
                    method: "DELETE"
                }
            );


        if (!response.ok) {

            throw new Error(
                `Server returned ${response.status}`
            );

        }


        const data =
            await response.json();


        if (!data.success) {

            throw new Error(
                data.message ||
                "Unable to delete item."
            );

        }


        historyData =
            historyData.filter(
                item =>
                    Number(item.id) !==
                    Number(historyId)
            );


        applyFiltersAndRender();


        showToast(
            "Removed from Watch History."
        );

    }

    catch (error) {

        console.error(
            "Delete history error:",
            error
        );


        showToast(
            "Unable to remove history item."
        );

    }

}


// =========================================================
// CLEAR HISTORY SETUP
// =========================================================

function setupClearHistory() {

    const clearButton =
        document.getElementById(
            "clearHistoryButton"
        );


    const modal =
        document.getElementById(
            "clearHistoryModal"
        );


    const closeButton =
        document.getElementById(
            "closeClearHistoryModal"
        );


    const cancelButton =
        document.getElementById(
            "cancelClearHistory"
        );


    const confirmButton =
        document.getElementById(
            "confirmClearHistory"
        );


    if (!clearButton) {
        return;
    }


    clearButton.addEventListener(
        "click",
        () => {

            if (modal) {

                modal.hidden =
                    false;

            }

        }
    );


    if (closeButton) {

        closeButton.addEventListener(
            "click",
            () => {

                if (modal) {

                    modal.hidden =
                        true;

                }

            }
        );

    }


    if (cancelButton) {

        cancelButton.addEventListener(
            "click",
            () => {

                if (modal) {

                    modal.hidden =
                        true;

                }

            }
        );

    }


    if (confirmButton) {

        confirmButton.addEventListener(
            "click",
            async () => {

                await clearAllHistory();


                if (modal) {

                    modal.hidden =
                        true;

                }

            }
        );

    }

}


// =========================================================
// CLEAR ALL HISTORY
// =========================================================

async function clearAllHistory() {

    try {

        const response =
            await fetch(
                API_URL,
                {
                    method: "DELETE"
                }
            );


        if (!response.ok) {

            throw new Error(
                `Server returned ${response.status}`
            );

        }


        const data =
            await response.json();


        if (!data.success) {

            throw new Error(
                data.message ||
                "Unable to clear history."
            );

        }


        historyData = [];

        filteredHistory = [];


        applyFiltersAndRender();


        showToast(
            "Watch History cleared."
        );

    }

    catch (error) {

        console.error(
            "Clear history error:",
            error
        );


        showToast(
            "Unable to clear Watch History."
        );

    }

}


// =========================================================
// NAVIGATION
// =========================================================

function setupNavigation() {

    const network =
        document.getElementById(
            "networkButton"
        );


    const jobs =
        document.getElementById(
            "jobsButton"
        );


    const messages =
        document.getElementById(
            "messagesButton"
        );


    const notifications =
        document.getElementById(
            "notificationsButton"
        );


    if (network) {

        network.addEventListener(
            "click",
            event => {

                event.preventDefault();

                showToast(
                    "My Network clicked."
                );

            }
        );

    }


    if (jobs) {

        jobs.addEventListener(
            "click",
            event => {

                event.preventDefault();

                showToast(
                    "Jobs clicked."
                );

            }
        );

    }


    if (messages) {

        messages.addEventListener(
            "click",
            event => {

                event.preventDefault();

                showToast(
                    "Messaging clicked."
                );

            }
        );

    }


    if (notifications) {

        notifications.addEventListener(
            "click",
            event => {

                event.preventDefault();

                showToast(
                    "Notifications clicked."
                );

            }
        );

    }

}


// =========================================================
// CONTENT TYPE
// =========================================================

function getContentTypeLabel(type) {

    switch (
        String(type || "").toLowerCase()
    ) {

        case "video":
            return "🎥 Video";

        case "image":
            return "🖼️ Image";

        case "article":
            return "📄 Article";

        case "file":
            return "📁 File";

        case "post":
        case "text":
        default:
            return "📝 Post";

    }

}


// =========================================================
// DATE
// =========================================================

function parseDate(dateString) {

    if (!dateString) {
        return 0;
    }


    const normalized =
        String(dateString)
            .replace(" ", "T");


    const timestamp =
        new Date(
            normalized
        ).getTime();


    return Number.isNaN(timestamp)
        ? 0
        : timestamp;

}


function formatDate(dateString) {

    if (!dateString) {

        return "Recently";

    }


    const timestamp =
        parseDate(
            dateString
        );


    if (!timestamp) {

        return dateString;

    }


    return new Date(
        timestamp
    ).toLocaleString(
        [],
        {
            dateStyle: "medium",
            timeStyle: "short"
        }
    );

}


// =========================================================
// TOAST
// =========================================================

function showToast(message) {

    const toast =
        document.getElementById(
            "toastMessage"
        );


    if (!toast) {
        return;
    }


    toast.textContent =
        message;


    toast.classList.add(
        "show"
    );


    clearTimeout(
        window.historyToastTimer
    );


    window.historyToastTimer =
        setTimeout(
            () => {

                toast.classList.remove(
                    "show"
                );

            },
            3000
        );

}


// =========================================================
// ESC KEY
// =========================================================

document.addEventListener(
    "keydown",
    event => {

        if (
            event.key !== "Escape"
        ) {

            return;

        }


        const overlay =
            document.querySelector(
                ".history-content-overlay"
            );


        if (overlay) {

            const video =
                overlay.querySelector(
                    "video"
                );


            if (video) {

                video.pause();

                video.removeAttribute(
                    "src"
                );

                video.load();

            }


            overlay.remove();

        }


        const modal =
            document.getElementById(
                "clearHistoryModal"
            );


        if (
            modal &&
            !modal.hidden
        ) {

            modal.hidden =
                true;

        }

    }
);