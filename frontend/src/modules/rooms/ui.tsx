import type { UiModule } from "../registry";
import RoomBookingForm from "./RoomBookingForm";

export const UI: UiModule[] = [{ component_id: "rooms.RoomBookingForm", adapter_id: "rooms.form_adapter", ui_contract_version: "1.0.0", Component: RoomBookingForm }];
