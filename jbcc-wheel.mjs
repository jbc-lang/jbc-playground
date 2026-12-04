import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

export const version = "0.18.0";
export const wheelName = `jbcc-${version}-py3-none-any.whl`;
const url = `https://files.pythonhosted.org/packages/42/a6/0be19a01516fed15645598de148f01a45becaf3151f69bda7353db54a34d/${wheelName}`;
const sha256 = "4fdd7525df1c45db5bcfe0e39152e63b4bea157d637b39c57e8f47e1e7e1dc60";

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
