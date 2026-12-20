import { readdir } from "node:fs/promises";
export async function certificates() {
  const files = (await readdir("public/certificates", { withFileTypes: true }))
    .filter((f) => f.isFile() && /\.(png|jpe?g|webp|avif|pdf)$/i.test(f.name))
    .map((f) => f.name)
    .sort();
  return files;
}
