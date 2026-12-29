export class StateManager {
  constructor() {
    this.states = new Map();
    this.currentState = null;
    this.currentName = null;
  }

  register(name, stateInstance) {
    this.states.set(name, stateInstance);
  }

  change(name, payload = null) {
    const nextState = this.states.get(name);
    if (!nextState) {
      throw new Error(`State "${name}" is not registered.`);
    }

    if (this.currentState && typeof this.currentState.exit === 'function') {
      this.currentState.exit();
    }

    this.currentState = nextState;
    this.currentName = name;

    if (typeof this.currentState.enter === 'function') {
      this.currentState.enter(payload);
    }
  }

  update(dt) {
    if (this.currentState && typeof this.currentState.update === 'function') {
      this.currentState.update(dt);
    }
  }

  render(ctx) {
    if (this.currentState && typeof this.currentState.render === 'function') {
      this.currentState.render(ctx);
    }
  }
}
