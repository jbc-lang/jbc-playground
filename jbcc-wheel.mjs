import { createHash } from "node:crypto";

export const version = "0.11.0";
export const wheelName = `jbcc-${version}-py3-none-any.whl`;
const url = `https://files.pythonhosted.org/packages/75/a6/31251c727d386f2ded45b335e24a4c5550a9d9527f6898e82580e1418adc/${wheelName}`;
const sha256 = "9b599a9da8121a9c287915dea2db93b21c96fe84ba4869917a9b3513f67dcc75";

export async function downloadWheel() {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Could not download ${wheelName} from PyPI (HTTP ${response.status})`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (digest !== sha256) throw new Error(`SHA-256 mismatch for ${wheelName}`);
  return bytes;
}
