import { describe, it, expect, beforeEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { fmtVi, CHART_COLORS } from "../charts.jsx";
import { MotionRoot, AnimatedNumber, MotionBanner, KpiGridSkeleton, TableSkeleton } from "../motion.jsx";
import { SCREENS } from "../../screens.js";
import { setCsrfToken, getCsrfToken } from "../../api.js";

beforeEach(() => {
  cleanup();
});

describe("MiraiKobo Frontend Core Standards (ADR 0017 / 0018 / 0019)", () => {
  it("formats numbers in Vietnamese locale and exposes enterprise Chart.js palette", () => {
    expect(fmtVi(12500)).toMatch(/12[.,]500/);
    expect(CHART_COLORS.primary).toBe("#133e96");
    expect(CHART_COLORS.success).toBeTruthy();
    expect(CHART_COLORS.error).toBeTruthy();
  });

  it("renders Motion Design System components cleanly with MotionRoot", () => {
    const { container, getByText } = render(
      <MotionRoot>
        <AnimatedNumber value={42} />
        <MotionBanner show tone="ok">Lưu thành công</MotionBanner>
        <KpiGridSkeleton count={4} />
        <TableSkeleton rows={3} cols={4} />
      </MotionRoot>,
    );
    expect(getByText("Lưu thành công")).toBeTruthy();
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBe(2);
  });

  it("stores and clears CSRF token in api client state", () => {
    setCsrfToken("csrf-test-token-123");
    expect(getCsrfToken()).toBe("csrf-test-token-123");
    setCsrfToken("");
    expect(getCsrfToken()).toBe("");
  });

  it("exposes ONLY production v1 real screens (zero unfinished v1.1 mockups)", () => {
    const names = new Set(SCREENS.map((s) => s.name));
    expect(names.has("Workspace")).toBe(true);
    expect(names.has("FeatureStore")).toBe(true);
    expect(names.has("GvData")).toBe(true);
    expect(names.has("GvProjects")).toBe(true);
    expect(names.has("GvDocuments")).toBe(true);
    expect(names.has("GvReportK")).toBe(true);
    expect(names.has("GvEvaluation")).toBe(true);
    expect(names.has("GvReports")).toBe(true);
    expect(names.has("PackManage")).toBe(true);
    expect(names.has("AdminUsers")).toBe(true);
    expect(names.has("LeaveRequests")).toBe(true);
    expect(names.has("MeetingRooms")).toBe(true);
    expect(names.has("MenuConfig")).toBe(true);
    expect(names.has("ImportExport")).toBe(true);
    expect(names.has("Trash")).toBe(true);
    // Unfinished v1.1 studio screens must NOT be exposed in v1 catalog
    expect(names.has("MakerStudio")).toBe(false);
    expect(names.has("PageBuilder")).toBe(false);
    expect(names.has("StoreReview")).toBe(false);
  });
});
