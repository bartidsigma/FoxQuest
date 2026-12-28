import {
  doc,
  runTransaction,
  serverTimestamp
} from "firebase/firestore";

/**
 * Applies one task mutation atomically with its idempotency marker.
 * The caller must persist the operation in a local outbox before calling this.
 * This prototype intentionally does not implement a production outbox or
 * automatic conflict resolution.
 */
export async function applyTaskOperation(db, {
  uid,
  taskId,
  operationId,
  baseRevision,
  patch
}) {
  if (!uid || !taskId || !operationId) {
    throw new TypeError("uid, taskId and operationId are required");
  }
  if (!Number.isInteger(baseRevision) || baseRevision < 0) {
    throw new TypeError("baseRevision must be a non-negative integer");
  }
  if (!patch || typeof patch.title !== "string" || !patch.title.trim()) {
    throw new TypeError("patch.title must be a non-empty string");
  }
  if (patch.title.length > 200) {
    throw new TypeError("patch.title must be at most 200 characters");
  }

  const taskRef = doc(db, "users", uid, "tasks", taskId);
  const operationRef = doc(db, "users", uid, "operations", operationId);

  return runTransaction(db, async (transaction) => {
    const operationSnapshot = await transaction.get(operationRef);
    if (operationSnapshot.exists()) {
      return {
        status: "duplicate",
        revision: operationSnapshot.data().resultingRevision
      };
    }

    const taskSnapshot = await transaction.get(taskRef);
    const current = taskSnapshot.exists() ? taskSnapshot.data() : null;
    const currentRevision = current?.revision ?? 0;

    if (currentRevision !== baseRevision) {
      const error = new Error(
        `SYNC_CONFLICT: expected revision ${baseRevision}, found ${currentRevision}`
      );
      error.code = "SYNC_CONFLICT";
      throw error;
    }

    const revision = currentRevision + 1;
    const task = {
      id: taskId,
      title: patch.title.trim(),
      completed: typeof patch.completed === "boolean"
        ? patch.completed
        : (current?.completed ?? false),
      revision,
      updatedAt: serverTimestamp(),
      deleted: false,
      lastOperationId: operationId
    };

    transaction.set(taskRef, task);
    transaction.set(operationRef, {
      taskId,
      appliedAt: serverTimestamp(),
      resultingRevision: revision
    });

    return { status: "applied", revision };
  });
}
