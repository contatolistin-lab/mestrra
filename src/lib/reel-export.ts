import core from "@/assets/video/reels-core.js.asset.json";
import wasm from "@/assets/video/reels-core.wasm.asset.json";
import workerURL from "@ffmpeg/ffmpeg/worker?worker&url";
import { reelCommand, reelDuration, type ReelSettings } from "@/lib/reels";

// Imported only from the editor's export action; all processing stays on the device.
export async function exportReel(
  video: File,
  music: File | string | null,
  settings: ReelSettings,
  signal: AbortSignal,
  onProgress: (value: number, label: string) => void,
): Promise<Blob> {
  const { FFmpeg } = await import("@ffmpeg/ffmpeg");
  const ffmpeg = new FFmpeg();
  const urls: string[] = [];
  const stop = () => ffmpeg.terminate();
  signal.addEventListener("abort", stop, { once: true });
  const assetBlob = async (url: string, type: string) => {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error("Não foi possível carregar os recursos de exportação.");
    const blobURL = URL.createObjectURL(new Blob([await response.arrayBuffer()], { type }));
    urls.push(blobURL);
    return blobURL;
  };
  try {
    signal.throwIfAborted();
    onProgress(0, "Preparando exportação…");
    const [coreURL, wasmURL] = await Promise.all([
      assetBlob(core.url, "text/javascript"),
      assetBlob(wasm.url, "application/wasm"),
    ]);
    signal.throwIfAborted();
    await ffmpeg.load({ coreURL, wasmURL, classWorkerURL: workerURL });
    await ffmpeg.writeFile("input", new Uint8Array(await video.arrayBuffer()));
    if (music) {
      const bytes =
        typeof music === "string"
          ? await fetch(music, { signal }).then(async (r) => {
              if (!r.ok) throw new Error("Não foi possível carregar a música.");
              return r.arrayBuffer();
            })
          : await music.arrayBuffer();
      await ffmpeg.writeFile("music-source", new Uint8Array(bytes));
      const wavCode = await ffmpeg.exec([
        "-v",
        "error",
        "-i",
        "music-source",
        "-ar",
        "44100",
        "-ac",
        "2",
        "-c:a",
        "pcm_s16le",
        "-f",
        "wav",
        "music",
      ]);
      if (wavCode !== 0) throw new Error("Não foi possível preparar a música para exportação.");
    }
    const probeCode = await ffmpeg.ffprobe([
      "-v",
      "error",
      "-show_streams",
      "-of",
      "json",
      "-o",
      "probe.json",
      "input",
    ]);
    if (probeCode !== 0) throw new Error("Vídeo não reconhecido. Tente um arquivo MP4 ou MOV.");
    const probe = await ffmpeg.readFile("probe.json", "utf8");
    if (typeof probe !== "string") throw new Error("Não foi possível ler o vídeo.");
    const metadata = JSON.parse(probe) as { streams?: { codec_type?: string }[] };
    const hasAudio = metadata.streams?.some((s) => s.codec_type === "audio") ?? false;
    ffmpeg.on("progress", ({ time }) =>
      onProgress(
        Math.min(
          99,
          Math.max(0, Math.round((time / 1_000_000 / reelDuration(settings)) * 100)),
        ),
        "Exportando MP4…",
      ),
    );
    onProgress(0, "Exportando MP4…");
    const code = await ffmpeg.exec(reelCommand(settings, hasAudio, !!music));
    if (code !== 0)
      throw new Error("Não foi possível exportar. Tente um trecho menor ou um vídeo MP4.");
    signal.throwIfAborted();
    const data = await ffmpeg.readFile("reel.mp4");
    if (typeof data === "string" || data.byteLength === 0)
      throw new Error("O vídeo exportado está vazio.");
    onProgress(100, "Vídeo pronto");
    return new Blob([new Uint8Array(data)], { type: "video/mp4" });
  } finally {
    signal.removeEventListener("abort", stop);
    ffmpeg.terminate();
    urls.forEach((url) => URL.revokeObjectURL(url));
  }
}
