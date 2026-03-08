#!/usr/bin/env deno run --allow-read --allow-write --allow-net

/**
 * Bundle client files using esbuild for Deno
 * Run: deno run --allow-read --allow-write --allow-net bundle.ts
 */

import * as esbuild from "https://deno.land/x/esbuild@v0.21.5/mod.js";
import { denoPlugins } from "jsr:@luca/esbuild-deno-loader@^0.10.3";

try {
  const result = await esbuild.build({
    plugins: [...denoPlugins()],
    entryPoints: ["./main.ts"],
    outdir: "./dist",
    bundle: true,
    minify: true,
    format: "esm",
    sourcemap: "linked",
    splitting: true,
    treeShaking: true,
  });

  console.log("✅ Bundle created successfully!");
  console.log(result);

  esbuild.stop();
} catch (error) {
  console.error("❌ Bundle failed:", error);
  esbuild.stop();
  Deno.exit(1);
}
