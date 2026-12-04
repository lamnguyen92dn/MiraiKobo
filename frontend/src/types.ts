/** Phiên thực nghiệm đang mở của tài khoản (do người điều phối tạo; điều kiện do máy chủ áp). */
export interface ExperimentSession {
  id: string; kind: "user_study" | "rule_update"; participant_code: string; condition: string;
  task_code: string | null; task_running: boolean; task_started_at: string | null;
}
export interface User { id: string; username: string; full_name: string; unit_id: string; unit_name?: string; roles: string[] }
export interface Issue { code: string; level: string; message: string; field?: string | null; sources?: any[] }
export interface Validation {
  readiness: string; issues: Issue[]; computed: Record<string, any>; rule_set_id: string | null;
  missing_for_submit: string[]; missing_info: string[]; clarification?: string | null; context_hash: string;
}
export interface Req {
  id: string; procedure: string; owner_id: string; status: string; version: number; data: Record<string, any>;
  field_provenance: Record<string, string>; last_validation: Validation | null; validated_version: number | null;
  route: any[] | null; route_step: number; created_via: string; mode: string; code: string | null; submitted_at: string | null;
  owner_name?: string;
}
export interface UiEvent {
  /** OPEN_* (mở + điền bản nháp, loại lệnh do màn hình của module khai báo) | NAVIGATE (chỉ chuyển màn hình). */
  type: string; interaction_id: string; seq: number; draft_id: string | null;
  draft_version: number | null; target_screen: string; screen_id?: string; preparation_status: string | null;
  /** Đường dẫn con trong màn hình (do máy chủ dựng từ mã đã có, ví dụ mã plugin vừa lưu nháp). */
  subpath?: string;
}
export interface CapScreen {
  id: string; ui_key: string; route: string; label: string; procedure?: string | null; open_command?: string | null;
  component_id: string; adapter_id: string; ui_contract_version: string; module_id: string; available: boolean;
}
export interface Caps {
  catalog_revision: string; permission_revision: string; agent_enabled: boolean;
  menu: { screen_id: string; route: string; label: string; icon: string; order: number; group?: string }[];
  screens: CapScreen[]; capabilities: { id: string; title: string; available: boolean; example?: string | null }[];
}
export interface ChatMsg { role: "user" | "assistant" | "system_event"; content: string; meta?: any; id?: number; at?: Date }
