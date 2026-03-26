
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const clientDir = path.join(root, "build", "client");
const publicDir = path.join(root, "public");

if (!existsSync(clientDir)) {
  console.error("gitlab-pages-postbuild: build/client not found. Run 'react-router build' first.");
  process.exit(1);
}

function copyRecursive(src, dest) {
  const stat = statSync(src);
  if (stat.isDirectory()) {
    if (!existsSync(dest)) mkdirSync(dest, { recursive: true });
    for (const name of readdirSync(src)) {
      copyRecursive(path.join(src, name), path.join(dest, name));
    }
  } else {
    const destDir = path.dirname(dest);
    if (!existsSync(destDir)) mkdirSync(destDir, { recursive: true });
    copyFileSync(src, dest);
  }
}

console.log("Copying build/client to public...");
copyRecursive(clientDir, publicDir);

const redirectsPath = path.join(publicDir, "_redirects");
writeFileSync(redirectsPath, "/* /index.html 200\n", "utf8");
console.log("Wrote public/_redirects");

const indexPath = path.join(publicDir, "index.html");
const notFoundPath = path.join(publicDir, "404.html");
if (existsSync(indexPath)) {
  copyFileSync(indexPath, notFoundPath);
  console.log("Wrote public/404.html");
}

console.log("GitLab Pages postbuild done.");
