import { createHash } from "node:crypto";

export const version = "0.10.0";
export const wheelName = `jbcc-${version}-py3-none-any.whl`;
const url = `https://files.pythonhosted.org/packages/4a/6a/ef00b70016daa41ee837bc68a91951c1a4237affb1aa562c922899e4d673/${wheelName}`;
const sha256 = "7361c412005b00f98aaf4806cc3d1cb8d26c8e0b6230f652c6e68b04987f7dd6";

export async function downloadWheel() {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Could not download ${wheelName} from PyPI (HTTP ${response.status})`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (digest !== sha256) throw new Error(`SHA-256 mismatch for ${wheelName}`);
  return bytes;
}
