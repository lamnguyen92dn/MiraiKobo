/* Thành phần dùng chung của hệ thiết kế mockup (lớp ở src/ds.css).
   import { PageHeader, Help, Tip, HelpTip, Badge, Stepper, Drawer, Modal, EmptyState, Section, Toolbar, SearchInput, Toast, Icon, IC } from "../shared/ui.jsx";

   Nguyên tắc nội dung:
   - Màn mở ra là thấy dữ liệu và thao tác. Không đặt đoạn giải thích cố định trên màn.
   - Giải thích dài của màn: <Help> ở đầu trang (mở ngăn kéo khi bấm).
   - Giải thích ngắn cho một trường, cột, nút: <HelpTip> hoặc <Tip>.
   - Thông báo trên màn (banner) chỉ cho rủi ro mất dữ liệu, thao tác không hoàn tác, điều kiện bắt buộc, lỗi dữ liệu,
     ảnh hưởng đến hệ thống đang chạy. */
import { Children, cloneElement, isValidElement, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, MOTION_VARIANTS } from "./motion.jsx";
import { useBackdropPointerClose, useDismissableLayer } from "./overlay.jsx";

/* Biểu tượng nét 24×24 dùng chung */
export const IC = {
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.6 9.2a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17h.01",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
  x: "M6 6l12 12M18 6 6 18",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5",
  check: "M5 12.5 10 17l9-10",
  chevR: "M9 6l6 6-6 6",
  chevD: "M6 9l6 6 6-6",
  plus: "M12 5v14M5 12h14",
  alert: "M12 3 2 20h20zM12 10v4M12 17h.01",
  ai: "M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z",
  bell: "M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 21a1.9 1.9 0 0 0 3.4 0",
  inbox: "M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z",
  more: "M5 12h.01M12 12h.01M19 12h.01",
};

export function Icon({ d, size = 16, stroke = 1.8, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={d} />
    </svg>
  );
}

/* Ngăn kéo phải: chi tiết bản ghi, bộ lọc nâng cao, hướng dẫn (ADR 0020 + motion/react). */
export function Drawer({ open, title, onClose, children, footer, wide }) {
  const ref = useRef(null);
  const backdropHandlers = useBackdropPointerClose(onClose);
  useDismissableLayer({
    open,
    onClose,
    containerRef: ref,
    closeOnOutsidePointer: false,
    closeOnEscape: true,
    closeOnRouteChange: true,
    restoreFocus: true,
    autoFocusContainer: true,
    lockBodyScroll: true,
  });
  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            key="ds-drawer-bg"
            className="ds-drawer-backdrop"
            variants={MOTION_VARIANTS.backdrop}
            initial="initial"
            animate="animate"
            exit="exit"
            {...backdropHandlers}
          />
          <motion.aside
            key="ds-drawer-panel"
            ref={ref}
            tabIndex={-1}
            className={`ds-drawer${wide ? " wide" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            variants={MOTION_VARIANTS.drawerRight}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <div className="ds-drawer-head">
              <h2>{title}</h2>
              <button className="icon-btn" type="button" aria-label="Đóng" onClick={onClose}><Icon d={IC.x} /></button>
            </div>
            <div className="ds-drawer-body">{children}</div>
            {footer ? <div className="ds-drawer-foot">{footer}</div> : null}
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}

/* Nút "Hướng dẫn" ở đầu trang, mở ngăn kéo chứa hướng dẫn chi tiết của màn. */
export function Help({ title = "Hướng dẫn", children, label = "Hướng dẫn", defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <>
      <button className="btn ghost sm" type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        <Icon d={IC.help} size={14} />{label}
      </button>
      <Drawer open={open} title={title} onClose={() => setOpen(false)}>
        <div className="ds-help">{children}</div>
      </Drawer>
    </>
  );
}

/* Chú giải khi rê hoặc focus. Bọc một phần tử bấm được. */
export function Tip({ content, children, side, align, className = "" }) {
  const id = useId();
  const [auto, setAuto] = useState("");
  if (!content) return children;
  const child = Children.only(children);
  const withRef = isValidElement(child) ? cloneElement(child, { "aria-describedby": id }) : child;
  // Gần mép màn thì neo chú giải về phía trong để không tràn ra ngoài
  const place = (e) => {
    if (align) return;
    const r = e.currentTarget.getBoundingClientRect();
    setAuto(r.right > window.innerWidth - 150 ? "end" : r.left < 150 ? "start" : "");
  };
  const a = align || auto;
  return (
    <span className={`ds-tip${side === "below" ? " below" : ""}${a ? ` ${a}` : ""} ${className}`} onMouseEnter={place} onFocus={place}>
      {withRef}
      <span role="tooltip" id={id} className="ds-tip-pop">{content}</span>
    </span>
  );
}

/* Biểu tượng (?) cạnh nhãn: giải thích ngắn khi cần. */
export function HelpTip({ children, label = "Giải thích", side, align }) {
  return (
    <Tip content={children} side={side} align={align}>
      <button type="button" className="ds-help-btn" aria-label={label}><Icon d={IC.help} size={14} /></button>
    </Tip>
  );
}

/* Đầu trang: chỉ hiện breadcrumb khi có đường dẫn điều hướng thực sự (tránh eyebrow tĩnh phía trên H1). */
export function PageHeader({ crumbs = [], title, status, meta, actions, help, helpTitle, tabs, className = "" }) {
  const hasNavCrumb = crumbs.some((c) => Array.isArray(c) && Boolean(c[1]));
  return (
    <header className={`ph ${className}`}>
      {hasNavCrumb ? (
        <nav className="ph-crumbs" aria-label="Đường dẫn">
          <ol>
            {crumbs.map((c, i) => {
              const [text, href] = Array.isArray(c) ? c : [c];
              const link = typeof href === "function" ? <button type="button" className="link" onClick={href}>{text}</button> : href ? <a href={href}>{text}</a> : <span>{text}</span>;
              return <li key={i}>{link}</li>;
            })}
          </ol>
        </nav>
      ) : null}
      <div className="ph-row">
        <div className="ph-title"><h1>{title}</h1>{status}</div>
        {meta ? <div className="ph-meta">{meta}</div> : null}
        {actions || help ? (
          <div className="ph-actions">
            {help ? <Help title={helpTitle || `Hướng dẫn: ${typeof title === "string" ? title : ""}`.replace(/: $/, "")}>{help}</Help> : null}
            {actions}
          </div>
        ) : null}
      </div>
      {tabs}
    </header>
  );
}

/* Huy hiệu trạng thái. tone: ok | warn | err | info | plain */
export function Badge({ tone = "plain", dot, children, className = "" }) {
  return <span className={`chip chip-${tone}${dot ? " dot" : ""} ${className}`}>{children}</span>;
}

/* Các bước của một luồng. steps: [{ label, sub, state }] hoặc chuỗi; state ("done" | "current" | "error") đặt riêng từng bước, current: chỉ số bước đang làm. onPick(i) để bấm chuyển bước. */
export function Stepper({ steps, current = 0, onPick, label = "Các bước", className = "" }) {
  return (
    <ol className={`ds-stepper ${className}`} aria-label={label}>
      {steps.map((st, i) => {
        const text = typeof st === "string" ? st : st.sub ? <span className="flex flex-col leading-tight">{st.label}<small className="text-xs font-normal text-muted">{st.sub}</small></span> : st.label;
        const state = (typeof st === "object" && st.state) || (i < current ? "done" : i === current ? "current" : "");
        const inner = (<><span className="ds-step-n">{state === "done" ? <Icon d={IC.check} size={12} stroke={2.4} /> : state === "error" ? "!" : i + 1}</span>{text}</>);
        return (
          <li key={i} className={state} aria-current={i === current ? "step" : undefined}>
            {onPick ? <button type="button" onClick={() => onPick(i)}>{inner}</button> : inner}
          </li>
        );
      })}
    </ol>
  );
}

/* Hộp thoại giữa màn (ADR 0020 + motion/react AnimatePresence). */
export function Modal({ open = true, title, onClose, children, footer, width = 480, className = "", headerActions }) {
  const panelRef = useRef(null);
  const backdropHandlers = useBackdropPointerClose(onClose);
  useDismissableLayer({
    open,
    onClose,
    containerRef: panelRef,
    closeOnOutsidePointer: false,
    closeOnEscape: true,
    closeOnRouteChange: true,
    restoreFocus: true,
    autoFocusContainer: true,
    lockBodyScroll: true,
  });
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="ds-modal-backdrop"
          className="dlg-backdrop"
          variants={MOTION_VARIANTS.backdrop}
          initial="initial"
          animate="animate"
          exit="exit"
          {...backdropHandlers}
        >
          <motion.div
            key="ds-modal-panel"
            ref={panelRef}
            tabIndex={-1}
            className={`dlg outline-none ${className}`}
            style={{ width: `min(${width}px, 100%)` }}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            variants={MOTION_VARIANTS.modal}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <div className="flex items-center gap-2">
              <h3 className="m-0 flex-1 min-w-0">{title}</h3>
              {headerActions}
              <button className="icon-btn -mr-1" type="button" aria-label="Đóng" onClick={onClose}><Icon d={IC.x} /></button>
            </div>
            {children}
            {footer ? <div className="dlg-actions">{footer}</div> : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* Xác nhận thao tác không hoàn tác được. */
export function ConfirmDialog({ open, title, children, confirm = "Xác nhận", cancel = "Hủy", danger, disabled, onConfirm, onClose }) {
  return (
    <Modal open={open} title={title} onClose={onClose} width={420}
      footer={<><button className="btn" type="button" onClick={onClose}>{cancel}</button><button className={`btn ${danger ? "danger" : "primary"}`} type="button" disabled={disabled} onClick={onConfirm}>{confirm}</button></>}>
      <div className="flex flex-col gap-3 text-sm text-fg">{children}</div>
    </Modal>
  );
}

/* Trạng thái rỗng: nói rõ thao tác tiếp theo. */
export function EmptyState({ icon = IC.inbox, title, children, action, compact }) {
  return (
    <div className={`ds-empty${compact ? " compact" : ""}`}>
      <Icon d={icon} size={24} />
      {title ? <b>{title}</b> : null}
      {children ? <span>{children}</span> : null}
      {action}
    </div>
  );
}

/* Khối phẳng: tiêu đề + thao tác, không khung. */
export function Section({ title, actions, children, className = "" }) {
  return (
    <section className={`ds-section ${className}`}>
      {title || actions ? (
        <div className="ds-section-head">
          {title ? <h2>{title}</h2> : null}
          {actions ? <div className="ds-section-actions">{actions}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Toolbar({ children, className = "" }) {
  return <div className={`ds-toolbar ${className}`} role="toolbar">{children}</div>;
}

export function SearchInput({ value, onChange, placeholder = "Tìm", label, className = "", width }) {
  return (
    <label className={`ds-search-input ${className}`} style={width ? { width } : undefined}>
      <span className="sr-only">{label || placeholder}</span>
      <Icon d={IC.search} size={14} />
      <input className="input" type="search" value={value} placeholder={placeholder} onChange={(e) => onChange?.(e.target.value)} />
    </label>
  );
}

/* Thông báo nhanh sau thao tác; tự ẩn (motion/react). */
export function Toast({ children, action, onDone, ms = 4000 }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const t = setTimeout(() => done.current?.(), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return (
    <motion.div
      className="ds-toast"
      role="status"
      variants={MOTION_VARIANTS.toast}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
      {action}
    </motion.div>
  );
}

export function Skeleton({ w = "100%", h = 12, className = "" }) {
  return <span className={`ds-skel ${className}`} style={{ width: w, height: h }} aria-hidden="true" />;
}
