import { describe, expect, it } from "vitest";
import { newSessionId, type RequestContext } from "@chessonglass/contracts";
import { UciEngine } from "@chessonglass/platform";

const STOCKFISH = process.env["CHESSONGLASS_STOCKFISH"];
const UCI_MOVE = /^[a-h][1-8][a-h][1-8][qrbn]?$/;

function context(positionVersion: number): RequestContext {
  return {
    requestId: `engine-gate-${positionVersion}`,
    sessionId: newSessionId(),
    positionVersion,
    referenceSequence: null
  };
}

/**
 * Required engine gate. It fails closed when no Stockfish executable is
 * configured; it is never skipped. Run with `npm run test:engine`.
 */
describe("stockfish UCI engine integration", () => {
  it("completes the UCI handshake, evaluates positions, finds mate-in-1, and closes cleanly", async () => {
    if (STOCKFISH === undefined || STOCKFISH === "") {
      throw new Error(
        "Stockfish executable missing: set CHESSONGLASS_STOCKFISH to run this required engine gate"
      );
    }

    const engine = await UciEngine.start(STOCKFISH, [], { responseTimeoutMs: 15_000 });
    try {
      const opening = await engine.best({
        fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        context: context(1),
        signal: new AbortController().signal
      });
      expect(opening.uci).toMatch(UCI_MOVE);
      expect(opening.score.cp !== undefined || opening.score.mate !== undefined).toBe(true);

      // Forced back-rank mate-in-1: Re8# (e1e8).
      const mateInOne = await engine.best({
        fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
        context: context(2),
        signal: new AbortController().signal
      });
      expect(mateInOne.uci).toBe("e1e8");
      expect(mateInOne.score.mate).toBe(1);
    } finally {
      await engine.close();
    }

    await expect(
      engine.best({
        fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        context: context(3),
        signal: new AbortController().signal
      })
    ).rejects.toThrow(/closed/i);
  }, 60_000);
});
