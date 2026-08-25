import { mkdirSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(root, "release"), { recursive: true });
mkdirSync(join(root, "public/addons"), { recursive: true });
const dest = join(root, "release/KeystoneCommandBridge.zip");
execFileSync("python3", [
  "-c",
  `
import zipfile, pathlib
root = pathlib.Path(${JSON.stringify(root)})
src = root / "addon" / "KeystoneCommandBridge"
dest = pathlib.Path(${JSON.stringify(dest)})
with zipfile.ZipFile(dest, "w", zipfile.ZIP_DEFLATED) as z:
    for p in src.iterdir():
        if p.is_file():
            z.write(p, arcname=f"KeystoneCommandBridge/{p.name}")
with zipfile.ZipFile(dest) as z:
    names = z.namelist()
    assert any(n.endswith("KeystoneCommandBridge.toc") for n in names)
    assert all(n.startswith("KeystoneCommandBridge/") for n in names)
    print("zip entries", names)
`,
]);
copyFileSync(dest, join(root, "public/addons/KeystoneCommandBridge.zip"));
writeFileSync(join(root, "release/addon-package.txt"), `packaged ${new Date().toISOString()}\n`);
console.log("addon:package PASS", dest);
