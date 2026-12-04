// Registry UI của các module: mỗi module tự khai báo component + adapter của nó trong `src/modules/<module>/ui.tsx`
// (export `UI: UiModule[]`). Tệp này chỉ nạp tự động bằng import.meta.glob — thêm module KHÔNG sửa tệp này.
// Backend catalog quyết định màn hình nào được hiện cho người dùng; component nào có mặt ở đây quyết định "UI support".
import type { ComponentType } from "react";

export type UiModule = { component_id: string; adapter_id: string; ui_contract_version: string; Component: ComponentType };

const found = import.meta.glob<{ UI: UiModule[] }>("./*/ui.tsx", { eager: true });
export const UI_MODULES: Record<string, UiModule> = Object.fromEntries(
  Object.values(found).flatMap((m) => m.UI ?? []).map((u) => [u.component_id, u]),
);
/** adapter_id → phiên bản contract UI mà bản frontend này hỗ trợ (gửi kèm mỗi lượt chat để server biết UI support). */
export const UI_ADAPTERS: Record<string, string> = Object.fromEntries(Object.values(UI_MODULES).map((u) => [u.adapter_id, u.ui_contract_version]));
