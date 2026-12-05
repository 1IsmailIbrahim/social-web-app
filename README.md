# Murmur

A small social feed built with HTML, Bootstrap 5 and plain JavaScript, on top of the public [Tarmeez Academy API](https://tarmeezacademy.com).

**Live:** [1ismailibrahim.github.io/social-web-app](https://1ismailibrahim.github.io/social-web-app/) (also on [Netlify](https://elimr-social-app.netlify.app))

![Feed](docs/feed.webp)

## Features

- Feed with infinite scroll, loading placeholders and an end-of-feed state
- Sign up with a profile photo, sign in and sign out
- Write, edit and delete your own posts, with an optional photo
- Post page with comments, and a comment box for signed-in users
- Profiles with post and comment counts
- Copy a link to any post, back-to-top button, toasts for every action
- Light and dark themes using Bootstrap's color modes
- Responsive layout: an icon rail and side panel on desktop, a top bar and bottom tab bar on phones

![Post with comments](docs/post.webp)

![Dark theme](docs/dark.webp)

## How it's built

No framework and no build step. Each page (`home.html`, `post.html`, `profile.html`) loads Bootstrap's bundle, axios and one ES module. Shared code lives in `js/core.js`:

- an axios instance that adds the auth token and signs you out on a `401`
- rendering helpers that escape every piece of user content before it reaches the page
- the navigation, side panel and modals shared by all pages, with one delegated click handler

Posts on the live site are written by people using the same public API, so the feed shows whatever they post.

## Running locally

Serve the folder with any static server, for example:

```bash
npx serve .
```

Then open `home.html`.
