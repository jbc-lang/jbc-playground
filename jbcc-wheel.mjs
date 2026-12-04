import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

export const version = "0.17.0";
export const wheelName = `jbcc-${version}-py3-none-any.whl`;
const url = `https://files.pythonhosted.org/packages/36/bf/5f2d09057b1686fccffec4d7e4a9c7f20b92702c965c1b8e9cdbdd723384/${wheelName}`;
const sha256 = "889de29bff8cc73c362b427bd5fc5df21d1c3ee3097f16f3b4205155f1de74ec";

// JBCC_WHEEL_FILE names a locally built wheel of the same version, to try a
// jbcc change in the playground before its release.
export async function downloadWheel() {
  if (process.env.JBCC_WHEEL_FILE) return new Uint8Array(await readFile(process.env.JBCC_WHEEL_FILE));
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Could not download ${wheelName} from PyPI (HTTP ${response.status})`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (digest !== sha256) throw new Error(`SHA-256 mismatch for ${wheelName}`);
  return bytes;
}
