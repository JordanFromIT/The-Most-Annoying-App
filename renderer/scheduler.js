export class Scheduler {
  constructor(annoyanceLayer) {
    this.annoyanceLayer = annoyanceLayer;
    this.modules = [];
    this.state = {
      active: new Map(),
      dismissed: new Set(),
      shown: new Set(),
      dismissCount: 0,
      startTime: Date.now(),
    };
    this.timers = [];
    this.listeners = [];
  }

  register(mod) {
    this.modules.push(mod);
  }

  registerAll(modules) {
    for (const mod of modules) {
      this.register(mod);
    }
  }

  start() {
    // Enable close prevention
    if (window.electronAPI && typeof window.electronAPI.preventClose === 'function') {
      window.electronAPI.preventClose(true);
    }

    // Time-wasted counter
    const timeWastedEl = document.getElementById('time-wasted');
    if (timeWastedEl) {
      const updateTimer = setInterval(() => {
        const elapsed = Math.floor((Date.now() - this.state.startTime) / 1000);
        if (elapsed < 60) {
          timeWastedEl.textContent = `${elapsed}s`;
        } else {
          const minutes = Math.floor(elapsed / 60);
          const seconds = elapsed % 60;
          timeWastedEl.textContent = `${minutes}m ${seconds}s`;
        }
      }, 1000);
      this.timers.push(updateTimer);
    }

    // Set up triggers for all registered modules
    for (const mod of this.modules) {
      this._setupTrigger(mod);
    }
  }

  _setupTrigger(mod) {
    const trigger = mod.triggerCondition;
    if (!trigger) return;

    switch (trigger.type) {
      case 'launch': {
        this._delayedRender(mod, trigger.delay);
        break;
      }

      case 'timer': {
        const timerId = setTimeout(() => {
          this._render(mod);
        }, trigger.delay ?? 0);
        this.timers.push(timerId);
        break;
      }

      case 'event': {
        const eventHandler = () => {
          if (this.state.shown.has(mod.id)) return;
          this._render(mod);
          if (trigger.once !== false) {
            document.removeEventListener(trigger.event, eventHandler);
          }
        };
        document.addEventListener(trigger.event, eventHandler);
        this.listeners.push({ event: trigger.event, handler: eventHandler });
        break;
      }

      case 'interval': {
        const initialDelay = trigger.delay ?? 0;
        const intervalDelay = trigger.interval ?? 5000;
        const initialTimer = setTimeout(() => {
          this._render(mod);
          const intervalId = setInterval(() => {
            this._render(mod);
          }, intervalDelay);
          this.timers.push(intervalId);
        }, initialDelay);
        this.timers.push(initialTimer);
        break;
      }

      case 'passive': {
        const passiveDelay = trigger.delay ?? 0;
        const passiveTimer = setTimeout(() => {
          try {
            mod.activate();
          } catch (err) {
            console.error(`[Scheduler] Error activating passive module ${mod.id}:`, err);
          }
        }, passiveDelay);
        this.timers.push(passiveTimer);
        break;
      }

      case 'random': {
        const randomHandler = () => {
          if (Math.random() < (trigger.chance ?? 0.2)) {
            this._render(mod);
          }
        };
        document.addEventListener(trigger.event, randomHandler);
        this.listeners.push({ event: trigger.event, handler: randomHandler });
        break;
      }

      case 'inputFocus': {
        const focusHandler = (e) => {
          if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
            this._render(mod);
          }
        };
        document.addEventListener('focusin', focusHandler);
        this.listeners.push({ event: 'focusin', handler: focusHandler });
        break;
      }

      case 'dismissCount': {
        // No setup here; checked in dismiss() method
        break;
      }

      case 'chain': {
        // No setup; triggered by another module's dismissal
        break;
      }

      default:
        console.warn(`[Scheduler] Unknown trigger type: ${trigger.type} for module ${mod.id}`);
    }
  }

  _delayedRender(mod, delay) {
    const actualDelay = delay !== undefined ? delay : Math.floor(Math.random() * 500) + 200;
    const timerId = setTimeout(() => {
      this._render(mod);
    }, actualDelay);
    this.timers.push(timerId);
  }

  _render(mod) {
    // Skip if already shown and not repeatable
    if (this.state.shown.has(mod.id) && !mod.repeatable) return;

    // Escalation logic
    const highPriorityActive = [...this.state.active.values()].filter(
      (m) => m.priority >= 2
    ).length;

    if (mod.priority >= 2) {
      const maxHighPriority = this.state.dismissCount >= 5 ? 3 : 1;
      if (highPriorityActive >= maxHighPriority) return;
    }

    try {
      mod.render(this.annoyanceLayer, this);
      this.state.active.set(mod.id, mod);
      this.state.shown.add(mod.id);
    } catch (err) {
      console.error(`[Scheduler] Error rendering module ${mod.id}:`, err);
    }
  }

  dismiss(modId) {
    const mod = this.state.active.get(modId);
    if (!mod) return;

    try {
      mod.dismiss();
    } catch (err) {
      console.error(`[Scheduler] Error dismissing module ${modId}:`, err);
    }

    this.state.active.delete(modId);
    this.state.dismissed.add(modId);
    this.state.dismissCount++;

    // Chaining: if mod.chain exists, find and render that module
    if (mod.chain) {
      const chainedMod = this.modules.find((m) => m.id === mod.chain);
      if (chainedMod) {
        this._delayedRender(chainedMod, 300);
      }
    }

    // Dismiss-count triggers: check all modules with dismissCount trigger type
    for (const m of this.modules) {
      if (
        m.triggerCondition &&
        m.triggerCondition.type === 'dismissCount' &&
        this.state.dismissCount >= m.triggerCondition.count &&
        !this.state.shown.has(m.id)
      ) {
        this._render(m);
      }
    }
  }
}
