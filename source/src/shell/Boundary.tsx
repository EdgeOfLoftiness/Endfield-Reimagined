import { Component, type ComponentChildren } from 'preact';
import { t } from '../i18n';
import { Loader } from '../ui/Loader';
import { saveError } from './report';

export const RECOVERY = { delays: [250, 1000, 2500], widgetDelays: [1000, 3000, 10000], windowMs: 60_000, screenHoldMs: 15_000 };

class Retries {
  private fails: number[] = [];
  private timer: ReturnType<typeof setTimeout> | undefined;

  fail(error: unknown, delays: number[], retry: () => void): boolean {
    console.error('[rlc]', error);
    saveError(error);
    const now = Date.now();
    this.fails = this.fails.filter((at) => now - at < RECOVERY.windowMs);
    const wait = delays[this.fails.push(now) - 1];
    clearTimeout(this.timer);
    if (wait === undefined) return false;
    this.timer = setTimeout(retry, wait);
    return true;
  }

  reset(): void {
    this.fails = [];
    clearTimeout(this.timer);
  }

  stop(): void {
    clearTimeout(this.timer);
  }
}

export class Boundary extends Component<{ onError: (error: unknown) => void; children: ComponentChildren }, { failed: boolean }> {
  state = { failed: false };
  private retries = new Retries();

  componentDidCatch(error: unknown) {
    this.setState({ failed: true });
    if (!this.retries.fail(error, RECOVERY.delays, () => this.setState({ failed: false }))) this.props.onError(error);
  }

  componentWillUnmount() {
    this.retries.stop();
  }

  render() {
    return this.state.failed ? <div class="rlc-recover" aria-busy="true" /> : this.props.children;
  }
}

export class ScreenBoundary extends Component<{ escalate?: (error: unknown) => void; children: ComponentChildren }, { failed: boolean; gaveUp: boolean }> {
  state = { failed: false, gaveUp: false };
  private retries = new Retries();

  componentDidCatch(error: unknown) {
    const retrying = this.retries.fail(error, RECOVERY.delays, () => this.setState({ failed: false }));
    this.setState({ failed: true, gaveUp: !retrying });
    if (!retrying && this.props.escalate) this.props.escalate(error);
  }

  componentWillUnmount() {
    this.retries.stop();
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (!this.state.gaveUp)
      return (
        <div class="rlc-lazy" aria-busy="true">
          <Loader />
        </div>
      );
    if (this.props.escalate) return null;
    return (
      <div class="rlc-lazy" data-failed="true" role="alert">
        <p>{t('screenError')}</p>
        <button
          type="button"
          class="rlc-button"
          data-variant="primary"
          onClick={() => {
            this.retries.reset();
            this.setState({ failed: false, gaveUp: false });
          }}
        >
          {t('mkRetry')}
        </button>
      </div>
    );
  }
}

export class Safe extends Component<{ reset?: unknown; escalate?: (error: unknown) => void; children: ComponentChildren }, { failed: boolean }> {
  state = { failed: false };
  private retries = new Retries();

  componentDidCatch(error: unknown) {
    this.setState({ failed: true });
    if (!this.retries.fail(error, this.props.escalate ? RECOVERY.delays : RECOVERY.widgetDelays, () => this.setState({ failed: false })) && this.props.escalate) this.props.escalate(error);
  }

  componentDidUpdate(prev: { reset?: unknown }) {
    if (this.state.failed && prev.reset !== this.props.reset) {
      this.retries.reset();
      this.setState({ failed: false });
    }
  }

  componentWillUnmount() {
    this.retries.stop();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
