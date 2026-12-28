# FoxQuest task sync prototype

This folder is an isolated experiment. It is not imported by the application and
must not be treated as a production synchronization implementation.

## Safety boundary

- Uses the Firebase Local Emulator Suite only.
- Uses the reserved `demo-foxquest-sync` project ID.
- Contains its own Firestore rules; it does not replace the root
  `firestore.rules`.
- Does not connect to Firebase Authentication, Firestore production, or any
  user account.
- Does not migrate, read, or modify existing FoxQuest data.
- Does not implement the durable local outbox, offline persistence, tombstones,
  device identity, or schema migration yet.

Do not run a deploy command from this directory. Do not add production project
credentials or secrets here.

## What is being tested

The prototype stores tasks as individual documents under
`users/{uid}/tasks/{taskId}`, and operation markers under
`users/{uid}/operations/{operationId}`.

Each task mutation carries a `baseRevision`. A Firestore transaction checks
that revision and writes the new task plus its operation marker atomically.
Replaying the same operation ID is a no-op. A stale revision returns an
explicit `SYNC_CONFLICT` instead of overwriting newer data.

The emulator rules enforce owner-only access and a narrow task/operation schema.

## Run locally

Requires Node.js 20 or newer.

From this directory:

```sh
npm install
npm test
```

The test script starts the Firestore emulator, runs Node's built-in test runner,
and stops the emulator afterward. The first run may download the emulator
runtime. No production Firebase project is needed.

## Current acceptance tests

1. First task mutation is applied; replaying its operation ID does not increment
   the revision or duplicate the mutation.
2. Two independent tasks can be written without replacing one another.
3. A stale base revision is rejected and leaves the newer task unchanged.
4. One user cannot read or write another user's task.

## Deliberate next steps

After this emulator prototype passes, add a durable local outbox and test restart
recovery before attempting offline-first integration. Then test two independent
clients against the emulator. Only after a separate review should the pattern be
considered for integration into FoxQuest.

The current local outbox and storage engine are intentionally not selected here.
