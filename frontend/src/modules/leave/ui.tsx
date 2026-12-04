import LeaveForm from "../../pages/LeaveForm";
import type { UiModule } from "../registry";

export const UI: UiModule[] = [{ component_id: "leave.LeaveForm", adapter_id: "leave.form_adapter", ui_contract_version: "1.0.0", Component: LeaveForm }];
