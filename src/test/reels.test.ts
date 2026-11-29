import { describe, expect, it } from "vitest";
import {
  REEL_HEIGHT,
  REEL_WIDTH,
  reelCommand,
  validTrim,
  musicCredit,
  musicCatalog,
  type ReelSettings,
} from "@/lib/reels";

const settings: ReelSettings = {
  start: 2,
  end: 7,
  framing: "cover",
  originalVolume: 0.7,
  muteOriginal: false,
  musicVolume: 0.25,
  musicStart: 10,
};
describe("Editor rápido de Reels", () => {
  it("exporta em 9:16 com 1080 × 1920 pixels", () => {
    expect(REEL_WIDTH).toBe(1080);
    expect(REEL_HEIGHT).toBe(1920);
    expect(REEL_WIDTH / REEL_HEIGHT).toBe(9 / 16);
    expect(reelCommand(settings, false, false)).toContain(
      "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1",
    );
  });
  it("corta exatamente entre os segundos selecionados", () => {
    const args = reelCommand(settings, false, false);
    expect(args.slice(0, 4)).toEqual(["-ss", "2", "-i", "input"]);
    expect(args[args.indexOf("-t") + 1]).toBe("5");
    expect(validTrim(2, 7, 10)).toBe(true);
    expect(validTrim(7, 2, 10)).toBe(false);
    expect(validTrim(0, 11, 10)).toBe(false);
    expect(validTrim(NaN, 7, 10)).toBe(false);
  });
  it("adiciona música também a vídeos sem áudio original", () => {
    const args = reelCommand(settings, false, true);
    expect(args.slice(args.indexOf("-stream_loop"), args.indexOf("-stream_loop") + 5)).toEqual([
      "-stream_loop",
      "-1",
      "-ss",
      "10",
      "-i",
    ]);
    expect(args).toContain("[1:a:0]volume=0.25[audio]");
    expect(args).not.toContain("0:a:0");
    expect(reelCommand(settings, true, true)).toContain(
      "[0:a:0]volume=0.7[voice];[1:a:0]volume=0.25[bed];[voice][bed]amix=inputs=2:duration=longest:normalize=0[audio]",
    );
  });
  it("silencia o áudio original sem apagar a música ao mutar", () => {
    const muted = { ...settings, muteOriginal: true };
    expect(reelCommand(muted, true, false)).toContain("-an");
    expect(reelCommand(muted, true, false)).not.toContain("0:a:0");
    expect(reelCommand(muted, true, true)).toContain("[1:a:0]volume=0.25[audio]");
    expect(reelCommand(muted, true, true)).not.toContain("0:a:0");
  });
  it("oferece músicas livres com fonte, autoria e licença identificadas", () => {
    expect(musicCatalog.length).toBeGreaterThanOrEqual(200);
    const cc0Tracks = musicCatalog.filter((track) => track.license === "CC0 1.0");
    expect(cc0Tracks).toHaveLength(200);
    expect(
      cc0Tracks.every((track) =>
        track.asset.url.startsWith(
          "https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/",
        ),
      ),
    ).toBe(true);
    expect(new Set(musicCatalog.map((track) => track.id)).size).toBe(musicCatalog.length);
    for (const track of musicCatalog) {
      expect(track.asset.url).toBeTruthy();
      expect(track.sourceURL).toMatch(/^https:\/\//);
      expect(track.licenseURL).toMatch(/^https:\/\/creativecommons.org\/(licenses|publicdomain)\//);
      const credit = musicCredit(track.id);
      expect(credit).toContain(track.title);
      expect(credit).toContain(track.composer);
      expect(credit).toContain(track.licenseURL);
    }
    expect(musicCredit("custom")).toBe("");
  });
});

describe("Cortes no meio do vídeo", () => {
  it("remove trechos internos e junta os clipes mantidos", () => {
    const args = reelCommand(
      { ...settings, segments: [{ start: 0, end: 3 }, { start: 5, end: 8 }] },
      true,
      false,
    );
    expect(args.slice(0, 2)).toEqual(["-i", "input"]);
    const graph = args[args.indexOf("-filter_complex") + 1] ?? "";
    expect(graph).toContain("trim=start=0:end=3");
    expect(graph).toContain("trim=start=5:end=8");
    expect(graph).toContain("concat=n=2:v=1:a=1");
    expect(args[args.indexOf("-t") + 1]).toBe("6");
  });
});
