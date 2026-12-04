type RunRequest = {
  wasm: Uint8Array<ArrayBuffer>;
  stdin: string;
  args: string[];
  seconds: number;
  terminal?: { columns: number; rows: number };
};
type RunEvent =
  | { type: "stdout" | "stderr"; text: string }
  | { type: "exit"; status: number }
  | { type: "error"; message: string };

declare const wasiWorkerSource: string;

function connect(event: MessageEvent<RunRequest>) {
  // Static serving also exposes runner.html as a standalone document.
  if (
    window.origin !== "null" ||
    event.source !== parent ||
    event.origin !== new URL(document.baseURI).origin ||
    event.ports.length !== 1
  ) return;
  window.removeEventListener("message", connect);
  const port = event.ports[0];
  let worker: Worker;
  let timer: number;
  let url: string;
  function finish(message?: RunEvent) {
    if (message) port.postMessage(message);
    worker?.terminate();
    window.clearTimeout(timer);
    if (url) URL.revokeObjectURL(url);
    port.close();
  }
  try {
    const { wasm, stdin, args, seconds, terminal } = event.data;
    if (!Array.isArray(args) || !args.every((arg) => typeof arg === "string")) throw new Error();
    if (!Number.isInteger(seconds) || seconds < 1 || seconds > 300) throw new Error();
    url = URL.createObjectURL(new Blob([wasiWorkerSource], { type: "text/javascript" }));
    worker = new Worker(url);
    worker.onmessage = ({ data }: MessageEvent<RunEvent>) => {
      if (data.type === "exit" || data.type === "error") finish(data);
      else port.postMessage(data);
    };
    worker.onerror = () => finish({ type: "error", message: "Unable to start the Wasm worker" });
    port.onmessage = () => finish();
    const limit = `Run exceeded ${seconds} second${seconds === 1 ? "" : "s"}`;
    timer = window.setTimeout(() => finish({ type: "error", message: limit }), seconds * 1000);
    worker.postMessage({ wasm, stdin, args, terminal }, [wasm.buffer]);
  } catch {
    finish({ type: "error", message: "Unable to start the Wasm worker" });
  }
}

window.addEventListener("message", connect);
