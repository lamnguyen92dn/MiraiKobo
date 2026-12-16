import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useReducedMotion,
} from "motion/react";

/**
 * MiraiKobo Modern Enterprise SaaS Motion Design System (ADR 0019)
 * - Strictly GPU-composited properties (`transform`, `opacity`).
 * - Crisp deceleration curves; zero playful bounce, zero spring wobble, zero sluggishness.
 * - Globally respects `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">`.
 */
export const MOTION_DURATION = {
  micro: 0.12,
  fast: 0.16,
  normal: 0.22,
  panel: 0.24,
  data: 0.30,
};

export const MOTION_EASE = {
  enter: [0.16, 1, 0.3, 1],
  standard: [0.2, 0, 0, 1],
  exit: [0.4, 0, 1, 1],
};

export const MOTION_TRANSITION = {
  micro: { duration: MOTION_DURATION.micro, ease: MOTION_EASE.standard },
  fast: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.enter },
  normal: { duration: MOTION_DURATION.normal, ease: MOTION_EASE.enter },
  panel: { duration: MOTION_DURATION.panel, ease: MOTION_EASE.enter },
  exit: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.exit },
  layout: { duration: MOTION_DURATION.normal, ease: MOTION_EASE.standard },
};

export const MOTION_VARIANTS = {
  page: {
    initial: { opacity: 0, y: 6 },
    animate: { opacity: 1, y: 0, transition: MOTION_TRANSITION.normal },
    exit: { opacity: 0, y: -4, transition: { duration: 0.12, ease: MOTION_EASE.exit } },
  },
  backdrop: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.16, ease: MOTION_EASE.standard } },
    exit: { opacity: 0, transition: { duration: 0.14, ease: MOTION_EASE.exit } },
  },
  modal: {
    initial: { opacity: 0, scale: 0.98, y: 8 },
    animate: { opacity: 1, scale: 1, y: 0, transition: MOTION_TRANSITION.normal },
    exit: { opacity: 0, scale: 0.985, y: 4, transition: { duration: 0.14, ease: MOTION_EASE.exit } },
  },
  drawerRight: {
    initial: { x: "100%", opacity: 0.7 },
    animate: { x: 0, opacity: 1, transition: MOTION_TRANSITION.panel },
    exit: { x: "100%", opacity: 0.7, transition: { duration: 0.18, ease: MOTION_EASE.exit } },
  },
  drawerLeft: {
    initial: { x: "-100%" },
    animate: { x: 0, transition: MOTION_TRANSITION.panel },
    exit: { x: "-100%", transition: { duration: 0.18, ease: MOTION_EASE.exit } },
  },
  banner: {
    initial: { opacity: 0, y: -4 },
    animate: { opacity: 1, y: 0, transition: MOTION_TRANSITION.fast },
    exit: { opacity: 0, y: -4, transition: { duration: 0.12, ease: MOTION_EASE.exit } },
  },
  toast: {
    initial: { opacity: 0, y: 12, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1, transition: MOTION_TRANSITION.normal },
    exit: { opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.14, ease: MOTION_EASE.exit } },
  },
  listItem: {
    initial: { opacity: 0, y: 4 },
    animate: { opacity: 1, y: 0, transition: MOTION_TRANSITION.fast },
    exit: { opacity: 0, transition: { duration: 0.12 } },
  },
};

export function MotionRoot({ children }) {
  return (
    <MotionConfig reducedMotion="user" transition={MOTION_TRANSITION.normal}>
      {children}
    </MotionConfig>
  );
}

/**
 * Route-level smooth content entry (transform + opacity only).
 */
export function PageMotion({ routeKey, children }) {
  return (
    <motion.div
      key={routeKey}
      variants={MOTION_VARIANTS.page}
      initial="initial"
      animate="animate"
      className="min-w-0 flex-1"
    >
      {children}
    </motion.div>
  );
}

/**
 * Animated KPI number with subtle deceleration interpolation.
 * Respects `prefers-reduced-motion` and keeps tabular-nums layout rock-solid.
 */
export function AnimatedNumber({ value, format, className = "" }) {
  const reduced = useReducedMotion();
  const numeric = typeof value === "number" && Number.isFinite(value) ? value : null;
  const prevRef = useRef(numeric ?? 0);
  const [shown, setShown] = useState(numeric ?? 0);

  useEffect(() => {
    if (numeric === null) return undefined;
    if (reduced) {
      prevRef.current = numeric;
      setShown(numeric);
      return undefined;
    }
    const from = prevRef.current;
    if (from === numeric) {
      setShown(numeric);
      return undefined;
    }
    const controls = animate(from, numeric, {
      duration: MOTION_DURATION.data,
      ease: MOTION_EASE.enter,
      onUpdate: (latest) => setShown(Math.round(latest)),
      onComplete: () => {
        prevRef.current = numeric;
        setShown(numeric);
      },
    });
    return () => controls.stop();
  }, [numeric, reduced]);

  if (numeric === null) {
    return <span className={`tabular-nums ${className}`}>{value}</span>;
  }

  const text = format ? format(shown) : new Intl.NumberFormat("vi-VN").format(shown);
  return <span className={`tabular-nums ${className}`}>{text}</span>;
}

/**
 * Animated inline status / feedback banner (enter & exit smoothly).
 */
export function MotionBanner({ show, tone = "ok", children, onClose, className = "" }) {
  const toneCls =
    tone === "err"
      ? "border-error/25 bg-error-bg text-error"
      : tone === "warn"
      ? "border-warning/30 bg-warning-bg text-warning"
      : "border-success/25 bg-success-bg text-success";

  return (
    <AnimatePresence initial={false}>
      {show ? (
        <motion.div
          variants={MOTION_VARIANTS.banner}
          initial="initial"
          animate="animate"
          exit="exit"
          role={tone === "err" ? "alert" : "status"}
          className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-sm font-medium ${toneCls} ${className}`}
        >
          <span className="min-w-0 flex-1">{children}</span>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng thông báo"
              className="icon-btn w-6 h-6 flex-none"
            >
              ×
            </button>
          ) : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ---------------- Enterprise Skeleton Loaders ---------------- */

export function Skel({ className = "", style }) {
  return <span className={`ds-skel block ${className}`} style={style} aria-hidden="true" />;
}

export function KpiGridSkeleton({ count = 4, cols = "grid-cols-2 lg:grid-cols-4" }) {
  return (
    <div className={`grid ${cols} gap-3`} aria-busy="true" aria-label="Đang tải chỉ số">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card p-4 flex flex-col gap-2.5">
          <Skel className="h-3.5 w-24 rounded" />
          <Skel className="h-7 w-16 rounded" />
          <Skel className="h-3 w-36 rounded" />
        </div>
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 6, cols = "grid-cols-1 md:grid-cols-2 xl:grid-cols-3" }) {
  return (
    <div className={`grid ${cols} gap-4`} aria-busy="true" aria-label="Đang tải danh sách">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card p-5 flex flex-col gap-3.5">
          <div className="flex items-start gap-3">
            <Skel className="w-9 h-9 rounded-lg flex-none" />
            <div className="flex-1 flex flex-col gap-1.5">
              <Skel className="h-4 w-3/4 rounded" />
              <Skel className="h-3 w-1/3 rounded" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Skel className="h-3.5 w-full rounded" />
            <Skel className="h-3.5 w-5/6 rounded" />
          </div>
          <div className="pt-3 border-t border-line flex items-center justify-between">
            <Skel className="h-3.5 w-28 rounded" />
            <Skel className="h-7 w-20 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="p-4 flex flex-col gap-3" aria-busy="true" aria-label="Đang tải bảng dữ liệu">
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: cols }).map((_, i) => (
          <Skel key={i} className="h-3 w-20 rounded" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div
          key={r}
          className="grid gap-3 py-2 border-t border-line"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: cols }).map((_, c) => (
            <Skel key={c} className={`h-4 rounded ${c === 0 ? "w-20" : c === 1 ? "w-4/5" : "w-24"}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ rows = 4 }) {
  return (
    <div className="flex flex-col divide-y divide-line" aria-busy="true" aria-label="Đang tải danh sách">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
          <div className="flex-1 flex flex-col gap-1.5">
            <Skel className="h-4 w-3/4 rounded" />
            <Skel className="h-3 w-1/2 rounded" />
          </div>
          <Skel className="h-5 w-16 rounded-full flex-none" />
        </div>
      ))}
    </div>
  );
}

export function PageLoadingSkeleton() {
  return (
    <div className="min-h-screen bg-page p-7 max-w-[1280px] mx-auto flex flex-col gap-5" aria-busy="true" aria-label="Đang tải trang">
      <div className="flex items-center justify-between">
        <Skel className="h-7 w-48 rounded-md" />
        <Skel className="h-9 w-32 rounded-md" />
      </div>
      <KpiGridSkeleton count={4} />
      <CardGridSkeleton count={3} />
    </div>
  );
}

export { AnimatePresence, motion, useReducedMotion };
