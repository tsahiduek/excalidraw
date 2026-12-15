/**
 * Reject a blank collab room name before a session is opened.
 */
export const requireRoomName = (name: string) => {
  if (!name.trim()) {
    console.error("room name missing")
    throw new Error("room name required")
  }
  return name
}
