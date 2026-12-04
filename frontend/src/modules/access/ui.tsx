import AccessForm from "../../pages/AccessForm";
import type { UiModule } from "../registry";

export const UI: UiModule[] = [{ component_id: "access.AccessForm", adapter_id: "access.form_adapter", ui_contract_version: "1.0.0", Component: AccessForm }];
