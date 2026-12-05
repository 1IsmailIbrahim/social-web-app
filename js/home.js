import { $, api, avatar, emptyState, errorMessage, esc, getUser, mount, postCard, postSkeleton, toast } from "./core.js";

const LIMIT = 8;
let page = 0;
let lastPage = Infinity;
let loading = false;

const feed = $("#feed");
const sentinel = $("#feed-end");

const loadMore = async () => {
  if (loading || page >= lastPage) return;
  loading = true;
  sentinel.innerHTML = postSkeleton();
  try {
    const { data } = await api.get("/posts", { params: { page: page + 1, limit: LIMIT } });
    page = data.meta.current_page;
    lastPage = data.meta.last_page;
    feed.insertAdjacentHTML("beforeend", data.data.map((p) => postCard(p)).join(""));
    if (!feed.children.length) feed.innerHTML = emptyState("fa-comments", "No posts yet", "Be the first to write something.");
    sentinel.innerHTML = page >= lastPage ? `<p class="feed-done">You're all caught up</p>` : "";
  } catch (err) {
    sentinel.innerHTML = `<p class="feed-done">Couldn't load posts. <button type="button" class="link-btn" id="retry">Try again</button></p>`;
    $("#retry").onclick = loadMore;
    toast(errorMessage(err), "error");
  } finally {
    loading = false;
  }
};

const reload = () => {
  page = 0;
  lastPage = Infinity;
  feed.innerHTML = "";
  scrollTo({ top: 0 });
  loadMore();
};

mount("home", { onChange: reload });

const me = getUser();
if (me) {
  $("#composer").innerHTML = `
    <div class="composer">
      ${avatar(me, 44)}
      <button type="button" class="composer-input" data-open="post">What's on your mind, ${esc(me.name.split(" ")[0])}?</button>
      <button type="button" class="icon-btn" data-open="post" aria-label="Add a photo"><i class="fa-regular fa-image"></i></button>
    </div>`;
}

// load the next page when the end of the feed comes into view
new IntersectionObserver((entries) => entries[0].isIntersecting && loadMore(), { rootMargin: "600px" }).observe(sentinel);
