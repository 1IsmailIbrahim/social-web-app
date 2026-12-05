import { $, api, avatar, emptyState, errorMessage, esc, getUser, mount, postCard, toast } from "./core.js";

const id = new URLSearchParams(location.search).get("postId") ?? new URLSearchParams(location.search).get("PostId");
const root = $("#post");

const comment = (c) => `
  <li class="comment">
    <a href="profile.html?userid=${c.author.id}">${avatar(c.author, 36)}</a>
    <div class="comment-bubble">
      <a href="profile.html?userid=${c.author.id}" class="comment-name">${esc(c.author.name)} <span>@${esc(c.author.username)}</span></a>
      <p>${esc(c.body)}</p>
    </div>
  </li>`;

const load = async () => {
  try {
    const { data } = await api.get(`/posts/${id}`);
    const post = data.data;
    const me = getUser();
    document.title = `${post.title || post.author.name + "'s post"} · Murmur`;
    root.innerHTML = `
      ${postCard(post, { link: false })}
      <section class="comments" aria-labelledby="comments-title">
        <h2 id="comments-title" class="comments-title">Comments <span>${post.comments.length}</span></h2>
        ${
          me
            ? `<form class="comment-form" id="comment-form">
                ${avatar(me, 36)}
                <input name="body" class="form-control" placeholder="Write a comment…" aria-label="Write a comment" autocomplete="off" maxlength="500">
                <button type="submit" class="btn btn-primary" aria-label="Send"><i class="fa-solid fa-paper-plane"></i></button>
              </form>`
            : `<div class="comment-guest"><span>Sign in to join the conversation.</span><button type="button" class="btn btn-primary btn-sm px-3" data-open="login">Sign in</button></div>`
        }
        ${post.comments.length ? `<ul class="comment-list">${post.comments.map(comment).join("")}</ul>` : emptyState("fa-comment", "No comments yet", "Start the conversation.")}
      </section>`;

    const form = $("#comment-form");
    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const body = form.elements.body.value.trim();
      if (!body) return;
      form.querySelector("button").disabled = true;
      try {
        await api.post(`/posts/${id}/comments`, { body });
        toast("Comment added");
        await load();
        $("#comment-form input")?.focus();
      } catch (err) {
        toast(errorMessage(err), "error");
        form.querySelector("button").disabled = false;
      }
    });
  } catch (err) {
    root.innerHTML = emptyState("fa-face-frown", "Post not found", err?.response?.status === 404 ? "It may have been deleted." : errorMessage(err));
  }
};

mount("post", { onChange: (deletedId) => (deletedId ? (location.href = "home.html") : load()) });
load();
