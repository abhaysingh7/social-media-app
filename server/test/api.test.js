import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import mongoose from "mongoose";
import { createApp } from "../app.js";
import User from "../models/User.js";

const mongoUrl = process.env.TEST_MONGO_URL || "mongodb://127.0.0.1:27017";
const password = "local-test-password";
const accounts = {};
let appServer;
let assetDirectory;
let baseUrl;

async function api(route, { method = "GET", token, json, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  }
  const response = await fetch(`${baseUrl}${route}`, { method, headers, body });
  return { status: response.status, data: await response.json() };
}

test("Sociopedia API", async (t) => {
  t.after(async () => {
    if (appServer) await new Promise((resolve) => appServer.close(resolve));
    try {
      if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
    } finally {
      await mongoose.disconnect();
      if (assetDirectory) await rm(assetDirectory, { recursive: true, force: true });
    }
  });

  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = randomUUID();
  mongoose.set("strictQuery", false);
  const dbName = `sociopedia_test_${randomUUID().replaceAll("-", "")}`;
  try {
    await mongoose.connect(mongoUrl, { dbName, serverSelectionTimeoutMS: 4000 });
  } catch (error) {
    throw new Error("Start local MongoDB or set TEST_MONGO_URL before running these tests.", { cause: error });
  }
  await User.init();
  assetDirectory = await mkdtemp(path.join(os.tmpdir(), "sociopedia-test-"));
  appServer = createApp({ assetDirectory }).listen(0, "127.0.0.1");
  await once(appServer, "listening");
  baseUrl = `http://127.0.0.1:${appServer.address().port}`;

  for (const name of ["Avery", "Blair", "Casey"]) {
    const email = `${name.toLowerCase()}@example.test`;
    const created = await api("/auth/register", {
      method: "POST",
      json: { firstName: name, lastName: "Demo", email, password },
    });
    assert.equal(created.status, 201);
    assert.equal(Object.hasOwn(created.data, "password"), false);

    const login = await api("/auth/login", { method: "POST", json: { email, password } });
    assert.equal(login.status, 200);
    assert.equal(Object.hasOwn(login.data.user, "password"), false);
    accounts[name] = { email, token: login.data.token, id: login.data.user._id };
  }

  await t.test("accounts return safe profiles and clear errors for ordinary auth failures", async () => {
    const avery = accounts.Avery;
    const { status, data } = await api(`/users/${avery.id}`, { token: avery.token });
    assert.equal(status, 200);
    assert.equal(data.firstName, "Avery");
    assert.equal(Object.hasOwn(data, "password"), false);
    assert.equal(Object.hasOwn(data, "email"), false);
    assert.equal((await api("/posts")).status, 401);
    assert.equal((await api("/auth/login", {
      method: "POST",
      json: { email: avery.email, password: "incorrect" },
    })).status, 401);
    assert.equal((await api("/auth/register", {
      method: "POST",
      json: { firstName: "Avery", lastName: "Demo", email: avery.email, password },
    })).status, 409);
  });

  await t.test("removing a friendship preserves other links and can be retried", async () => {
    const { Avery: a, Blair: b, Casey: c } = accounts;

    const connect = (actor, other, connected) => api(`/users/${actor.id}/${other.id}`, {
      method: "PATCH", token: actor.token, json: { connected },
    });
    const friends = async (actor) => {
      const { status, data } = await api(`/users/${actor.id}/friends`, { token: actor.token });
      assert.equal(status, 200);
      return data.map(({ _id }) => _id);
    };

    const connected = await Promise.all([connect(a, b, true), connect(b, c, true)]);
    assert.ok(connected.every(({ status }) => status === 200));
    assert.deepEqual(await friends(b), [a.id, c.id]);
    assert.equal((await connect(a, b, false)).status, 200);
    assert.equal((await connect(a, b, false)).status, 200);
    assert.deepEqual(await friends(a), []);
    assert.deepEqual(await friends(b), [c.id]);
    assert.deepEqual(await friends(c), [b.id]);
    assert.equal((await api(`/users/${b.id}/${a.id}`, {
      method: "PATCH", token: a.token, json: { connected: true },
    })).status, 403);
  });

  await t.test("older friend arrays still load and a saved removal takes precedence", async () => {
    const { Avery: a, Casey: c } = accounts;
    await User.updateOne({ _id: a.id }, { $set: { friends: [c.id] } });

    const legacy = await api(`/users/${a.id}/friends`, { token: a.token });
    assert.deepEqual(legacy.data.map(({ _id }) => _id), [c.id]);
    const removed = await api(`/users/${a.id}/${c.id}`, {
      method: "PATCH", token: a.token, json: { connected: false },
    });
    assert.equal(removed.status, 200);
    assert.deepEqual((await api(`/users/${a.id}/friends`, { token: a.token })).data, []);
  });

  await t.test("publishes a photo, returns scoped feeds, and preserves independent likes", async () => {
    const { Avery: a, Blair: b, Casey: c } = accounts;
    const bytes = await readFile(new URL("../public/assets/post1.jpeg", import.meta.url));
    const body = new FormData();
    body.append("picture", new Blob([bytes], { type: "image/jpeg" }), "sample.jpeg");
    body.append("description", "A photo from the project demo.");

    const created = await api("/posts?response=post", { method: "POST", token: a.token, body });
    assert.equal(created.status, 201);
    assert.equal(created.data.userId, a.id);
    assert.match(created.data.picturePath, /^uploads\/[\da-f-]+\.jpeg$/);
    const asset = await fetch(`${baseUrl}/assets/${created.data.picturePath}`);
    assert.equal(asset.status, 200);
    assert.equal(asset.headers.get("content-type"), "image/jpeg");
    assert.deepEqual(Buffer.from(await asset.arrayBuffer()), bytes);

    const updateLike = (actor, liked) => api(`/posts/${created.data._id}/like`, {
      method: "PATCH", token: actor.token, json: { liked },
    });
    const likes = await Promise.all([updateLike(b, true), updateLike(c, true)]);
    assert.ok(likes.every(({ status }) => status === 200));
    const removed = await updateLike(b, false);
    assert.deepEqual(removed.data.likes, { [c.id]: true });
    assert.deepEqual((await api(`/posts/${b.id}/posts`, { token: b.token })).data, []);
    const feed = await api(`/posts/${a.id}/posts`, { token: b.token });
    assert.equal(feed.data[0]._id, created.data._id);
  });
});
