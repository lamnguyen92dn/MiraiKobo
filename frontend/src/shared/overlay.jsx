/* Tầng quản lý lớp nổi chuẩn Enterprise SaaS (ADR 0020):
   - Ngăn xếp lớp nổi LIFO dùng chung: Escape chỉ đóng lớp trên cùng và trả focus về nút kích hoạt.
   - Light Dismiss theo WAI-ARIA APG: pointerdown ở capture phase (không kéo focus khi bấm ngoài),
     đóng khi Tab rời menu không chặn nền, tự đóng khi đổi tuyến đường (hashchange).
   - Backdrop Drag-Select Guard: không đóng Modal/Drawer khi kéo bôi đen chữ từ trong ra ngoài.
   - Body Scroll Lock đếm tham chiếu kèm bù độ rộng thanh cuộn (tránh giật bố cục ngang).
   - PopoverMenu render qua Portal vào document.body kèm kẹp tọa độ khung nhìn (không bao giờ bị
     overflow: hidden của sidebar/card cắt cụt) và điều hướng bàn phím đầy đủ (Arrow/Home/End/Esc/Tab). */

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, MOTION_VARIANTS } from "./motion.jsx";

/* ── 1. Global LIFO Overlay Stack ──────────────────────────────────────────────────────────────── */
const overlayStack = [];
let nextOverlaySeq = 1;

function pushOverlay(entry) {
  const idx = overlayStack.findIndex((item) => item.id === entry.id);
  if (idx !== -1) overlayStack.splice(idx, 1);
  overlayStack.push(entry);
}

function popOverlay(id) {
  const idx = overlayStack.findIndex((item) => item.id === id);
  if (idx !== -1) overlayStack.splice(idx, 1);
}

export function isTopOverlay(id) {
  return overlayStack.length > 0 && overlayStack[overlayStack.length - 1].id === id;
}

export function getOverlayStackSize() {
  return overlayStack.length;
}

/* Kiểm tra target có nằm trong bất kỳ lớp nào đang xếp TRÊN lớp hiện tại hay không */
function isInsideHigherOverlay(myId, target) {
  if (!(target instanceof Node)) return false;
  const myIdx = overlayStack.findIndex((item) => item.id === myId);
  if (myIdx === -1) return false;
  for (let i = myIdx + 1; i < overlayStack.length; i += 1) {
    const el = overlayStack[i].getContainer?.();
    if (el && el.contains(target)) return true;
  }
  return false;
}

/* ── 2. Reference-Counted Body Scroll Lock ─────────────────────────────────────────────────────── */
let scrollLockCount = 0;
let prevBodyOverflow = "";
let prevBodyPaddingRight = "";

function acquireBodyScrollLock() {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  if (scrollLockCount === 0) {
    prevBodyOverflow = document.body.style.overflow;
    prevBodyPaddingRight = document.body.style.paddingRight;
    const scrollbarW = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
    document.body.style.overflow = "hidden";
    if (scrollbarW > 0) {
      const computedPad = parseFloat(window.getComputedStyle(document.body).paddingRight) || 0;
      document.body.style.paddingRight = `${computedPad + scrollbarW}px`;
    }
  }
  scrollLockCount += 1;
}

function releaseBodyScrollLock() {
  if (typeof document === "undefined") return;
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.body.style.overflow = prevBodyOverflow;
    document.body.style.paddingRight = prevBodyPaddingRight;
  }
}

/* ── 3. Backdrop Drag-Select Guard ─────────────────────────────────────────────────────────────── */
export function useBackdropPointerClose(onClose) {
  const startedOnBackdropRef = useRef(false);

  const onPointerDown = useCallback((e) => {
    startedOnBackdropRef.current = e.target === e.currentTarget;
  }, []);

  const onPointerUp = useCallback(
    (e) => {
      const startedHere = startedOnBackdropRef.current;
      startedOnBackdropRef.current = false;
      if (startedHere && e.target === e.currentTarget) {
        onClose?.("backdrop");
      }
    },
    [onClose],
  );

  const onPointerCancel = useCallback(() => {
    startedOnBackdropRef.current = false;
  }, []);

  return { onPointerDown, onPointerUp, onPointerCancel };
}

/* ── 4. Core Hook: useDismissableLayer ─────────────────────────────────────────────────────────── */
export function useDismissableLayer({
  open,
  onClose,
  containerRef,
  triggerRef,
  closeOnOutsidePointer = true,
  closeOnEscape = true,
  closeOnTabOut = false,
  closeOnRouteChange = true,
  restoreFocus = true,
  autoFocusContainer = false,
  lockBodyScroll = false,
}) {
  const idRef = useRef(null);
  if (idRef.current == null) {
    idRef.current = `mk-ov-${nextOverlaySeq++}`;
  }
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const returnFocusElRef = useRef(null);
  const closeReasonRef = useRef(null);

  const invokeClose = useCallback((reason) => {
    closeReasonRef.current = reason;
    onCloseRef.current?.(reason);
  }, []);

  // Đăng ký vào ngăn xếp LIFO, quản lý focus ban đầu và trả focus khi đóng
  useEffect(() => {
    if (!open) return undefined;
    const id = idRef.current;
    closeReasonRef.current = null;
    returnFocusElRef.current =
      (triggerRef?.current && document.contains(triggerRef.current) ? triggerRef.current : null) ||
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);

    pushOverlay({
      id,
      getContainer: () => containerRef?.current || null,
    });

    if (lockBodyScroll) {
      acquireBodyScrollLock();
    }

    let rafId = null;
    if (autoFocusContainer) {
      rafId = requestAnimationFrame(() => {
        const panel = containerRef?.current;
        if (!panel) return;
        // Không ghi đè nếu bên trong panel đã có phần tử được autoFocus
        if (document.activeElement && panel.contains(document.activeElement)) return;
        panel.focus({ preventScroll: true });
      });
    }

    return () => {
      if (rafId != null) cancelAnimationFrame(rafId);
      popOverlay(id);
      if (lockBodyScroll) {
        releaseBodyScrollLock();
      }
      // Không kéo lại focus khi đóng do bấm ra ngoài (light dismiss) hoặc Tab rời menu
      const reason = closeReasonRef.current;
      const shouldRestore =
        restoreFocus && reason !== "outside" && reason !== "tab" && reason !== "route";
      if (shouldRestore) {
        const target =
          (triggerRef?.current && document.contains(triggerRef.current) ? triggerRef.current : null) ||
          (returnFocusElRef.current && document.contains(returnFocusElRef.current)
            ? returnFocusElRef.current
            : null);
        if (target && typeof target.focus === "function") {
          requestAnimationFrame(() => {
            if (document.contains(target)) {
              target.focus({ preventScroll: true });
            }
          });
        }
      }
    };
  }, [open, lockBodyScroll, autoFocusContainer, restoreFocus, containerRef, triggerRef]);

  // Escape (chỉ đóng lớp trên cùng) + Tab rời menu không chặn nền
  useEffect(() => {
    if (!open) return undefined;
    const id = idRef.current;

    const onKeyDown = (e) => {
      if (closeOnEscape && e.key === "Escape") {
        if (!isTopOverlay(id)) return;
        e.preventDefault();
        e.stopPropagation();
        invokeClose("escape");
        return;
      }
      if (closeOnTabOut && e.key === "Tab" && isTopOverlay(id)) {
        // Đóng menu không chặn nền để trình duyệt đưa focus tiếp theo tự nhiên
        invokeClose("tab");
      }
    };

    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [open, closeOnEscape, closeOnTabOut, invokeClose]);

  // Light Dismiss: pointerdown ở capture phase (kể cả khi thành phần khác gọi stopPropagation)
  useEffect(() => {
    if (!open || !closeOnOutsidePointer) return undefined;
    const id = idRef.current;

    const onPointerDown = (e) => {
      const target = e.target;
      if (!(target instanceof Node)) return;
      const container = containerRef?.current;
      const trigger = triggerRef?.current;
      if (container && container.contains(target)) return;
      if (trigger && trigger.contains(target)) return;
      if (isInsideHigherOverlay(id, target)) return;
      invokeClose("outside");
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open, closeOnOutsidePointer, containerRef, triggerRef, invokeClose]);

  // Tự đóng khi chuyển sang màn hình khác (bỏ qua thay đổi query string trên cùng màn hình)
  useEffect(() => {
    if (!open || !closeOnRouteChange) return undefined;
    const baseRoute = () => location.hash.split("?")[0];
    let lastRoute = baseRoute();
    const onHash = () => {
      const next = baseRoute();
      if (next !== lastRoute) {
        lastRoute = next;
        invokeClose("route");
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [open, closeOnRouteChange, invokeClose]);

  return { overlayId: idRef.current };
}

/* ── 5. PopoverMenu: WAI-ARIA APG Menu Button + Portal + Viewport Clamping ─────────────────────── */
function getFocusableMenuItems(container) {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll('[role="menuitem"]:not([disabled]):not([aria-disabled="true"])'),
  ).filter(
    (el) =>
      el instanceof HTMLElement &&
      !el.hasAttribute("hidden") &&
      el.getAttribute("aria-hidden") !== "true",
  );
}

function computePopoverPos(trig, menuEl, { placement, minWidth, matchTriggerWidth, offset }) {
  if (!trig || typeof window === "undefined") {
    return { top: 8, left: 8, minWidth, offscreen: false };
  }
  const r = trig.getBoundingClientRect();
  const cs = window.getComputedStyle(trig);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const margin = 8;
  const offscreen =
    cs.visibility === "hidden" ||
    cs.display === "none" ||
    r.width === 0 ||
    r.height === 0 ||
    r.right <= 0 ||
    r.left >= vw ||
    r.bottom <= 0 ||
    r.top >= vh;

  const computedMinW = matchTriggerWidth ? Math.max(minWidth, Math.round(r.width)) : minWidth;
  const w = Math.max(computedMinW, menuEl ? Math.round(menuEl.offsetWidth) : computedMinW);
  const h = menuEl ? Math.round(menuEl.offsetHeight) : 180;

  let left = r.left;
  let top = r.bottom + offset;

  if (placement === "right-start") {
    left = r.right + offset;
    top = r.top;
    if (left + w > vw - margin) {
      left = Math.max(margin, r.left - w - offset);
    }
  } else if (placement === "bottom-end") {
    left = r.right - w;
  }

  // Lật lên trên nếu bên dưới không đủ chỗ
  if (placement !== "right-start" && top + h > vh - margin && r.top - h - offset >= margin) {
    top = r.top - h - offset;
  }

  // Kẹp tọa độ trong khung nhìn
  left = Math.max(margin, Math.min(left, vw - w - margin));
  top = Math.max(margin, Math.min(top, vh - h - margin));

  return { top: Math.round(top), left: Math.round(left), minWidth: computedMinW, offscreen };
}

export function PopoverMenu({
  open,
  onClose,
  triggerRef,
  id: providedId,
  ariaLabel = "Danh sách thao tác",
  placement = "bottom-start", // "bottom-start" | "bottom-end" | "right-start"
  minWidth = 210,
  matchTriggerWidth = false,
  offset = 6,
  className = "",
  children,
}) {
  const autoId = useId();
  const menuId = providedId || autoId;
  const menuRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [pos, setPos] = useState(null);

  const { overlayId } = useDismissableLayer({
    open,
    onClose,
    containerRef: menuRef,
    triggerRef,
    closeOnOutsidePointer: true,
    closeOnEscape: true,
    closeOnTabOut: true,
    closeOnRouteChange: true,
    restoreFocus: true,
    autoFocusContainer: false,
    lockBodyScroll: false,
  });

  const updatePosition = useCallback(
    (dismissIfOffscreen = false) => {
      const trig = triggerRef?.current;
      if (!trig || typeof window === "undefined") return;
      const next = computePopoverPos(trig, menuRef.current, {
        placement,
        minWidth,
        matchTriggerWidth,
        offset,
      });
      if (dismissIfOffscreen && next.offscreen) {
        onCloseRef.current?.("resize");
        return;
      }
      setPos({ top: next.top, left: next.left, minWidth: next.minWidth });
    },
    [triggerRef, placement, minWidth, matchTriggerWidth, offset],
  );

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return undefined;
    }
    const openWidth = window.innerWidth;
    updatePosition(false);
    const raf = requestAnimationFrame(() => updatePosition(false));
    let settleTimer = null;
    const onResize = () => {
      // Đổi chiều ngang khung nhìn (ví dụ desktop <-> mobile) thì đóng menu tạm ngay để tránh lệch neo
      if (Math.abs(window.innerWidth - openWidth) >= 24) {
        onCloseRef.current?.("resize");
        return;
      }
      updatePosition(true);
      if (settleTimer) clearTimeout(settleTimer);
      settleTimer = setTimeout(() => updatePosition(true), 320);
    };
    const onScroll = () => updatePosition(false);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      cancelAnimationFrame(raf);
      if (settleTimer) clearTimeout(settleTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open, updatePosition]);

  // Đưa focus vào mục đầu tiên sau khi mở và điều hướng bàn phím mượt ngay từ phím ArrowDown đầu tiên
  useEffect(() => {
    if (!open) return undefined;
    const raf = requestAnimationFrame(() => {
      const items = getFocusableMenuItems(menuRef.current);
      if (items.length > 0 && !menuRef.current?.contains(document.activeElement)) {
        items[0].focus({ preventScroll: true });
      }
    });

    const onKeyDown = (e) => {
      if (!isTopOverlay(overlayId)) return;
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") {
        return;
      }
      const items = getFocusableMenuItems(menuRef.current);
      if (items.length === 0) return;
      e.preventDefault();
      const curIdx = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") {
        items[curIdx === -1 ? 0 : (curIdx + 1) % items.length].focus();
      } else if (e.key === "ArrowUp") {
        items[curIdx === -1 ? items.length - 1 : (curIdx - 1 + items.length) % items.length].focus();
      } else if (e.key === "Home") {
        items[0].focus();
      } else if (e.key === "End") {
        items[items.length - 1].focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, overlayId]);

  if (typeof document === "undefined") return null;

  // Tính tọa độ đồng bộ ngay ở khung hình đầu tiên (không bao giờ chớp ở góc 0,0)
  const resolvedPos =
    pos ||
    (open
      ? computePopoverPos(triggerRef?.current, menuRef.current, {
          placement,
          minWidth,
          matchTriggerWidth,
          offset,
        })
      : { top: 8, left: 8, minWidth });

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          key={menuId}
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={ariaLabel}
          tabIndex={-1}
          variants={MOTION_VARIANTS.modal}
          initial="initial"
          animate="animate"
          exit="exit"
          style={{
            position: "fixed",
            top: resolvedPos.top,
            left: resolvedPos.left,
            minWidth: resolvedPos.minWidth,
            zIndex: "var(--z-popover, 1000)",
          }}
          className={`rounded-lg border border-line bg-white p-1 shadow-pop flex flex-col gap-0.5 outline-none ${className}`}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
