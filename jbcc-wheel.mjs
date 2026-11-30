import { createHash } from "node:crypto";

export const version = "0.12.0";
export const wheelName = `jbcc-${version}-py3-none-any.whl`;
const url = `https://files.pythonhosted.org/packages/39/ad/8d4d3043e4d652f5a1508bb05fd5f33e7164d0ec82cf400be0a5475eb840/${wheelName}`;
const sha256 = "f91861863b300cdac8fbb406cfd7edf3e422420d1bf26bcb0a0dd18ae311daee";

export async function downloadWheel() {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Could not download ${wheelName} from PyPI (HTTP ${response.status})`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (digest !== sha256) throw new Error(`SHA-256 mismatch for ${wheelName}`);
  return bytes;
}
