import Expert from "../../pages/Expert";
import Provisioning from "../../pages/Provisioning";
import Research from "../../pages/Research";
import type { UiModule } from "../registry";

export const UI: UiModule[] = [
  { component_id: "rules.page", adapter_id: "rules.page_adapter", ui_contract_version: "1.0.0", Component: Expert },
  { component_id: "research.page", adapter_id: "research.page_adapter", ui_contract_version: "1.0.0", Component: Research },
  { component_id: "provisioning.page", adapter_id: "provisioning.page_adapter", ui_contract_version: "1.0.0", Component: Provisioning },
];
