import { $, api, avatarUrl, emptyState, errorMessage, esc, getUser, mount, postCard, postSkeleton } from "./core.js";

const params = new URLSearchParams(location.search);
const userId = Number(params.get("userid") ?? params.get("userId"));
const me = getUser();
const own = me && me.id === userId;

const loadUser = async () => {
  try {
    const { data } = await api.get(`/users/${userId}`);
    const u = data.data;
    document.title = `${u.name} · Murmur`;
    $("#profile").innerHTML = `
      <div class="profile-cover"></div>
      <div class="profile-body">
        <img src="${esc(avatarUrl(u))}" alt="" class="profile-avatar" onerror="this.src='images/profile.jpg'">
        <div class="profile-row">
          <div class="min-w-0">
            <h1 class="profile-name">${esc(u.name)}</h1>
            <p class="profile-handle">@${esc(u.username)}</p>
          </div>
          ${own ? `<button type="button" class="btn btn-primary" data-open="post"><i class="fa-solid fa-plus me-2"></i>New post</button>` : ""}
        </div>
        <dl class="stats">
          <div><dt>Posts</dt><dd>${u.posts_count ?? 0}</dd></div>
          <div><dt>Comments</dt><dd>${u.comments_count ?? 0}</dd></div>
        </dl>
      </div>`;
  } catch (err) {
    $("#profile").innerHTML = emptyState("fa-user", "Profile not found", errorMessage(err));
  }
};

const loadPosts = async () => {
  const list = $("#user-posts");
  list.innerHTML = postSkeleton() + postSkeleton();
  try {
    const { data } = await api.get(`/users/${userId}/posts`);
    const posts = data.data.reverse();
    list.innerHTML = posts.length
      ? posts.map((p) => postCard(p)).join("")
      : emptyState("fa-pen-to-square", own ? "You haven't posted yet" : "No posts yet", own ? "Share your first post with everyone." : "Nothing to show here.");
  } catch (err) {
    list.innerHTML = emptyState("fa-face-frown", "Couldn't load posts", errorMessage(err));
  }
};

mount(own ? "profile" : "",  { onChange: () => (loadUser(), loadPosts()) });
loadUser();
loadPosts();
