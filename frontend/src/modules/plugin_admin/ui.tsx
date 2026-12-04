import PluginAdmin from "../../pages/plugin/PluginAdmin";
import type { UiModule } from "../registry";

// Trang Plugin (module plugin_admin, quyền plugins.manage): màn hình do catalog của máy chủ quyết định, như mọi module khác.
export const UI: UiModule[] = [
  { component_id: "plugin_admin.page", adapter_id: "plugin_admin.page_adapter", ui_contract_version: "1.0.0", Component: PluginAdmin },
];
