import type { UiModule } from "../registry";
import SourceVerification from "./SourceVerification";

export const UI: UiModule[] = [{ component_id: "sources.page", adapter_id: "sources.page_adapter", ui_contract_version: "1.0.0", Component: SourceVerification }];
