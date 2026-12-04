import Approvals from "../../pages/Approvals";
import type { UiModule } from "../registry";

export const UI: UiModule[] = [{ component_id: "approvals.Approvals", adapter_id: "approvals.inbox_adapter", ui_contract_version: "1.0.0", Component: Approvals }];
