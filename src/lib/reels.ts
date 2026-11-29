import carefree from "@/assets/video/carefree.mp3.asset.json";
import riley from "@/assets/video/life-of-riley.mp3.asset.json";
import monkeys from "@/assets/video/monkeys-spinning.mp3.asset.json";
import wallpaper from "@/assets/video/wallpaper.mp3.asset.json";

import { soundSafariCatalog } from "./reel-music-catalog";

export const REEL_WIDTH = 1080;
export const REEL_HEIGHT = 1920;

export type ReelMusicTrack = {
  id: string;
  title: string;
  mood: string;
  duration: string;
  asset: { url: string };
  composer: string;
  sourceName: string;
  sourceURL: string;
  license: string;
  licenseURL: string;
};

const featuredCatalog: ReelMusicTrack[] = [
  {
    id: "carefree",
    title: "Carefree",
    mood: "Leve · ukulele",
    duration: "3:25",
    asset: carefree,
    composer: "Kevin MacLeod",
    sourceName: "incompetech.com",
    sourceURL: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400037",
    license: "CC BY 4.0",
    licenseURL: "https://creativecommons.org/licenses/by/4.0/",
  },
  {
    id: "riley",
    title: "Life of Riley",
    mood: "Alegre · acústica",
    duration: "3:55",
    asset: riley,
    composer: "Kevin MacLeod",
    sourceName: "incompetech.com",
    sourceURL: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400054",
    license: "CC BY 4.0",
    licenseURL: "https://creativecommons.org/licenses/by/4.0/",
  },
  {
    id: "monkeys",
    title: "Monkeys Spinning Monkeys",
    mood: "Divertida · bastidores",
    duration: "2:05",
    asset: monkeys,
    composer: "Kevin MacLeod",
    sourceName: "incompetech.com",
    sourceURL: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400011",
    license: "CC BY 4.0",
    licenseURL: "https://creativecommons.org/licenses/by/4.0/",
  },
  {
    id: "wallpaper",
    title: "Wallpaper",
    mood: "Suave · instrumental",
    duration: "3:40",
    asset: wallpaper,
    composer: "Kevin MacLeod",
    sourceName: "incompetech.com",
    sourceURL: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100843",
    license: "CC BY 4.0",
    licenseURL: "https://creativecommons.org/licenses/by/4.0/",
  },
  {
    id: "consort-brass",
    title: "Consort for Brass",
    mood: "Solene · metais",
    duration: "0:51",
    asset: {
      url: "https://upload.wikimedia.org/wikipedia/commons/4/4a/Consort_for_Brass_%28ISRC_USUAN1100681%29.mp3",
    },
    composer: "Kevin MacLeod",
    sourceName: "Wikimedia Commons",
    sourceURL: "https://commons.wikimedia.org/wiki/File:Consort_for_Brass_(ISRC_USUAN1100681).mp3",
    license: "CC BY 3.0",
    licenseURL: "https://creativecommons.org/licenses/by/3.0/",
  },
  {
    id: "the-rule",
    title: "The Rule",
    mood: "Épica · fanfarra",
    duration: "0:57",
    asset: {
      url: "https://upload.wikimedia.org/wikipedia/commons/0/06/The_Rule_%28ISRC_USUAN1100465%29.mp3",
    },
    composer: "Kevin MacLeod",
    sourceName: "Wikimedia Commons",
    sourceURL: "https://commons.wikimedia.org/wiki/File:The_Rule_(ISRC_USUAN1100465).mp3",
    license: "CC BY 3.0",
    licenseURL: "https://creativecommons.org/licenses/by/3.0/",
  },
  {
    id: "lift-motif",
    title: "Lift Motif",
    mood: "Leve · valsa",
    duration: "0:44",
    asset: {
      url: "https://upload.wikimedia.org/wikipedia/commons/6/64/Lift_Motif_%28ISRC_USUAN1100176%29.mp3",
    },
    composer: "Kevin MacLeod",
    sourceName: "Wikimedia Commons",
    sourceURL: "https://commons.wikimedia.org/wiki/File:Lift_Motif_(ISRC_USUAN1100176).mp3",
    license: "CC BY 3.0",
    licenseURL: "https://creativecommons.org/licenses/by/3.0/",
  },
  {
    id: "ghost-dance",
    title: "Ghost Dance",
    mood: "Misteriosa · cinematográfica",
    duration: "1:13",
    asset: {
      url: "https://upload.wikimedia.org/wikipedia/commons/3/34/Ghost_Dance_%28ISRC_USUAN1100573%29.mp3",
    },
    composer: "Kevin MacLeod",
    sourceName: "Wikimedia Commons",
    sourceURL: "https://commons.wikimedia.org/wiki/File:Ghost_Dance_(ISRC_USUAN1100573).mp3",
    license: "CC BY 3.0",
    licenseURL: "https://creativecommons.org/licenses/by/3.0/",
  },
  {
    id: "tiny-fugue",
    title: "Tiny Fugue",
    mood: "Intensa · piano",
    duration: "0:41",
    asset: {
      url: "https://upload.wikimedia.org/wikipedia/commons/d/d0/Tiny_Fugue_%28ISRC_USUAN1100415%29.mp3",
    },
    composer: "Kevin MacLeod",
    sourceName: "Wikimedia Commons",
    sourceURL: "https://commons.wikimedia.org/wiki/File:Tiny_Fugue_(ISRC_USUAN1100415).mp3",
    license: "CC BY 3.0",
    licenseURL: "https://creativecommons.org/licenses/by/3.0/",
  },
  {
    id: "trio-classico",
    title: "Trio for Piano Violin and Viola",
    mood: "Delicada · clássica",
    duration: "1:25",
    asset: {
      url: "https://upload.wikimedia.org/wikipedia/commons/6/6e/Trio_for_Piano_Violin_and_Viola_%28ISRC_USUAN1100460%29.mp3",
    },
    composer: "Kevin MacLeod",
    sourceName: "Wikimedia Commons",
    sourceURL:
      "https://commons.wikimedia.org/wiki/File:Trio_for_Piano_Violin_and_Viola_(ISRC_USUAN1100460).mp3",
    license: "CC BY 3.0",
    licenseURL: "https://creativecommons.org/licenses/by/3.0/",
  },
  {
    id: "agnus-dei",
    title: "Agnus Dei X",
    mood: "Mística · épica",
    duration: "1:31",
    asset: {
      url: "https://upload.wikimedia.org/wikipedia/commons/d/d0/Agnus_Dei_X_%28ISRC_USUAN1100679%29.mp3",
    },
    composer: "Kevin MacLeod",
    sourceName: "Wikimedia Commons",
    sourceURL: "https://commons.wikimedia.org/wiki/File:Agnus_Dei_X_(ISRC_USUAN1100679).mp3",
    license: "CC BY 3.0",
    licenseURL: "https://creativecommons.org/licenses/by/3.0/",
  },
  {
    id: "fur-elise",
    title: "Fur Elise",
    mood: "Clássica · piano",
    duration: "2:13",
    asset: {
      url: "https://upload.wikimedia.org/wikipedia/commons/3/3e/Audionautix-com-ccby-furelise.mp3",
    },
    composer: "Jason Shaw",
    sourceName: "audionautix.com",
    sourceURL: "https://commons.wikimedia.org/wiki/File:Audionautix-com-ccby-furelise.mp3",
    license: "CC BY 3.0",
    licenseURL: "https://creativecommons.org/licenses/by/3.0/",
  },
];

export const musicCatalog: ReelMusicTrack[] = [...featuredCatalog, ...soundSafariCatalog];

export function musicCredit(id: string): string {
  const track = musicCatalog.find((entry) => entry.id === id);
  return track
    ? `Música: “${track.title}” — ${track.composer} (${track.sourceName}). ${track.license}: ${track.licenseURL}. Trecho editado para este vídeo.`
    : "";
}

export type ReelSettings = {
  start: number;
  end: number;
  framing: "cover" | "contain";
  originalVolume: number;
  muteOriginal: boolean;
  musicVolume: number;
  musicStart: number;
  /** Kept clips in source time, in order. Omitted = single clip from start to end. */
  segments?: { start: number; end: number }[];
};

export function reelSegments(settings: ReelSettings) {
  return settings.segments?.length
    ? settings.segments
    : [{ start: settings.start, end: settings.end }];
}

export function reelDuration(settings: ReelSettings): number {
  return reelSegments(settings).reduce((sum, seg) => sum + (seg.end - seg.start), 0);
}

export function validTrim(start: number, end: number, duration: number): boolean {
  return (
    [start, end, duration].every(Number.isFinite) &&
    start >= 0 &&
    end <= duration &&
    end - start >= 0.1
  );
}

export function reelCommand(
  settings: ReelSettings,
  hasOriginalAudio: boolean,
  hasMusic: boolean,
): string[] {
  const { framing, originalVolume, muteOriginal, musicVolume, musicStart } = settings;
  const segs = reelSegments(settings);
  const first = segs[0] ?? { start: settings.start, end: settings.end };
  const multi = segs.length > 1;
  const start = first.start;
  const total = reelDuration(settings);
  const voiceVolume = muteOriginal ? 0 : originalVolume;
  const args = multi ? ["-i", "input"] : ["-ss", String(start), "-i", "input"];
  if (hasMusic) args.push("-stream_loop", "-1", "-ss", String(musicStart), "-i", "music");
  const scale =
    framing === "cover"
      ? `scale=${REEL_WIDTH}:${REEL_HEIGHT}:force_original_aspect_ratio=increase,crop=${REEL_WIDTH}:${REEL_HEIGHT},setsar=1`
      : `scale=${REEL_WIDTH}:${REEL_HEIGHT}:force_original_aspect_ratio=decrease,pad=${REEL_WIDTH}:${REEL_HEIGHT}:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1`;
  if (multi) {
    const voice = hasOriginalAudio && voiceVolume > 0;
    const parts: string[] = [];
    segs.forEach((seg, i) => {
      parts.push(`[0:v:0]trim=start=${seg.start}:end=${seg.end},setpts=PTS-STARTPTS[v${i}]`);
      if (voice)
        parts.push(`[0:a:0]atrim=start=${seg.start}:end=${seg.end},asetpts=PTS-STARTPTS[a${i}]`);
    });
    const inputs = segs.map((_, i) => `[v${i}]` + (voice ? `[a${i}]` : "")).join("");
    parts.push(`${inputs}concat=n=${segs.length}:v=1:a=${voice ? 1 : 0}[cv]${voice ? "[ca]" : ""}`);
    parts.push(`[cv]${scale}[vout]`);
    let audio = "";
    if (voice && hasMusic)
      parts.push(
        `[ca]volume=${voiceVolume}[voice];[1:a:0]volume=${musicVolume}[bed];[voice][bed]amix=inputs=2:duration=first:normalize=0[audio]`,
      );
    else if (voice) parts.push(`[ca]volume=${voiceVolume}[audio]`);
    else if (hasMusic) parts.push(`[1:a:0]volume=${musicVolume}[audio]`);
    if (voice || hasMusic) audio = "[audio]";
    args.push("-filter_complex", parts.join(";"), "-map", "[vout]");
    if (audio) args.push("-map", audio);
    else args.push("-an");
  } else {
  args.push("-map", "0:v:0", "-vf", scale);
  if (hasMusic) {
    const mix =
      hasOriginalAudio && voiceVolume > 0
        ? `[0:a:0]volume=${voiceVolume}[voice];[1:a:0]volume=${musicVolume}[bed];[voice][bed]amix=inputs=2:duration=longest:normalize=0[audio]`
        : `[1:a:0]volume=${musicVolume}[audio]`;
    args.push("-filter_complex", mix, "-map", "[audio]");
  } else if (hasOriginalAudio && voiceVolume > 0) {
    args.push("-map", "0:a:0", "-af", `volume=${voiceVolume}`);
  } else args.push("-an");
  }
  args.push(
    "-t",
    String(total),
    "-r",
    "30",
    "-c:v",
    "libx264",
    "-preset",
    "ultrafast",
    "-crf",
    "23",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    "-movflags",
    "+faststart",
    "-y",
    "reel.mp4",
  );
  return args;
}

export async function deliverReelFile(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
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
