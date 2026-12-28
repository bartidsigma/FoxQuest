import test, { before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { initializeTestEnvironment, assertFails } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { applyTaskOperation } from "./task-sync.mjs";

let testEnv;

before(async () => {
  const rules = await readFile(new URL("./firestore.rules", import.meta.url), "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: "demo-foxquest-sync",
    firestore: { rules }
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

after(async () => {
  await testEnv.cleanup();
});

test("applies a task mutation and treats a repeated operation as a no-op", async () => {
  const db = testEnv.authenticatedContext("alice").firestore();
  const input = {
    uid: "alice",
    taskId: "task-1",
    operationId: "op-1",
    baseRevision: 0,
    patch: { title: "Prepare project brief" }
  };

  const first = await applyTaskOperation(db, input);
  const retry = await applyTaskOperation(db, input);
  const saved = await getDoc(doc(db, "users", "alice", "tasks", "task-1"));

  assert.deepEqual(first, { status: "applied", revision: 1 });
  assert.deepEqual(retry, { status: "duplicate", revision: 1 });
  assert.equal(saved.data().revision, 1);
  assert.equal(saved.data().title, "Prepare project brief");
});

test("preserves independent tasks written by separate operations", async () => {
  const db = testEnv.authenticatedContext("alice").firestore();

  await Promise.all([
    applyTaskOperation(db, {
      uid: "alice", taskId: "task-a", operationId: "op-a",
      baseRevision: 0, patch: { title: "Task A" }
    }),
    applyTaskOperation(db, {
      uid: "alice", taskId: "task-b", operationId: "op-b",
      baseRevision: 0, patch: { title: "Task B" }
    })
  ]);

  const [a, b] = await Promise.all([
    getDoc(doc(db, "users", "alice", "tasks", "task-a")),
    getDoc(doc(db, "users", "alice", "tasks", "task-b"))
  ]);

  assert.equal(a.data().title, "Task A");
  assert.equal(b.data().title, "Task B");
});

test("rejects a stale base revision instead of silently overwriting", async () => {
  const db = testEnv.authenticatedContext("alice").firestore();

  await applyTaskOperation(db, {
    uid: "alice", taskId: "task-1", operationId: "op-1",
    baseRevision: 0, patch: { title: "First version" }
  });

  await assert.rejects(
    applyTaskOperation(db, {
      uid: "alice", taskId: "task-1", operationId: "op-2",
      baseRevision: 0, patch: { title: "Stale edit" }
    }),
    (error) => error.code === "SYNC_CONFLICT"
  );

  const saved = await getDoc(doc(db, "users", "alice", "tasks", "task-1"));
  assert.equal(saved.data().title, "First version");
  assert.equal(saved.data().revision, 1);
});

test("denies reads and writes across user boundaries", async () => {
  const aliceDb = testEnv.authenticatedContext("alice").firestore();
  const bobDb = testEnv.authenticatedContext("bob").firestore();

  await setDoc(doc(aliceDb, "users", "alice", "tasks", "private-task"), {
    id: "private-task",
    title: "Alice task",
    completed: false,
    revision: 1,
    updatedAt: new Date(),
    deleted: false,
    lastOperationId: "seed-op"
  });

  await assertFails(getDoc(doc(bobDb, "users", "alice", "tasks", "private-task")));
  await assertFails(setDoc(
    doc(bobDb, "users", "alice", "tasks", "intrusion"),
    {
      id: "intrusion",
      title: "Unauthorized",
      completed: false,
      revision: 1,
      updatedAt: new Date(),
      deleted: false,
      lastOperationId: "bad-op"
    }
  ));
});
