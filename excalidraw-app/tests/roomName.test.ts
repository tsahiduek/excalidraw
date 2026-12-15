import { ExcalidrawError } from "@excalidraw/excalidraw/errors";
import { vi } from "vitest";

import {
  requireRoomName,
  ROOM_NAME_REQUIRED,
  RoomNameRequiredError,
} from "../collab/src/roomName";

const captureLogs = () => {
  const write = vi
    .spyOn(process.stdout, "write")
    .mockImplementation(() => true);
  return () =>
    write.mock.calls
      .map(([chunk]) => String(chunk))
      .join("")
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line) as Record<string, unknown>);
};

describe("requireRoomName", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns a room name that is present", () => {
    expect(requireRoomName("room-1", "startCollaboration")).toBe("room-1");
  });

  it.each(["", "   ", "\n\t"])(
    "rejects a blank room name (%j) with a coded error",
    (name) => {
      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});
      const consoleLog = vi.spyOn(console, "log").mockImplementation(() => {});
      const consoleWarn = vi
        .spyOn(console, "warn")
        .mockImplementation(() => {});
      const entries = captureLogs();

      let thrown: unknown;
      try {
        requireRoomName(name, "startCollaboration");
      } catch (error) {
        thrown = error;
      }

      expect(thrown).toBeInstanceOf(ExcalidrawError);
      expect(thrown).toBeInstanceOf(RoomNameRequiredError);
      expect((thrown as RoomNameRequiredError).code).toBe(ROOM_NAME_REQUIRED);
      expect((thrown as RoomNameRequiredError).message).toBe(
        "A room name is required to open a collaboration session.",
      );
      expect(entries()).toEqual([
        expect.objectContaining({
          service: "collab",
          level: "error",
          message: "room name required",
          code: ROOM_NAME_REQUIRED,
          operation: "startCollaboration",
        }),
      ]);
      expect(JSON.stringify(entries())).not.toMatch(/roomKey|secret|token/i);
      expect(consoleError).not.toHaveBeenCalled();
      expect(consoleLog).not.toHaveBeenCalled();
      expect(consoleWarn).not.toHaveBeenCalled();
    },
  );
});
