import { createHash } from "node:crypto";

export const version = "0.13.0";
export const wheelName = `jbcc-${version}-py3-none-any.whl`;
const url = `https://files.pythonhosted.org/packages/5d/28/9f9338f7ecfb62dd4e89eb01bbd2dc03893539e72fccf43274b992bd2981/${wheelName}`;
const sha256 = "da48d81c5c058d6eec173c17c8f4d0011c391f4ed194ee413b9ea18b8e8ab2a3";

export async function downloadWheel() {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Could not download ${wheelName} from PyPI (HTTP ${response.status})`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (digest !== sha256) throw new Error(`SHA-256 mismatch for ${wheelName}`);
  return bytes;
}
