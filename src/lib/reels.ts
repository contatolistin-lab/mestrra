import carefree from "@/assets/video/carefree.mp3.asset.json";
import riley from "@/assets/video/life-of-riley.mp3.asset.json";
import monkeys from "@/assets/video/monkeys-spinning.mp3.asset.json";
import wallpaper from "@/assets/video/wallpaper.mp3.asset.json";

export const REEL_WIDTH = 1080;
export const REEL_HEIGHT = 1920;
export const musicCatalog = [
  { id: "carefree", title: "Carefree", mood: "Leve · ukulele", duration: "3:25", asset: carefree, isrc: "USUAN1400037" },
  { id: "riley", title: "Life of Riley", mood: "Alegre · acústica", duration: "3:55", asset: riley, isrc: "USUAN1400054" },
  { id: "monkeys", title: "Monkeys Spinning Monkeys", mood: "Divertida · bastidores", duration: "2:05", asset: monkeys, isrc: "USUAN1400011" },
  { id: "wallpaper", title: "Wallpaper", mood: "Suave · instrumental", duration: "3:40", asset: wallpaper, isrc: "USUAN1100843" },
];

export function musicCredit(id: string): string {
  const track = musicCatalog.find((entry) => entry.id === id);
  return track ? `Música: “${track.title}” — Kevin MacLeod (incompetech.com). CC BY 4.0: https://creativecommons.org/licenses/by/4.0/. Trecho editado para este vídeo.` : "";
}

export type ReelSettings = {
  start: number;
  end: number;
  framing: "cover" | "contain";
  originalVolume: number;
  musicVolume: number;
  musicStart: number;
};

export function validTrim(start: number, end: number, duration: number): boolean {
  return [start, end, duration].every(Number.isFinite) && start >= 0 && end <= duration && end - start >= 0.1;
}

export function reelCommand(settings: ReelSettings, hasOriginalAudio: boolean, hasMusic: boolean): string[] {
  const { start, end, framing, originalVolume, musicVolume, musicStart } = settings;
  const args = ["-ss", String(start), "-i", "input"];
  if (hasMusic) args.push("-stream_loop", "-1", "-ss", String(musicStart), "-i", "music");
  const scale = framing === "cover"
    ? `scale=${REEL_WIDTH}:${REEL_HEIGHT}:force_original_aspect_ratio=increase,crop=${REEL_WIDTH}:${REEL_HEIGHT},setsar=1`
    : `scale=${REEL_WIDTH}:${REEL_HEIGHT}:force_original_aspect_ratio=decrease,pad=${REEL_WIDTH}:${REEL_HEIGHT}:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1`;
  args.push("-map", "0:v:0", "-vf", scale);
  if (hasMusic) {
    const mix = hasOriginalAudio && originalVolume > 0
      ? `[0:a:0]volume=${originalVolume}[voice];[1:a:0]volume=${musicVolume}[bed];[voice][bed]amix=inputs=2:duration=longest:normalize=0[audio]`
      : `[1:a:0]volume=${musicVolume}[audio]`;
    args.push("-filter_complex", mix, "-map", "[audio]");
  } else if (hasOriginalAudio && originalVolume > 0) {
    args.push("-map", "0:a:0", "-af", `volume=${originalVolume}`);
  } else args.push("-an");
  args.push("-t", String(end - start), "-r", "30", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-y", "reel.mp4");
  return args;
}

export async function deliverReelFile(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return; }
    catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}