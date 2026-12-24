import fs from "node:fs";
import { build } from "esbuild";

const output = "managed/maintenance.cjs";
const notices = ["yaml", "fflate"].map(name => fs.readFileSync(`node_modules/${name}/LICENSE`, "utf8").trim());
const result = await build({ banner: { js: "/*\n" + notices.join("\n\n") + "\n*/" }, entryPoints: ["src/maintenance/runner.ts"], write: false, bundle: true, platform: "node", format: "cjs", target: "node20" });
const bytes = result.outputFiles[0]!.contents;
if (process.argv.includes("--check")) {
  if (!fs.readFileSync(output).equals(bytes)) throw new Error("stale managed runner");
} else {
  fs.mkdirSync("managed", { recursive: true });
  fs.writeFileSync(output, bytes);
}
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/maintenance.cjs", bytes);
