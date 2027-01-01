import type { ClassifyResponse, ModelKind, Pixels, WorkerMessage, WorkerRequest } from './types';

type Listener = (event: Event) => void;

/** The parts of a Worker (or MessagePort) the client needs. */
export interface MessageTarget {
  postMessage(message: WorkerRequest): void;
  addEventListener(type: 'message' | 'error' | 'messageerror', listener: Listener): void;
  removeEventListener(type: 'message' | 'error' | 'messageerror', listener: Listener): void;
}

export const WORKER_FAILED_MESSAGE = 'The plant identifier stopped working. Please try again.';

/**
 * Main-thread side of the classifier. Each call gets its own id, so answers
 * can't be mixed up if a person scans again before the first scan finishes.
 * If the worker crashes or a message can't be read, the scan ends with an
 * error instead of waiting forever.
 */
export function createClassifierClient(target: MessageTarget) {
  let nextId = 1;

  return function classify(
    model: ModelKind,
    photos: readonly Pixels[],
    topK?: number,
  ): Promise<ClassifyResponse> {
    const id = nextId++;
    return new Promise((resolve) => {
      const finish = (response: ClassifyResponse) => {
        target.removeEventListener('message', onMessage);
        target.removeEventListener('error', onFailure);
        target.removeEventListener('messageerror', onFailure);
        resolve(response);
      };
      const onMessage = (event: Event) => {
        const data = (event as MessageEvent<WorkerMessage>).data;
        if (data.type !== 'status' && data.id === id) finish(data);
      };
      const onFailure = () => finish({ type: 'error', id, message: WORKER_FAILED_MESSAGE });

      target.addEventListener('message', onMessage);
      target.addEventListener('error', onFailure);
      target.addEventListener('messageerror', onFailure);
      target.postMessage(
        topK === undefined
          ? { type: 'classify', id, model, photos }
          : { type: 'classify', id, model, photos, topK },
      );
    });
  };
}
