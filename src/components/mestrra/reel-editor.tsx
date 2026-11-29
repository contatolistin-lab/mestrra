import { useEffect, useRef, useState } from "react";
import {
  Copy,
  Download,
  Film,
  Music2,
  Pause,
  Play,
  Scissors,
  Trash2,
  Undo2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { money, type ContentInput } from "@/lib/mestrra";
import { marketingPrice } from "@/lib/marketing-tools";
import {
  deliverReelFile,
  musicCatalog,
  musicCredit,
  validTrim,
  type ReelSettings,
} from "@/lib/reels";
import { toast } from "sonner";

function useFileURL(file: Blob | null) {
  const [url, setURL] = useState("");
  useEffect(() => {
    if (!file) {
      setURL("");
      return;
    }
    const next = URL.createObjectURL(file);
    setURL(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url;
}

function captionFor(content: ContentInput) {
  if (content.name === "seu produto ou serviço") return "";
  const price = marketingPrice(content);
  return `${content.name}${content.main_benefit ? `: ${content.main_benefit}` : ""}.${price > 0 ? `\n\n${money(price)}.` : ""}\n\nMe chame para saber mais e fazer seu pedido.`;
}

export function ReelEditor({
  content,
  onCopy,
}: {
  content: ContentInput;
  onCopy: (text: string) => Promise<void>;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [musicId, setMusicId] = useState("none");
  const [duration, setDuration] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [splits, setSplits] = useState<number[]>([]);
  const [deleted, setDeleted] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [framing, setFraming] = useState<ReelSettings["framing"]>("cover");
  const [originalVolume, setOriginalVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.25);
  const [musicStart, setMusicStart] = useState(0);
  const [caption, setCaption] = useState(() => captionFor(content));
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Blob | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const audioUploadRef = useRef<HTMLInputElement>(null);
  const controller = useRef<AbortController | null>(null);
  const sourceURL = useFileURL(file);
  const customAudioURL = useFileURL(audioFile);
  const resultURL = useFileURL(result);
  const track = musicCatalog.find((entry) => entry.id === musicId);
  const audioURL = musicId === "custom" ? customAudioURL : track?.asset.url || "";
  const fullCaption = [caption.trim(), musicCredit(musicId)].filter(Boolean).join("\n\n");
  const bounds = [start, ...splits.filter((p) => p > start + 0.05 && p < end - 0.05), end];
  const clips = bounds.slice(1).map((clipEnd, i) => {
    const clipStart = bounds[i] ?? start;
    return {
      start: clipStart,
      end: clipEnd,
      removed: deleted.some((d) => d > clipStart && d < clipEnd),
    };
  });
  const kept = clips.filter((c) => !c.removed);
  const segments = kept.map(({ start: s, end: e }) => ({ start: s, end: e }));
  const keptDuration = kept.reduce((sum, c) => sum + c.end - c.start, 0);
  const trimOK = validTrim(start, end, duration) && keptDuration >= 0.1;
  const selectedClip =
    selected === null ? undefined : clips.find((c) => selected > c.start && selected < c.end);
  const elapsedAt = (time: number) =>
    kept.reduce((sum, c) => sum + Math.max(0, Math.min(time, c.end) - c.start), 0);

  function splitAtCursor() {
    const t = Number(position.toFixed(2));
    if (t <= start + 0.1 || t >= end - 0.1 || splits.some((p) => Math.abs(p - t) < 0.1)) {
      toast.error("Mova o cursor para dentro de um trecho para dividir.");
      return;
    }
    setSplits([...splits, t].sort((a, b) => a - b));
    setSelected(t + 0.01);
  }
  function toggleClip() {
    if (!selectedClip) return;
    const mid = (selectedClip.start + selectedClip.end) / 2;
    if (selectedClip.removed)
      setDeleted(deleted.filter((d) => !(d > selectedClip.start && d < selectedClip.end)));
    else if (kept.length <= 1) toast.error("Mantenha pelo menos um trecho no vídeo.");
    else setDeleted([...deleted, mid]);
  }
  const musicOK = !audioURL || (audioDuration > 0 && musicStart >= 0 && musicStart < audioDuration);

  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    setResult(null);
  }, [file, audioURL, start, end, splits, deleted, framing, originalVolume, muted, musicVolume, musicStart]);
  useEffect(() => {
    setAudioDuration(0);
    setMusicStart(0);
  }, [audioURL]);
  useEffect(() => {
    const video = videoRef.current;
    if (video && !result) {
      video.pause();
      video.volume = originalVolume;
      video.muted = muted;
      if (duration) video.currentTime = start;
    }
    audioRef.current?.pause();
    setPlaying(false);
    setPosition(start);
  }, [start, end, originalVolume, muted, audioURL, result, duration]);
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = musicVolume;
  }, [musicVolume, audioURL]);

  function loadVideo(next: File | undefined) {
    if (!next) return;
    if (!(next.type.startsWith("video/") || /\.(mp4|mov|webm|m4v)$/i.test(next.name))) {
      setError("Selecione um arquivo de vídeo MP4, MOV ou WebM.");
      return;
    }
    if (next.size > 150 * 1024 * 1024) {
      setError("Para esta edição rápida, use um vídeo de até 150 MB.");
      return;
    }
    videoRef.current?.pause();
    audioRef.current?.pause();
    setFile(next);
    setDuration(0);
    setStart(0);
    setEnd(0);
    setSplits([]);
    setDeleted([]);
    setSelected(null);
    setResult(null);
    setError("");
    setPlaying(false);
    setMuted(false);
  }

  function loadAudio(next: File | undefined) {
    if (!next) return;
    if (!(next.type.startsWith("audio/") || /\.(mp3|wav|m4a|aac|ogg)$/i.test(next.name))) {
      setError("Selecione um arquivo de áudio MP3, WAV ou M4A.");
      return;
    }
    if (next.size > 30 * 1024 * 1024) {
      setError("Use um áudio de até 30 MB.");
      return;
    }
    setAudioFile(next);
    setMusicId("custom");
    setError("");
  }

  function alignAudio(time: number) {
    const audio = audioRef.current;
    if (!audio || audioDuration <= 0 || Number.isNaN(audioDuration)) return;
    const offset = elapsedAt(time) + musicStart;
    const target = Number.isFinite(audioDuration) ? offset % audioDuration : offset;
    if (Math.abs(audio.currentTime - target) > 0.05) audio.currentTime = target;
  }

  async function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) {
      video.pause();
      audioRef.current?.pause();
      return;
    }
    const lastEnd = kept[kept.length - 1]?.end ?? end;
    if (video.currentTime < start || video.currentTime >= lastEnd - 0.05)
      video.currentTime = kept[0]?.start ?? start;
    alignAudio(video.currentTime);
    try {
      await Promise.all([
        video.play(),
        ...(audioURL && audioRef.current ? [audioRef.current.play()] : []),
      ]);
    } catch {
      video.pause();
      audioRef.current?.pause();
      setError("Não foi possível reproduzir. Verifique o vídeo e o áudio selecionados.");
    }
  }

  async function renderVideo() {
    if (!file || !trimOK || !musicOK || busy) return;
    videoRef.current?.pause();
    audioRef.current?.pause();
    const abort = new AbortController();
    controller.current = abort;
    setBusy(true);
    setError("");
    setProgress(0);
    setResult(null);
    setStatus("Preparando exportação…");
    try {
      const { exportReel } = await import("@/lib/reel-export");
      const output = await exportReel(
        file,
        musicId === "custom" ? audioFile : track?.asset.url || null,
        { start, end, segments, framing, originalVolume, muteOriginal: muted, musicVolume, musicStart },
        abort.signal,
        (value, label) => {
          setProgress(value);
          setStatus(label);
        },
      );
      if (!abort.signal.aborted) {
        setResult(output);
        toast.success("Seu Reel está pronto para baixar.");
      }
    } catch (err) {
      if (!abort.signal.aborted)
        setError(
          err instanceof Error
            ? err.message
            : "Não foi possível exportar neste aparelho. Tente um vídeo MP4 menor.",
        );
    } finally {
      if (controller.current === abort) {
        controller.current = null;
        setBusy(false);
        setStatus(abort.signal.aborted ? "Exportação cancelada" : "");
      }
    }
  }

  return (
    <section className="space-y-5 min-w-0">
      <div className="mobile-page-header flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div className="min-w-0">
          <h2 className="section-heading flex items-center gap-2">
            <Film size={18} className="text-info" /> Editor de Reels
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">9:16 · 1080 × 1920 px · MP4</p>
        </div>
        <Button variant="outline" disabled={busy} onClick={() => uploadRef.current?.click()}>
          <Upload />
          {file ? "Trocar vídeo" : "Carregar vídeo"}
        </Button>
      </div>
      <input
        ref={uploadRef}
        aria-label="Carregar vídeo do celular ou computador"
        type="file"
        accept="video/*,.mov,.m4v"
        className="sr-only"
        disabled={busy}
        onChange={(e) => {
          loadVideo(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <input
        ref={audioUploadRef}
        aria-label="Carregar áudio próprio"
        type="file"
        accept="audio/*,.mp3,.wav,.m4a"
        className="sr-only"
        disabled={busy}
        onChange={(e) => {
          loadAudio(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div className="reel-layout">
        <div className="min-w-0 space-y-3">
          <div
            className="reel-preview"
            data-framing={framing}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (!busy) loadVideo(e.dataTransfer.files[0]);
            }}
          >
            {sourceURL ? (
              resultURL ? (
                <video
                  key={resultURL}
                  src={resultURL}
                  controls
                  playsInline
                  className="reel-output"
                  aria-label="Reel exportado"
                />
              ) : (
                <video
                  key={sourceURL}
                  ref={videoRef}
                  src={sourceURL}
                  playsInline
                  preload="metadata"
                  aria-label="Prévia do vídeo"
                  onLoadedMetadata={(e) => {
                    const value = e.currentTarget.duration;
                    if (!Number.isFinite(value) || value <= 0) {
                      setError("Não foi possível ler a duração. Tente um vídeo MP4.");
                      return;
                    }
                    setDuration(value);
                    setEnd(value);
                    e.currentTarget.volume = originalVolume;
                    e.currentTarget.muted = muted;
                  }}
                  onError={() => {
                    setError(
                      "Este vídeo não pode ser aberto no navegador. Tente MP4 com vídeo H.264.",
                    );
                    setDuration(0);
                  }}
                  onPlay={() => setPlaying(true)}
                  onPause={() => {
                    setPlaying(false);
                    audioRef.current?.pause();
                  }}
                  onEnded={() => {
                    setPlaying(false);
                    audioRef.current?.pause();
                  }}
                  onTimeUpdate={(e) => {
                    const video = e.currentTarget;
                    const t = video.currentTime;
                    const lastEnd = kept[kept.length - 1]?.end ?? end;
                    if (end > 0 && t >= lastEnd) {
                      video.pause();
                      audioRef.current?.pause();
                      video.currentTime = kept[0]?.start ?? start;
                    } else {
                      const gap = clips.find((c) => c.removed && t >= c.start && t < c.end);
                      if (gap) {
                        const next = kept.find((c) => c.start >= gap.end);
                        if (next) {
                          video.currentTime = next.start;
                          alignAudio(next.start);
                        } else {
                          video.pause();
                          audioRef.current?.pause();
                        }
                      }
                    }
                    setPosition(video.currentTime);
                  }}
                />
              )
            ) : (
              <div className="flex flex-col items-center gap-4 px-6 text-center">
                <Film size={40} />
                <span className="text-sm font-semibold">Seu próximo Reel</span>
                <Button variant="info" onClick={() => uploadRef.current?.click()}>
                  <Upload />
                  Escolher vídeo
                </Button>
                <span className="text-xs">Celular ou computador · até 150 MB</span>
              </div>
            )}
          </div>
          {file && (
            <p className="text-xs text-muted-foreground break-all">
              {file.name} · {(file.size / 1024 / 1024).toFixed(1)} MB
            </p>
          )}
          {file && !resultURL && (
            <div className="flex items-center gap-3">
              <Button
                size="icon"
                variant="outline"
                title={playing ? "Pausar prévia" : "Reproduzir corte"}
                aria-label={playing ? "Pausar prévia" : "Reproduzir corte"}
                disabled={!trimOK || !musicOK || busy}
                onClick={() => void togglePlay()}
              >
                {playing ? <Pause /> : <Play />}
              </Button>
              <input
                className="min-w-0 flex-1 accent-primary"
                type="range"
                aria-label="Posição da prévia"
                min={start}
                max={Math.max(start, end)}
                step="0.1"
                value={Math.min(end, Math.max(start, position))}
                disabled={!trimOK || busy}
                onChange={(e) => {
                  const time = Number(e.target.value);
                  if (videoRef.current) videoRef.current.currentTime = time;
                  setPosition(time);
                  alignAudio(time);
                }}
              />
              <span className="text-xs tabular-nums">{position.toFixed(1)}s</span>
            </div>
          )}
          {file && !resultURL && duration > 0 && (
            <div className="space-y-2">
              <div
                className="relative flex h-12 w-full overflow-hidden rounded-lg border bg-muted"
                aria-label="Linha do tempo dos trechos"
              >
                {clips.map((clip) => {
                  const isSel = !!selectedClip && selectedClip.start === clip.start;
                  return (
                    <Button
                      key={clip.start}
                      type="button"
                      variant="ghost"
                      aria-label={`Trecho de ${clip.start.toFixed(1)} a ${clip.end.toFixed(1)} segundos`}
                      aria-pressed={isSel}
                      disabled={busy}
                      title={`${clip.start.toFixed(1)}s – ${clip.end.toFixed(1)}s`}
                      style={{ width: `${((clip.end - clip.start) / (end - start || 1)) * 100}%` }}
                      className={`min-w-0 shrink-0 h-full rounded-none p-0 overflow-hidden border-r-2 border-background text-[10px] font-semibold transition-colors ${
                        clip.removed
                          ? "bg-destructive/15 text-destructive line-through"
                          : "bg-info/25 text-foreground"
                      } ${isSel ? "ring-2 ring-inset ring-primary" : ""}`}
                      onClick={() => {
                        setSelected((clip.start + clip.end) / 2);
                        if (videoRef.current) videoRef.current.currentTime = clip.start;
                        setPosition(clip.start);
                      }}
                    >
                      {(clip.end - clip.start).toFixed(1)}s
                    </Button>
                  );
                })}
                <span
                  className="pointer-events-none absolute inset-y-0 w-0.5 bg-primary"
                  style={{
                    left: `${(Math.min(end, Math.max(start, position)) - start) / (end - start || 1) * 100}%`,
                  }}
                />
              </div>
              <div className="reel-cut-actions grid grid-cols-2 gap-2">
                <Button size="sm" variant="outline" disabled={busy} onClick={splitAtCursor}>
                  <Scissors />
                  Dividir no cursor
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy || !selectedClip}
                  onClick={toggleClip}
                >
                  {selectedClip?.removed ? <Undo2 /> : <Trash2 />}
                  {selectedClip?.removed ? "Restaurar trecho" : "Excluir trecho"}
                </Button>
                {splits.length > 0 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => {
                      setSplits([]);
                      setDeleted([]);
                      setSelected(null);
                    }}
                  >
                    <Undo2 />
                    Desfazer cortes
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Posicione o cursor, toque em “Dividir”, selecione um trecho e exclua. Duração final:{" "}
                {keptDuration.toFixed(1)}s
              </p>
            </div>
          )}
          {audioURL && (
            <audio
              key={audioURL}
              ref={audioRef}
              src={audioURL}
              preload="metadata"
              loop
              onLoadedMetadata={(e) => {
                setAudioDuration(e.currentTarget.duration);
                e.currentTarget.volume = musicVolume;
              }}
              onError={() => {
                setAudioDuration(0);
                setError(
                  "Não foi possível abrir este áudio. Troque a faixa ou carregue outro arquivo.",
                );
              }}
            />
          )}
        </div>
        <div className="min-w-0 space-y-5">
          <fieldset disabled={busy} className="min-w-0 space-y-5">
            <div className="space-y-3 border-b pb-5">
              <h3 className="section-heading flex items-center gap-2">
                <Scissors size={16} /> Corte e enquadramento
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <label className="field">
                  Início (segundos)
                  <input
                    type="number"
                    min="0"
                    max={duration}
                    step="0.1"
                    value={start}
                    disabled={!duration}
                    onChange={(e) => setStart(Number(e.target.value))}
                  />
                </label>
                <label className="field">
                  Fim (segundos)
                  <input
                    type="number"
                    min="0"
                    max={duration}
                    step="0.1"
                    value={end ? Number(end.toFixed(2)) : 0}
                    disabled={!duration}
                    onChange={(e) => setEnd(Number(e.target.value))}
                  />
                </label>
              </div>
              {duration > 0 && (
                <>
                  <input
                    className="w-full accent-primary"
                    aria-label="Ajustar início do corte"
                    type="range"
                    min="0"
                    max={duration}
                    step="0.1"
                    value={start}
                    onChange={(e) => setStart(Number(e.target.value))}
                  />
                  <input
                    className="w-full accent-primary"
                    aria-label="Ajustar fim do corte"
                    type="range"
                    min="0"
                    max={duration}
                    step="0.1"
                    value={end}
                    onChange={(e) => setEnd(Number(e.target.value))}
                  />
                  <p className={`text-xs ${trimOK ? "text-muted-foreground" : "text-destructive"}`}>
                    {trimOK
                      ? `Trecho: ${(end - start).toFixed(1)}s de ${duration.toFixed(1)}s`
                      : "O fim deve ser maior que o início e estar dentro do vídeo."}
                  </p>
                </>
              )}
              <label className="field">
                Enquadramento
                <select
                  value={framing}
                  onChange={(e) => setFraming(e.target.value === "contain" ? "contain" : "cover")}
                >
                  <option value="cover">Preencher vertical · corte central</option>
                  <option value="contain">Mostrar vídeo inteiro · com faixas</option>
                </select>
              </label>
            </div>
            <div className="space-y-3 border-b pb-5">
              <h3 className="section-heading flex items-center gap-2">
                <Music2 size={16} /> Áudio
              </h3>
              <label className="field">
                Trilha sonora
                <select
                  value={musicId}
                  onChange={(e) => {
                    setMusicId(e.target.value);
                    setError("");
                  }}
                >
                  <option value="none">Sem música adicionada</option>
                  {audioFile && <option value="custom">Meu áudio · {audioFile.name}</option>}
                  {musicCatalog.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.title} · {entry.mood}
                    </option>
                  ))}
                </select>
              </label>
              <Button variant="outline" size="sm" onClick={() => audioUploadRef.current?.click()}>
                <Upload />
                Carregar meu áudio
              </Button>
              {audioFile && musicId === "custom" && (
                <p className="text-xs text-muted-foreground">
                  Use apenas áudios que você tem autorização para publicar.
                </p>
              )}
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  title={muted ? "Reativar áudio do vídeo" : "Mutar áudio do vídeo"}
                  aria-label={muted ? "Reativar áudio do vídeo" : "Mutar áudio do vídeo"}
                  aria-pressed={muted}
                  disabled={!file || busy}
                  onClick={() => setMuted((value) => !value)}
                >
                  {muted ? <VolumeX /> : <Volume2 />}
                </Button>
                <label className="field flex-1">
                  Volume do vídeo · {muted ? "sem som" : `${Math.round(originalVolume * 100)}%`}
                  <input
                    aria-label="Volume do vídeo"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={originalVolume}
                    onChange={(e) => {
                      setOriginalVolume(Number(e.target.value));
                      setMuted(false);
                    }}
                  />
                </label>
              </div>
              {audioURL && (
                <>
                  <label className="field">
                    Volume da música · {Math.round(musicVolume * 100)}%
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={musicVolume}
                      onChange={(e) => setMusicVolume(Number(e.target.value))}
                    />
                  </label>
                  <label className="field">
                    Começar música em (segundos)
                    <input
                      type="number"
                      min="0"
                      max={audioDuration || 0}
                      step="0.1"
                      value={musicStart}
                      onChange={(e) => setMusicStart(Number(e.target.value))}
                    />
                  </label>
                  {!musicOK && (
                    <p className="text-xs text-destructive">
                      Aguarde o áudio carregar ou escolha um início dentro da música.
                    </p>
                  )}
                </>
              )}
              {track && (
                <div className="text-xs text-muted-foreground space-y-2">
                  <p>
                    {track.title} · {track.composer} · {track.duration}
                  </p>
                  <p>
                    Uso comercial permitido com crédito ao autor. Os créditos acompanham a legenda.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a
                      className="text-info underline"
                      href={track.sourceURL}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Fonte oficial
                    </a>
                    <a
                      className="text-info underline"
                      href={track.licenseURL}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Licença {track.license}
                    </a>
                  </div>
                </div>
              )}
            </div>
          </fieldset>
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="section-heading">Legenda da publicação (copy)</h3>
              <Button size="sm" variant="ghost" onClick={() => setCaption(captionFor(content))}>
                Gerar legenda
              </Button>
            </div>
            <label className="field">
              <span className="sr-only">Editar copy do vídeo</span>
              <textarea
                rows={5}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Escreva a legenda do seu Reel…"
              />
            </label>
            {track && (
              <p className="text-xs leading-relaxed text-muted-foreground break-words">
                {musicCredit(musicId)}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={!fullCaption}
                onClick={() => void onCopy(fullCaption)}
              >
                <Copy />
                Copiar legenda
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={!fullCaption}
                onClick={() =>
                  void deliverReelFile(
                    new Blob([fullCaption], { type: "text/plain;charset=utf-8" }),
                    "mestrra-legenda.txt",
                  )
                }
              >
                <Download />
                Baixar legenda
              </Button>
            </div>
          </div>
        </div>
      </div>
      {error && (
        <p
          role="alert"
          className="text-sm text-destructive border border-destructive/30 rounded-md p-3"
        >
          {error}
        </p>
      )}
      <div className="reel-export-actions flex flex-wrap items-center justify-between gap-4 border-t pt-5">
        <p className="text-xs text-muted-foreground">
          Edição no seu aparelho. Arquivos não são enviados à sua conta.
          <br />
          Vídeos maiores podem demorar; mantenha esta aba aberta.
        </p>
        {busy ? (
          <div className="flex items-center gap-3">
            <span role="status" className="text-xs">
              {status} {progress > 0 ? `${progress}%` : ""}
            </span>
            <Button variant="outline" onClick={() => controller.current?.abort()}>
              <X />
              Cancelar
            </Button>
          </div>
        ) : result ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setResult(null)}>
              <Scissors />
              Voltar à edição
            </Button>
            <Button onClick={() => void deliverReelFile(result, "mestrra-reel.mp4")}>
              <Download />
              Baixar Reel MP4
            </Button>
          </div>
        ) : (
          <Button disabled={!file || !trimOK || !musicOK} onClick={() => void renderVideo()}>
            <Film />
            Exportar Reel
          </Button>
        )}
      </div>
      {busy && (
        <progress
          className="w-full accent-primary"
          max="100"
          value={progress || undefined}
          aria-label="Progresso da exportação"
        />
      )}
    </section>
  );
}
