/* shared pieces for every page: api, session, rendering, nav and modals */

export const api = axios.create({ baseURL: "https://tarmeezacademy.com/api/v1", headers: { Accept: "application/json" } });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && getUser()) {
      clearSession();
      location.reload();
    }
    return Promise.reject(err);
  },
);

export const errorMessage = (err) => err?.response?.data?.message || "Something went wrong. Please try again.";

/* session */

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

const saveSession = ({ token, user }) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

/* helpers */

// everything from the api is user content, so it is always escaped
export const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const safeUrl = (url) => (typeof url === "string" && /^https?:\/\//.test(url) ? url : "");

export const avatarUrl = (user) => safeUrl(user?.profile_image) || "images/profile.jpg";

export const avatar = (user, size = 44) =>
  `<img src="${esc(avatarUrl(user))}" alt="" width="${size}" height="${size}" class="avatar" style="width:${size}px;height:${size}px" loading="lazy" onerror="this.onerror=null;this.src='images/profile.jpg'">`;

export const param = (name) => new URLSearchParams(location.search).get(name);

export const $ = (sel, root = document) => root.querySelector(sel);

/* toast */

export const toast = (message, tone = "default") => {
  const wrap = $("#toasts");
  const el = document.createElement("div");
  el.className = `toast-pill ${tone === "error" ? "is-error" : ""}`;
  el.setAttribute("role", "status");
  el.innerHTML = `<i class="fa-solid ${tone === "error" ? "fa-circle-exclamation" : "fa-circle-check"}"></i><span>${esc(message)}</span>`;
  wrap.append(el);
  requestAnimationFrame(() => el.classList.add("is-in"));
  setTimeout(() => {
    el.classList.remove("is-in");
    setTimeout(() => el.remove(), 250);
  }, 3200);
};

/* post card */

export const postCard = (post, { link = true } = {}) => {
  const me = getUser();
  const mine = me && post.author?.id === me.id;
  const image = safeUrl(post.image);
  const title = post.title ? `<h2 class="post-title">${esc(post.title)}</h2>` : "";
  const tags = (post.tags ?? []).map((t) => `<span class="tag">#${esc(t.name)}</span>`).join("");
  const data = esc(JSON.stringify({ id: post.id, title: post.title ?? "", body: post.body ?? "" }));
  const count = post.comments_count ?? 0;

  return `
  <article class="post ${link ? "is-link" : ""}" data-post="${post.id}">
    <header class="post-head">
      <a href="profile.html?userid=${post.author.id}" class="post-author">
        ${avatar(post.author)}
        <span class="min-w-0">
          <span class="author-name">${esc(post.author.name)}</span>
          <span class="author-meta">@${esc(post.author.username)} · ${esc(post.created_at)}</span>
        </span>
      </a>
      ${
        mine
          ? `<div class="dropdown">
              <button class="icon-btn" type="button" data-bs-toggle="dropdown" aria-label="Post options"><i class="fa-solid fa-ellipsis"></i></button>
              <ul class="dropdown-menu dropdown-menu-end">
                <li><button class="dropdown-item" data-edit='${data}'><i class="fa-regular fa-pen-to-square"></i>Edit post</button></li>
                <li><button class="dropdown-item text-danger" data-delete='${data}'><i class="fa-regular fa-trash-can"></i>Delete</button></li>
              </ul>
            </div>`
          : ""
      }
    </header>
    ${title}
    ${post.body ? `<p class="post-body">${esc(post.body)}</p>` : ""}
    ${image ? `<div class="post-media"><img src="${esc(image)}" alt="" loading="lazy" onerror="this.parentElement.remove()"></div>` : ""}
    ${tags ? `<div class="tags">${tags}</div>` : ""}
    <footer class="post-foot">
      <a href="post.html?postId=${post.id}" class="foot-btn"><i class="fa-regular fa-comment"></i>${count} ${count === 1 ? "comment" : "comments"}</a>
      <button type="button" class="foot-btn" data-share="${post.id}"><i class="fa-solid fa-arrow-up-from-bracket"></i>Share</button>
    </footer>
  </article>`;
};

export const postSkeleton = () => `
  <div class="post skeleton" aria-hidden="true">
    <div class="d-flex align-items-center gap-3"><span class="sk sk-circle"></span><span class="flex-grow-1"><span class="sk w-40"></span><span class="sk w-25 mt-2"></span></span></div>
    <span class="sk w-75 mt-4"></span><span class="sk w-100 mt-2"></span><span class="sk sk-media mt-3"></span>
  </div>`;

export const emptyState = (icon, title, text) => `
  <div class="empty">
    <span class="empty-icon"><i class="fa-regular ${icon}"></i></span>
    <p class="empty-title">${esc(title)}</p>
    <p class="empty-text">${esc(text)}</p>
  </div>`;

/* theme */

const applyTheme = (t) => document.documentElement.setAttribute("data-bs-theme", t);
const toggleTheme = () => {
  const next = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
  localStorage.setItem("theme", next);
  applyTheme(next);
};

/* shell: nav rail, mobile bars, side panel and modals */

const navItems = (active, me) => `
  <a href="home.html" class="rail-link ${active === "home" ? "is-active" : ""}" title="Home"><i class="fa-solid fa-house"></i><span>Home</span></a>
  <a href="${me ? `profile.html?userid=${me.id}` : "#"}" class="rail-link ${active === "profile" ? "is-active" : ""}" ${me ? "" : 'data-open="login"'} title="Profile"><i class="fa-regular fa-user"></i><span>Profile</span></a>`;

const shell = (active) => {
  const me = getUser();
  return `
  <nav class="rail" aria-label="Main">
    <a href="home.html" class="brand" aria-label="Murmur home"><span class="brand-mark">m</span></a>
    <div class="rail-links">${navItems(active, me)}</div>
    <button type="button" class="rail-new" ${me ? 'data-open="post"' : 'data-open="login"'} title="New post" aria-label="New post"><i class="fa-solid fa-plus"></i></button>
    <div class="rail-bottom">
      <button type="button" class="rail-link" data-theme-toggle title="Theme" aria-label="Switch theme"><i class="fa-regular fa-moon theme-dark-hide"></i><i class="fa-regular fa-sun theme-light-hide"></i></button>
      ${me ? `<div class="dropup">
        <button type="button" class="rail-avatar" data-bs-toggle="dropdown" aria-label="Account">${avatar(me, 40)}</button>
        <ul class="dropdown-menu">
          <li class="px-3 py-2"><strong class="d-block text-truncate">${esc(me.name)}</strong><small class="text-body-secondary">@${esc(me.username)}</small></li>
          <li><hr class="dropdown-divider"></li>
          <li><a class="dropdown-item" href="profile.html?userid=${me.id}"><i class="fa-regular fa-user"></i>Your profile</a></li>
          <li><button class="dropdown-item" data-logout><i class="fa-solid fa-arrow-right-from-bracket"></i>Sign out</button></li>
        </ul>
      </div>` : ""}
    </div>
  </nav>

  <header class="topbar">
    <a href="home.html" class="brand"><span class="brand-mark">m</span><span class="brand-word">murmur</span></a>
    <div class="d-flex align-items-center gap-1">
      <button type="button" class="icon-btn" data-theme-toggle aria-label="Switch theme"><i class="fa-regular fa-moon theme-dark-hide"></i><i class="fa-regular fa-sun theme-light-hide"></i></button>
      ${me ? `<button type="button" class="icon-btn" data-logout aria-label="Sign out"><i class="fa-solid fa-arrow-right-from-bracket"></i></button>` : `<button type="button" class="btn btn-primary btn-sm px-3" data-open="login">Sign in</button>`}
    </div>
  </header>

  <nav class="tabbar" aria-label="Main">
    <a href="home.html" class="tab ${active === "home" ? "is-active" : ""}"><i class="fa-solid fa-house"></i><span>Home</span></a>
    <button type="button" class="tab-new" ${me ? 'data-open="post"' : 'data-open="login"'} aria-label="New post"><i class="fa-solid fa-plus"></i></button>
    <a href="${me ? `profile.html?userid=${me.id}` : "#"}" class="tab ${active === "profile" ? "is-active" : ""}" ${me ? "" : 'data-open="login"'}><i class="fa-regular fa-user"></i><span>Profile</span></a>
  </nav>`;
};

const aside = () => {
  const me = getUser();
  return `
  <aside class="side">
    ${
      me
        ? `<section class="panel">
            <a href="profile.html?userid=${me.id}" class="d-flex align-items-center gap-3 text-reset text-decoration-none">
              ${avatar(me, 52)}
              <span class="min-w-0"><strong class="d-block text-truncate">${esc(me.name)}</strong><span class="text-body-secondary small">@${esc(me.username)}</span></span>
            </a>
            <button type="button" class="btn btn-primary w-100 mt-3" data-open="post"><i class="fa-solid fa-feather me-2"></i>Write a post</button>
          </section>`
        : `<section class="panel">
            <h2 class="panel-title">New to Murmur?</h2>
            <p class="text-body-secondary small mb-3">Sign up to post, comment and keep a profile of your own.</p>
            <button type="button" class="btn btn-primary w-100" data-open="register">Create an account</button>
            <button type="button" class="btn btn-ghost w-100 mt-2" data-open="login">Sign in</button>
          </section>`
    }
    <section class="panel">
      <h2 class="panel-title">About</h2>
      <p class="text-body-secondary small mb-0">A small social feed built with HTML, Bootstrap and plain JavaScript on top of the public Tarmeez Academy API. Posts are written by people learning web development.</p>
    </section>
    <p class="side-foot">Murmur · ${new Date().getFullYear()}</p>
  </aside>`;
};

const modals = () => `
  <div class="modal fade" id="login-modal" tabindex="-1" aria-labelledby="login-title" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered"><form class="modal-content" id="login-form" novalidate>
      <div class="modal-header"><h2 class="modal-title" id="login-title">Welcome back</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
      <div class="modal-body">
        <p class="text-body-secondary mb-4">Sign in to post and join the conversation.</p>
        <label class="form-label" for="login-username">Username</label>
        <input class="form-control mb-3" id="login-username" name="username" autocomplete="username" required>
        <label class="form-label" for="login-password">Password</label>
        <input class="form-control" id="login-password" name="password" type="password" autocomplete="current-password" required>
        <p class="form-error" hidden></p>
      </div>
      <div class="modal-footer">
        <button type="submit" class="btn btn-primary w-100">Sign in</button>
        <p class="switch">New here? <button type="button" class="link-btn" data-open="register">Create an account</button></p>
      </div>
    </form></div>
  </div>

  <div class="modal fade" id="register-modal" tabindex="-1" aria-labelledby="register-title" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered"><form class="modal-content" id="register-form" novalidate>
      <div class="modal-header"><h2 class="modal-title" id="register-title">Create your account</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
      <div class="modal-body">
        <label class="avatar-pick">
          <input type="file" accept="image/*" name="image" class="visually-hidden">
          <img src="images/profile.jpg" alt="" class="avatar" width="72" height="72">
          <span><strong>Profile photo</strong><small>Optional, click to choose</small></span>
        </label>
        <label class="form-label" for="reg-name">Name</label>
        <input class="form-control mb-3" id="reg-name" name="name" autocomplete="name" required>
        <label class="form-label" for="reg-username">Username</label>
        <input class="form-control mb-3" id="reg-username" name="username" autocomplete="username" required>
        <label class="form-label" for="reg-password">Password</label>
        <input class="form-control" id="reg-password" name="password" type="password" autocomplete="new-password" required>
        <p class="form-error" hidden></p>
      </div>
      <div class="modal-footer">
        <button type="submit" class="btn btn-primary w-100">Create account</button>
        <p class="switch">Already have an account? <button type="button" class="link-btn" data-open="login">Sign in</button></p>
      </div>
    </form></div>
  </div>

  <div class="modal fade" id="post-modal" tabindex="-1" aria-labelledby="post-title-h" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-lg-narrow"><form class="modal-content" id="post-form" novalidate>
      <div class="modal-header"><h2 class="modal-title" id="post-title-h">New post</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
      <div class="modal-body">
        <input type="hidden" name="id">
        <input class="form-control form-control-lg mb-3" name="title" placeholder="Title (optional)" aria-label="Title" maxlength="120">
        <textarea class="form-control" name="body" rows="5" placeholder="What's on your mind?" aria-label="Post" required></textarea>
        <label class="drop">
          <input type="file" accept="image/*" name="image" class="visually-hidden">
          <span class="drop-empty"><i class="fa-regular fa-image"></i>Add a photo</span>
          <img class="drop-preview" alt="" hidden>
        </label>
        <p class="form-error" hidden></p>
      </div>
      <div class="modal-footer"><button type="button" class="btn btn-ghost" data-bs-dismiss="modal">Cancel</button><button type="submit" class="btn btn-primary px-4">Publish</button></div>
    </form></div>
  </div>

  <div class="modal fade" id="delete-modal" tabindex="-1" aria-labelledby="delete-title" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered modal-sm"><div class="modal-content text-center">
      <div class="modal-body pt-4">
        <span class="danger-icon"><i class="fa-regular fa-trash-can"></i></span>
        <h2 class="modal-title mt-3" id="delete-title">Delete this post?</h2>
        <p class="text-body-secondary small mt-2 mb-0 delete-preview"></p>
      </div>
      <div class="modal-footer flex-nowrap"><button type="button" class="btn btn-ghost w-50" data-bs-dismiss="modal">Cancel</button><button type="button" class="btn btn-danger w-50" id="confirm-delete">Delete</button></div>
    </div></div>
  </div>

  <div id="toasts" class="toasts" aria-live="polite"></div>
  <button type="button" class="to-top" aria-label="Back to top" hidden><i class="fa-solid fa-arrow-up"></i></button>`;

/* modal behaviour */

const modal = (id) => bootstrap.Modal.getOrCreateInstance(document.getElementById(`${id}-modal`));

const openModal = (id) => {
  document.querySelectorAll(".modal.show").forEach((m) => bootstrap.Modal.getInstance(m)?.hide());
  modal(id).show();
};

const busy = (form, on) => {
  const btn = form.querySelector("[type=submit]");
  btn.disabled = on;
  btn.classList.toggle("is-loading", on);
};

const showError = (form, msg) => {
  const p = form.querySelector(".form-error");
  p.textContent = msg || "";
  p.hidden = !msg;
};

const previewFile = (input, img, onShow) =>
  input.addEventListener("change", () => {
    const file = input.files[0];
    if (!file) return;
    img.src = URL.createObjectURL(file);
    onShow?.();
  });

let onPostsChanged = () => location.reload();

export const openPostEditor = (post) => {
  const form = $("#post-form");
  form.reset();
  showError(form, "");
  form.elements.id.value = post?.id ?? "";
  form.elements.title.value = post?.title ?? "";
  form.elements.body.value = post?.body ?? "";
  $(".drop-preview", form).hidden = true;
  $(".drop-empty", form).hidden = false;
  $("#post-title-h").textContent = post ? "Edit post" : "New post";
  form.querySelector("[type=submit]").textContent = post ? "Save changes" : "Publish";
  openModal("post");
};

const wireModals = () => {
  const login = $("#login-form");
  login.addEventListener("submit", async (e) => {
    e.preventDefault();
    showError(login, "");
    if (!login.elements.username.value.trim() || !login.elements.password.value) return showError(login, "Enter your username and password.");
    busy(login, true);
    try {
      const { data } = await api.post("/login", { username: login.elements.username.value.trim(), password: login.elements.password.value });
      saveSession(data);
      location.reload();
    } catch (err) {
      showError(login, errorMessage(err));
      busy(login, false);
    }
  });

  const reg = $("#register-form");
  previewFile(reg.elements.image, $(".avatar-pick img", reg));
  reg.addEventListener("submit", async (e) => {
    e.preventDefault();
    showError(reg, "");
    const body = new FormData();
    body.append("name", reg.elements.name.value.trim());
    body.append("username", reg.elements.username.value.trim());
    body.append("password", reg.elements.password.value);
    if (reg.elements.image.files[0]) body.append("image", reg.elements.image.files[0]);
    busy(reg, true);
    try {
      const { data } = await api.post("/register", body);
      saveSession(data);
      location.reload();
    } catch (err) {
      showError(reg, errorMessage(err));
      busy(reg, false);
    }
  });

  const post = $("#post-form");
  previewFile(post.elements.image, $(".drop-preview", post), () => {
    $(".drop-preview", post).hidden = false;
    $(".drop-empty", post).hidden = true;
  });
  post.addEventListener("submit", async (e) => {
    e.preventDefault();
    showError(post, "");
    if (!post.elements.body.value.trim()) return showError(post, "Write something first.");
    const id = post.elements.id.value;
    const body = new FormData();
    body.append("title", post.elements.title.value.trim());
    body.append("body", post.elements.body.value.trim());
    if (post.elements.image.files[0]) body.append("image", post.elements.image.files[0]);
    if (id) body.append("_method", "put");
    busy(post, true);
    try {
      await api.post(id ? `/posts/${id}` : "/posts", body);
      modal("post").hide();
      toast(id ? "Post updated" : "Post published");
      onPostsChanged();
    } catch (err) {
      showError(post, errorMessage(err));
    } finally {
      busy(post, false);
    }
  });

  let deleting = null;
  $("#confirm-delete").addEventListener("click", async (e) => {
    if (!deleting) return;
    e.currentTarget.disabled = true;
    try {
      const body = new FormData();
      body.append("_method", "delete");
      await api.post(`/posts/${deleting.id}`, body);
      modal("delete").hide();
      toast("Post deleted");
      onPostsChanged(deleting.id);
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      e.currentTarget.disabled = false;
    }
  });

  // one delegated listener for every shared action
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open],[data-edit],[data-delete],[data-share],[data-logout],[data-theme-toggle],.post.is-link");
    if (!t) return;
    if (t.matches("[data-open]")) {
      e.preventDefault();
      if (t.dataset.open === "post") openPostEditor();
      else openModal(t.dataset.open);
    } else if (t.matches("[data-edit]")) {
      openPostEditor(JSON.parse(t.dataset.edit));
    } else if (t.matches("[data-delete]")) {
      deleting = JSON.parse(t.dataset.delete);
      $(".delete-preview").textContent = deleting.title || deleting.body.slice(0, 90);
      openModal("delete");
    } else if (t.matches("[data-share]")) {
      const url = new URL(`post.html?postId=${t.dataset.share}`, location.href).href;
      navigator.clipboard?.writeText(url).then(() => toast("Link copied"), () => toast(url));
    } else if (t.matches("[data-logout]")) {
      clearSession();
      location.href = "home.html";
    } else if (t.matches("[data-theme-toggle]")) {
      toggleTheme();
    } else if (!e.target.closest("a, button, .dropdown-menu")) {
      location.href = `post.html?postId=${t.dataset.post}`;
    }
  });

  const up = $(".to-top");
  window.addEventListener("scroll", () => (up.hidden = scrollY < 900), { passive: true });
  up.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
};

export const mount = (active, { onChange } = {}) => {
  if (onChange) onPostsChanged = onChange;
  const app = $(".app");
  app.insertAdjacentHTML("afterbegin", shell(active));
  app.insertAdjacentHTML("beforeend", aside());
  document.body.insertAdjacentHTML("beforeend", modals());
  wireModals();
};
