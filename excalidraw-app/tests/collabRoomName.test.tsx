import {
  act,
  render,
  screen,
  waitFor,
} from "@excalidraw/excalidraw/tests/test-utils";
import { t } from "@excalidraw/excalidraw/i18n";
import { vi } from "vitest";

import ExcalidrawApp from "../App";

const mocks = vi.hoisted(() => ({
  connect: vi.fn(() => ({
    close: () => {},
    on: () => {},
    once: () => {},
    off: () => {},
    emit: () => {},
    io: {
      reconnectionDelay: () => {},
      randomizationFactor: () => {},
      reconnectionDelayMax: () => {},
    },
  })),
}));

vi.mock("../../excalidraw-app/data/firebase.ts", () => ({
  loadFromFirebase: async () => null,
  saveToFirebase: async () => null,
  isSavedToFirebase: () => true,
  loadFilesFromFirebase: async () => ({ loadedFiles: [], erroredFiles: [] }),
  saveFilesToFirebase: async () => ({
    savedFiles: new Map(),
    erroredFiles: new Map(),
  }),
}));

vi.mock("socket.io-client", () => ({ default: mocks.connect }));

describe("opening a collab session", () => {
  beforeEach(() => {
    mocks.connect.mockClear();
  });

  it("does not open a session when the room name is blank", async () => {
    const roomKey = "sTdLvMC_M3V8_vGa3UVRDg";
    const writes: string[] = [];
    const stdout = vi
      .spyOn(process.stdout, "write")
      .mockImplementation((chunk) => {
        writes.push(String(chunk));
        return true;
      });

    try {
      await render(<ExcalidrawApp />);

      let result: unknown;
      await act(async () => {
        result = await window.collab.startCollaboration({
          roomId: "   ",
          roomKey,
        });
      });

      expect(result).toBe(null);
      expect(mocks.connect).not.toHaveBeenCalled();
      expect(window.collab.portal.socket).toBeFalsy();
      expect(window.collab.portal.roomId).toBe(null);
      expect(window.collab.isCollaborating()).toBe(false);

      const entry = writes
        .join("")
        .split("\n")
        .filter(Boolean)
        .map((line) => {
          try {
            return JSON.parse(line) as { code?: string };
          } catch {
            return null;
          }
        })
        .find((item) => item?.code === "ROOM_NAME_REQUIRED");

      expect(entry).toMatchObject({
        service: "collab",
        level: "error",
        code: "ROOM_NAME_REQUIRED",
        operation: "startCollaboration",
      });
      expect(JSON.stringify(entry)).not.toContain(roomKey);

      await waitFor(() => {
        expect(
          screen.getByText(t("alerts.roomNameRequired")),
        ).toBeInTheDocument();
      });
    } finally {
      stdout.mockRestore();
    }
  });
});
