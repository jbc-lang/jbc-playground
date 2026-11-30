import { createHash } from "node:crypto";

export const version = "0.14.1";
export const wheelName = `jbcc-${version}-py3-none-any.whl`;
const url = `https://files.pythonhosted.org/packages/37/05/db99dd25e31e66fb7e0c5a0167e4f391bbc5f28b3a720595056df133f5b4/${wheelName}`;
const sha256 = "1e7255c08175683736c80265a483cd94c450674af13c130f21fa87e0b7a95fb2";

export async function downloadWheel() {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Could not download ${wheelName} from PyPI (HTTP ${response.status})`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (digest !== sha256) throw new Error(`SHA-256 mismatch for ${wheelName}`);
  return bytes;
}
