type Listener<T> = (data: T) => void;

class Emitter<E extends string, D extends Record<E, any>> {
  private listeners: { [key in E]?: Listener<D[key]>[] } = {};

  on<T extends E>(event: T, listener: Listener<D[T]>) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event]!.push(listener);
  }

  emit<T extends E>(event: T, data: D[T]) {
    if (this.listeners[event]) {
      this.listeners[event]!.forEach((listener) => listener(data));
    }
  }
}

export const errorEmitter = new Emitter<'permission-error', { 'permission-error': any }>();
