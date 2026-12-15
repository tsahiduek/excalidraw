export type LogLevel = "info" | "warn" | "error";

export type LogContext = Record<string, string | number | boolean | undefined>;

type Stdout = { write: (chunk: string) => void };

/**
 * Structured logger for the collab service (`createLogger` / `info|warn|error`).
 * One JSON object per line on stdout when the runtime provides it. No console.*.
 */
const writeLine = (line: string) => {
  const stdout = (globalThis as { process?: { stdout?: Stdout } }).process
    ?.stdout;
  if (typeof stdout?.write === "function") {
    stdout.write(line);
  }
};

export function createLogger(service: string) {
  function write(level: LogLevel, message: string, context: LogContext = {}) {
    const entry = {
      ts: new Date().toISOString(),
      service,
      level,
      message,
      ...context,
    };
    writeLine(`${JSON.stringify(entry)}\n`);
  }

  return {
    info: (message: string, context?: LogContext) =>
      write("info", message, context),
    warn: (message: string, context?: LogContext) =>
      write("warn", message, context),
    error: (message: string, context?: LogContext) =>
      write("error", message, context),
  };
}
