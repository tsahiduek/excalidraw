import { ExcalidrawError } from "@excalidraw/excalidraw/errors";

import { createLogger } from "./logger";

const logger = createLogger("collab");

/** Stable code for opening a collab session without a room name. */
export const ROOM_NAME_REQUIRED = "ROOM_NAME_REQUIRED";

/**
 * Expected failure when a collab session is opened without a room name.
 * Subclass of {@link ExcalidrawError} so callers can handle it by `code`.
 */
export class RoomNameRequiredError extends ExcalidrawError {
  public readonly code = ROOM_NAME_REQUIRED;

  constructor(
    message = "A room name is required to open a collaboration session.",
  ) {
    super(message);
    this.name = "RoomNameRequiredError";
  }
}

/**
 * Reject a blank collab room name before a session is opened.
 * Logs `code` and the operation name, then throws {@link RoomNameRequiredError}.
 */
export const requireRoomName = (
  name: string,
  operation = "requireRoomName",
) => {
  if (typeof name !== "string" || !name.trim()) {
    logger.error("room name required", {
      code: ROOM_NAME_REQUIRED,
      operation,
    });
    throw new RoomNameRequiredError();
  }
  return name;
};
