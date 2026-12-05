import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL(".", import.meta.url));

const workspaceAliases = {
  "@chessonglass/contracts": resolve(root, "packages/contracts/src/index.ts"),
  "@chessonglass/platform": resolve(root, "packages/platform/src/index.ts"),
  "@chessonglass/chess": resolve(root, "packages/chess/src/index.ts"),
  "@chessonglass/perception": resolve(root, "packages/perception/src/index.ts"),
  "@chessonglass/game": resolve(root, "packages/game/src/index.ts")
};

/**
 * Native integration gate. These tests need an FFmpeg executable configured via
 * CHESSONGLASS_FFMPEG (with ffprobe alongside it) and fail closed when missing;
 * they are never silently skipped and never run in the default unit suite.
 */
export default defineConfig({
  resolve: {
    alias: workspaceAliases
  },
  test: {
    environment: "node",
    include: ["packages/*/test/native/**/*.integration.test.ts"],
    exclude: ["node_modules/**", "dist/**", "tests/**", "evals/**"],
    testTimeout: 120_000
  }
});
