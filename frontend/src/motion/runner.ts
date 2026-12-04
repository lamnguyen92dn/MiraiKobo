// Bộ chờ có thể hủy (AbortSignal), tạm dừng và "hoàn tất ngay". Dựa trên setTimeout để đồng hồ kiểm thử điều khiển được.
export class Cancelled extends Error {
  constructor(public reason: string) {
    super(reason);
  }
}

export class MotionRunner {
  private pausedFlag = false;
  private resumeWaiters: Array<() => void> = [];
  fast = false;
  constructor(public signal: AbortSignal, public scale = 1, public enabled = true) {}

  get paused() {
    return this.pausedFlag;
  }
  pause() {
    this.pausedFlag = true;
  }
  resume() {
    this.pausedFlag = false;
    const w = this.resumeWaiters.splice(0);
    w.forEach((f) => f());
  }
  finishNow() {
    this.fast = true;
    this.resume();
  }
  /** true nếu cần bỏ qua hiệu ứng (giảm chuyển động hoặc hoàn tất ngay). */
  get instant() {
    return this.fast || !this.enabled;
  }

  check(local?: AbortSignal) {
    if (this.signal.aborted) throw new Cancelled(String(this.signal.reason ?? "cancelled"));
    if (local?.aborted) throw new Cancelled(String(local.reason ?? "field_cancelled"));
  }

  private async gate(local?: AbortSignal) {
    while (this.pausedFlag && !this.fast) {
      this.check(local);
      await new Promise<void>((res) => {
        this.resumeWaiters.push(res);
        const onAbort = () => res();
        this.signal.addEventListener("abort", onAbort, { once: true });
        local?.addEventListener("abort", onAbort, { once: true });
      });
    }
    this.check(local);
  }

  /** Chờ ms (đã nhân scale); tạm dừng thì giữ phần còn lại; hoàn tất ngay/tắt hiệu ứng thì trả về ngay. */
  async wait(ms: number, local?: AbortSignal) {
    await this.gate(local);
    if (this.instant || ms <= 0) return;
    let remaining = ms * this.scale;
    while (remaining > 0) {
      const chunk = Math.min(remaining, 50);
      const started = performance.now();
      await new Promise<void>((res, rej) => {
        const t = setTimeout(res, chunk);
        const onAbort = () => {
          clearTimeout(t);
          rej(new Cancelled("aborted"));
        };
        this.signal.addEventListener("abort", onAbort, { once: true });
        local?.addEventListener("abort", onAbort, { once: true });
      }).catch(() => this.check(local));
      remaining -= Math.max(chunk, performance.now() - started);
      await this.gate(local);
      if (this.instant) return;
    }
  }

  /** Chờ điều kiện theo từng frame (ví dụ trường mới mount, danh mục quyền đã tải) — không đoán bằng delay cố định. */
  async waitFor(pred: () => boolean, maxMs: number, local?: AbortSignal): Promise<boolean> {
    const deadline = performance.now() + maxMs;
    while (!pred()) {
      this.check(local);
      if (performance.now() > deadline) return false;
      await new Promise<void>((res) => (typeof requestAnimationFrame === "function" ? requestAnimationFrame(() => res()) : setTimeout(res, 16)));
    }
    return true;
  }
}
