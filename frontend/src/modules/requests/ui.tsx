import MyRequests from "../../pages/MyRequests";
import type { UiModule } from "../registry";

export const UI: UiModule[] = [{ component_id: "requests.MyRequests", adapter_id: "requests.list_adapter", ui_contract_version: "1.0.0", Component: MyRequests }];
