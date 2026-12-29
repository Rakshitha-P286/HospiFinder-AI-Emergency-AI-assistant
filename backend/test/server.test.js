const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const app = require("../server");

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("GET /health returns service status", async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    status: "ok",
    service: "HospiFinder guidance API",
  });
});

test("POST /analyze rejects an empty symptom list", async () => {
  const response = await fetch(`${baseUrl}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ symptoms: [] }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /at least one symptom/i);
});

test("POST /analyze rejects malformed symptom values", async () => {
  const response = await fetch(`${baseUrl}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ symptoms: ["   ", 42] }),
  });
  assert.equal(response.status, 400);
});

test("POST /analyze warns on a configured red-flag symptom", async () => {
  const response = await fetch(`${baseUrl}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ symptoms: [" Chest Pain "] }),
  });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.urgency, "emergency");
  assert.match(body.disclaimer, /not clinically validated/i);
});

test("POST /analyze does not claim to assess other symptoms", async () => {
  const response = await fetch(`${baseUrl}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ symptoms: ["mild headache"] }),
  });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.urgency, "not_assessed");
  assert.match(body.message, /cannot determine how serious/i);
});

test("POST /analyze rejects details that exceed the size limit", async () => {
  const response = await fetch(`${baseUrl}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ symptoms: ["headache"], details: "x".repeat(2001) }),
  });
  assert.equal(response.status, 400);
});

test("POST /analyze rejects malformed JSON", async () => {
  const response = await fetch(`${baseUrl}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{invalid json",
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /valid json/i);
});
