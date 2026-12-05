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
 * Engine integration gate. It must be pointed at a Stockfish binary via
 * CHESSONGLASS_STOCKFISH. The job fails closed when no test file or binary is
 * available; it must never be downgraded to describe.skipIf.
 */
export default defineConfig({
  resolve: {
    alias: workspaceAliases
  },
  test: {
    environment: "node",
    include: ["packages/*/test/engine/**/*.engine.test.ts"],
    exclude: ["node_modules/**", "dist/**", "tests/**", "evals/**"],
    testTimeout: 60000
  }
});
