export interface ActionResult {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
  id?: string;
}

export const initialResult: ActionResult = { ok: false, message: "" };
