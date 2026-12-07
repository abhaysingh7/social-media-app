# Sociopedia

A MERN learning project with account registration, a social feed, photo posts, likes, and two-way friendships. The React client uses Material UI and Redux Toolkit. Express and MongoDB handle accounts and feed data.

![Sociopedia showing a profile, a photo post, and the signed-in account's friends](docs/feed.png)

*The screenshot uses sample accounts and a local MongoDB database.*

## Run locally

Use Node.js 22 and npm. Start a local [MongoDB Community server](https://www.mongodb.com/docs/manual/administration/install-community/) on port 27017, or set a MongoDB connection URL in the API environment file.

Start the API in one terminal.

```sh
cd server
npm ci
cp .env.example .env
```

Set `JWT_SECRET` in `server/.env` to a random value. For example, generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Then run `npm start` from `server/`. The API uses port 6001 by default.

Start the client in a second terminal.

```sh
cd client
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000). Create an account, sign in, and publish a text or photo post. To try likes and friendships between accounts, sign in as a second user and use the controls on a post.

The client defaults to `http://localhost:6001`. To change that URL, copy `client/.env.example` to `client/.env.local` and edit `REACT_APP_API_URL`. If you change the frontend URL, set `CLIENT_ORIGIN` in the API environment to match it.

## How it works

- `client/src/scenes` holds the login, feed, and profile screens. `client/src/api.js` handles requests and shows server errors through the calling screens.
- `server/app.js` wires up the API. The server uses the signed-in account for post, like, and friendship changes. Password hashes are omitted from API responses.
- Each friendship is stored once for both accounts. Existing friend lists still load. JPEG and PNG uploads are limited to 5 MiB and are stored on the API server under `server/public/assets/uploads/`.

## Checks

Run `npm test` from `server/` with MongoDB running. The tests use a temporary MongoDB database and cover authentication, independent likes, profile feeds, photo uploads, and removal of a friendship while preserving other links. Set `TEST_MONGO_URL` if your test MongoDB instance uses a different connection URL.

Run `npm run build` from `client/` to check the frontend production build.

## Attribution

Sociopedia started from Ed Roh's MERN social media tutorial. This version fixes local setup, scopes changes to the signed-in account, adds a MongoDB-backed test suite, and removes unfinished controls from the interface. [Original project and tutorial](https://github.com/ed-roh/mern-social-media)
