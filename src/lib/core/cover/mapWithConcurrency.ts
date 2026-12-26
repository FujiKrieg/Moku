export class OperationAbortedError extends Error {
  constructor() {
    super("Operation aborted");
    this.name = "AbortError";
  }
}

/**
 * Maps items in stable input order while bounding active asynchronous work.
 * Aborting stops new work from being scheduled and rejects the batch.
 */
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  concurrency: number,
  mapper: (item: T, index: number, signal?: AbortSignal) => Promise<R>,
  signal?: AbortSignal,
): Promise<R[]> {
  if (signal?.aborted) throw new OperationAbortedError();
  if (items.length === 0) return [];

  const limit = Math.max(1, Math.min(items.length, Math.floor(concurrency) || 1));
  const results = new Array<R>(items.length);
  let nextIndex = 0;

  const worker = async (): Promise<void> => {
    while (true) {
      if (signal?.aborted) throw new OperationAbortedError();
      const index = nextIndex++;
      if (index >= items.length) return;
      results[index] = await mapper(items[index], index, signal);
    }
  };

  await Promise.all(Array.from({ length: limit }, () => worker()));
  if (signal?.aborted) throw new OperationAbortedError();
  return results;
}
