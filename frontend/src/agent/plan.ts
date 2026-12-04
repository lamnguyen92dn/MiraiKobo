// Lập kế hoạch điền: thuần (không React), kiểm thử được.
export type FieldKind = "text" | "textarea" | "select" | "segmented" | "date";
export type FieldSpec = { name: string; kind: FieldKind; label: string };
export type PlanItem = { name: string; kind: FieldKind; label: string; from: string; to: string; mode: "type" | "replace" };
export type Plan = { items: PlanItem[]; suggestions: Record<string, string>; kept: string[] };

const norm = (v: unknown) => (v === null || v === undefined ? "" : String(v));

/**
 * specs: thứ tự đọc + phụ thuộc (ví dụ hệ thống trước nhóm quyền).
 * shown: giá trị đang hiển thị; dirty: trường người dùng đã sửa; target: dữ liệu bản nháp từ server.
 * sameDraft=true: chỉ thao tác delta (trường khác giá trị hiển thị).
 */
export function buildPlan(specs: FieldSpec[], shown: Record<string, string>, dirty: Set<string>,
                          target: Record<string, unknown>, sameDraft: boolean): Plan {
  const items: PlanItem[] = [];
  const suggestions: Record<string, string> = {};
  const kept: string[] = [];
  for (const s of specs) {
    const to = norm(target[s.name]);
    const from = sameDraft ? norm(shown[s.name]) : "";
    if (dirty.has(s.name)) {
      kept.push(s.name);
      if (to !== norm(shown[s.name])) suggestions[s.name] = to;
      continue;
    }
    if (to === "" || to === from) continue; // không có giá trị đã kiểm chứng → để trống, không bịa
    items.push({ name: s.name, kind: s.kind, label: s.label, from, to, mode: from ? "replace" : "type" });
  }
  return { items, suggestions, kept };
}
