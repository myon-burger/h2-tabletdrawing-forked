class WarningManager {
  constructor() {
    this.listeners = new Set();
  }

  show(message) {
    this.listeners.forEach((listener) => listener(message));
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

export const warningManager = new WarningManager();
