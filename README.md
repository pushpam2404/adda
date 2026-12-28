# Adda

A small public feed: sign up, post some text or a photo, and like or comment on what other people share. "Adda" is the Hindi word for the spot where friends hang out. I built it for the 3W full stack internship task.

**Live:** https://adda-3w.vercel.app (the API sleeps when nobody is using it, so the first load can take a minute)

**Stack:** React and Material UI, Node with Express, MongoDB.

## What it does

- Sign up and log in with email and password. Anyone can read the feed; posting, liking and commenting need an account.
- A post can be text, a photo, or both.
- Likes and comments show up the moment you tap. If the request fails, the change is undone and you get a message.
- Each post shows who liked it, how many likes and comments it has, and the comments when you open them.
- The feed loads 10 posts at a time as you scroll.

## Run it locally

You need Node 22.18+ and a MongoDB you can connect to.

```sh
cd backend
cp .env.example .env    # then set MONGODB_URI and JWT_SECRET
npm install
npm run dev             # http://localhost:4000
```

```sh
cd frontend
npm install
npm run dev             # http://localhost:5173
```

`npm test` in `backend` checks the API against a temporary in-memory MongoDB. `npm run lint` works in both folders.

## API

| Method | Path | Needs login | |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | no | username, email, password |
| POST | `/api/auth/login` | no | email, password |
| GET | `/api/posts?before=<post id>` | no | one page of the feed |
| POST | `/api/posts` | yes | form data: `text`, `image` |
| GET | `/api/posts/:id/image` | no | the photo |
| PUT / DELETE | `/api/posts/:id/like` | yes | like or unlike |
| GET | `/api/posts/:id/comments` | no | all comments |
| POST | `/api/posts/:id/comments` | yes | text |

## Choices worth knowing about

- **A colour for every person.** An adda is about who's there, so your posts and comments fill the screen in your colour. It's worked out from the username, so nothing extra is stored. The brief points to TaskPlanet's Social page; I kept the shape of a social feed (post box on top, likes and comments under each post, a bottom bar on phones) and gave it a look of its own.
- **Two collections.** The task allows only `users` and `posts`, so likes (usernames) and comments sit inside each post.
- **Photos live in MongoDB.** Render's free disk is wiped on restart. The browser shrinks photos to 1280px first, and the feed query leaves the image bytes out.
- **Paging by post id.** Asking for posts older than the last one seen stays fast on deep pages, and nothing repeats when someone posts while you scroll.

## Deploying

| | Host | Folder | Settings |
| --- | --- | --- | --- |
| API | Render | `backend` | build `npm ci --omit=dev`, start `npm start`, env `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN` (the Vercel URL, no trailing slash) |
| Web | Vercel | `frontend` | env `VITE_API_URL` (the Render URL, no trailing slash) |
