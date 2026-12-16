import { useRef, useState } from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, fireEvent, cleanup, act, waitFor } from "@testing-library/react";
import { MotionRoot } from "../motion.jsx";
import { PopoverMenu } from "../overlay.jsx";
import { Drawer, Modal } from "../ui.jsx";

beforeEach(() => {
  cleanup();
  window.location.hash = "#/Workspace";
});

function TestPopoverHarness() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  return (
    <MotionRoot>
      <div>
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          Tạo mới
        </button>
        <div
          data-testid="outside-stopper"
          onPointerDown={(e) => e.stopPropagation()}
        >
          Vùng ngoài có stopPropagation
        </div>
        <PopoverMenu
          open={open}
          onClose={() => setOpen(false)}
          triggerRef={triggerRef}
          ariaLabel="Tạo mới nhanh"
        >
          <button type="button" role="menuitem" onClick={() => setOpen(false)}>
            Mục 1
          </button>
          <button type="button" role="menuitem" onClick={() => setOpen(false)}>
            Mục 2
          </button>
          <button type="button" role="menuitem" onClick={() => setOpen(false)}>
            Mục 3
          </button>
        </PopoverMenu>
      </div>
    </MotionRoot>
  );
}

function TestNestedOverlayHarness() {
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [modalOpen, setModalOpen] = useState(true);
  return (
    <MotionRoot>
      <Drawer open={drawerOpen} title="Ngăn kéo nền" onClose={() => setDrawerOpen(false)}>
        <div data-testid="drawer-content">Nội dung ngăn kéo</div>
      </Drawer>
      <Modal open={modalOpen} title="Hộp thoại trên cùng" onClose={() => setModalOpen(false)}>
        <input data-testid="modal-input" defaultValue="Bôi đen thử" />
      </Modal>
    </MotionRoot>
  );
}

describe("ADR 0020: Enterprise Overlay & Interaction Standards", () => {
  it("closes PopoverMenu on outside pointerdown even when target stops propagation", async () => {
    const { getByRole, queryByRole, getByTestId } = render(<TestPopoverHarness />);
    const trigger = getByRole("button", { name: "Tạo mới" });

    fireEvent.click(trigger);
    expect(getByRole("menu")).toBeTruthy();

    // Clicking inside menu should not dismiss via outside handler
    fireEvent.pointerDown(getByRole("menuitem", { name: "Mục 1" }));
    expect(getByRole("menu")).toBeTruthy();

    // Clicking outside element that calls stopPropagation MUST still close menu (capture phase)
    fireEvent.pointerDown(getByTestId("outside-stopper"));
    await waitFor(() => expect(queryByRole("menu")).toBeNull());
  });

  it("supports ArrowDown/ArrowUp/Home/End keyboard navigation and closes on Tab or Escape", async () => {
    const { getByRole, queryByRole } = render(<TestPopoverHarness />);
    const trigger = getByRole("button", { name: "Tạo mới" });

    fireEvent.click(trigger);
    const menu = getByRole("menu");
    const m1 = getByRole("menuitem", { name: "Mục 1" });
    const m2 = getByRole("menuitem", { name: "Mục 2" });
    const m3 = getByRole("menuitem", { name: "Mục 3" });

    // First ArrowDown even while focus is still on trigger MUST immediately focus Mục 1
    trigger.focus();
    fireEvent.keyDown(document, { key: "ArrowDown" });
    expect(document.activeElement).toBe(m1);

    fireEvent.keyDown(document, { key: "ArrowDown" });
    expect(document.activeElement).toBe(m2);

    fireEvent.keyDown(document, { key: "End" });
    expect(document.activeElement).toBe(m3);

    fireEvent.keyDown(document, { key: "Home" });
    expect(document.activeElement).toBe(m1);

    fireEvent.keyDown(document, { key: "ArrowUp" });
    expect(document.activeElement).toBe(m3);

    // Tab dismisses non-modal menu cleanly
    fireEvent.keyDown(document, { key: "Tab" });
    await waitFor(() => expect(queryByRole("menu")).toBeNull());

    // Reopen and dismiss via Escape
    fireEvent.click(trigger);
    expect(getByRole("menu")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(queryByRole("menu")).toBeNull());
  });

  it("dismisses ONLY the topmost overlay on Escape (LIFO stack)", async () => {
    const { queryByTestId, queryByLabelText } = render(<TestNestedOverlayHarness />);
    expect(queryByLabelText("Hộp thoại trên cùng")).toBeTruthy();
    expect(queryByLabelText("Ngăn kéo nền")).toBeTruthy();

    // First Escape closes ONLY the top Modal; Drawer stays open
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(queryByLabelText("Hộp thoại trên cùng")).toBeNull());
    expect(queryByLabelText("Ngăn kéo nền")).toBeTruthy();
    expect(queryByTestId("drawer-content")).toBeTruthy();

    // Second Escape closes the underlying Drawer
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(queryByLabelText("Ngăn kéo nền")).toBeNull());
  });

  it("protects Modal from accidental close when drag-selecting text onto backdrop", async () => {
    const { container, getByTestId, queryByLabelText } = render(<TestNestedOverlayHarness />);
    const backdrop = container.querySelector(".dlg-backdrop");
    const input = getByTestId("modal-input");

    // Drag start inside modal input, release on backdrop -> MUST stay open!
    fireEvent.pointerDown(input);
    fireEvent.pointerUp(backdrop);
    expect(queryByLabelText("Hộp thoại trên cùng")).toBeTruthy();

    // Direct pointerdown + pointerup on backdrop -> MUST close!
    fireEvent.pointerDown(backdrop);
    fireEvent.pointerUp(backdrop);
    await waitFor(() => expect(queryByLabelText("Hộp thoại trên cùng")).toBeNull());
  });

  it("auto-dismisses PopoverMenu on route change while ignoring same-route query changes", async () => {
    const { getByRole, queryByRole } = render(<TestPopoverHarness />);
    fireEvent.click(getByRole("button", { name: "Tạo mới" }));
    expect(getByRole("menu")).toBeTruthy();

    // Same route with query param should NOT close
    act(() => {
      window.location.hash = "#/Workspace?tab=mine";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(getByRole("menu")).toBeTruthy();

    // Navigating to a different route MUST close
    act(() => {
      window.location.hash = "#/FeatureStore";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    await waitFor(() => expect(queryByRole("menu")).toBeNull());
  });
});
