import { createHash } from "node:crypto";

export const version = "0.15.0";
export const wheelName = `jbcc-${version}-py3-none-any.whl`;
const url = `https://files.pythonhosted.org/packages/8f/32/f482dc4324310b4c05c78b4108294d5cb5e86409799b70fbe0dbdd3adbab/${wheelName}`;
const sha256 = "f086278b6f578ec7e65c407ad8728782a0c7c6f8dc7121dba50f5e22ce05a4c0";

export async function downloadWheel() {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Could not download ${wheelName} from PyPI (HTTP ${response.status})`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (digest !== sha256) throw new Error(`SHA-256 mismatch for ${wheelName}`);
  return bytes;
}
