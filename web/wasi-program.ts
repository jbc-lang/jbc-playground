import { ConsoleStdout, File, OpenFile, WASI } from "@bjorn3/browser_wasi_shim";

const outputLimit = Symbol("output limit");
const permittedImports = [
  "args_get", "args_sizes_get", "environ_get", "environ_sizes_get",
  "clock_time_get", "clock_res_get", "random_get", "proc_exit", "sched_yield",
  "fd_read", "fd_write", "fd_seek", "fd_close", "fd_fdstat_get", "fd_filestat_get",
  "fd_prestat_get", "fd_prestat_dir_name",
  // SLEEP, MSLEEP and RQM: the shim waits out a clock subscription.
  "poll_oneoff",
];
// A terminal run has no output limit; it is paced like a serial line, so
// that a program printing in a loop cannot flood the page before its time
// limit ends it. A burst passes unpaced, so that a whole 80 by 24 screen
// arrives at once and is not drawn half new and half old.
const terminalBytesPerMillisecond = 256;
const terminalBurstMilliseconds = 20;

type Request = {
  wasm: Uint8Array<ArrayBuffer>;
  stdin: string;
  args: string[];
  terminal?: { columns: number; rows: number };
};

self.onmessage = async ({ data }: MessageEvent<Request>) => {
  let remaining = 64 * 1024;
  let due = 0;
  const streams = {
    stdout: new TextDecoder(),
    stderr: new TextDecoder(),
  };
  function emit(type: keyof typeof streams, bytes?: Uint8Array) {
    const text = streams[type].decode(bytes, { stream: bytes !== undefined });
    if (text) self.postMessage({ type, text });
  }
  function sink(type: keyof typeof streams) {
    return new ConsoleStdout((bytes) => {
      if (data.terminal) {
        emit(type, bytes);
        due = Math.max(due, performance.now()) + bytes.length / terminalBytesPerMillisecond;
        while (performance.now() < due - terminalBurstMilliseconds);
        return;
      }
      emit(type, bytes.subarray(0, remaining));
      remaining -= bytes.length;
      if (remaining < 0) throw outputLimit;
    });
  }
  // The cursor codes of @(col, row) are vt100's; SYSTEM(2) and SYSTEM(3)
  // read the size.
  const environment = data.terminal
    ? [`COLUMNS=${data.terminal.columns}`, `LINES=${data.terminal.rows}`, "TERM=vt100"]
    : [];
  const wasi = new WASI(["program", ...data.args], environment, [
    new OpenFile(new File(new TextEncoder().encode(data.stdin), { readonly: true })),
    sink("stdout"),
    sink("stderr"),
  ]);
  try {
    const imports = Object.fromEntries(permittedImports.map((name) => [name, wasi.wasiImport[name]]));
    const { instance } = await WebAssembly.instantiate(data.wasm, { wasi_snapshot_preview1: imports });
    const status = wasi.start(instance as Parameters<WASI["start"]>[0]);
    emit("stdout");
    emit("stderr");
    self.postMessage({ type: "exit", status });
  } catch (error) {
    emit("stdout");
    emit("stderr");
    self.postMessage({
      type: "error",
      message: error === outputLimit ? "Program output exceeded 64 KiB" : String(error),
    });
  }
};
