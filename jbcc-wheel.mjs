import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

export const version = "0.16.0";
export const wheelName = `jbcc-${version}-py3-none-any.whl`;
const url = `https://files.pythonhosted.org/packages/de/bf/259b99a02e76f088b50c2b6be50afd223f2baeb1ae1eff4ceb9b09d438e6/${wheelName}`;
const sha256 = "1bbf395b79b31ec2fed197583921524ff22b8afca7246f79b392153d5128804a";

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
