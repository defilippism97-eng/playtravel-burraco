// Compressione video lato browser (WASM), prima dell'upload: lo stack non
// ha un servizio di transcodifica server-side (richiederebbe un fornitore
// esterno a pagamento tipo Mux/Cloudinary) e le funzioni serverless di
// Vercel non sono adatte a rieseguire ffmpeg nativo. ffmpeg.wasm gira
// interamente nel browser di chi carica il video (single-thread, non
// richiede header COOP/COEP), un po' lento ma senza costi/infrastruttura
// aggiuntiva.
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

const CORE_BASE = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
const MAX_WIDTH = 1280;
const SKIP_BELOW_BYTES = 8 * 1024 * 1024; // sotto questa soglia non vale la pena comprimere

let ffmpegPromise: Promise<FFmpeg> | null = null;

async function getFFmpeg() {
  if (!ffmpegPromise) {
    ffmpegPromise = (async () => {
      const ffmpeg = new FFmpeg();
      await ffmpeg.load({
        coreURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.wasm`, "application/wasm"),
      });
      return ffmpeg;
    })();
  }
  return ffmpegPromise;
}

export async function compressVideoIfNeeded(
  file: File,
  onProgress?: (ratio: number) => void,
): Promise<File> {
  if (!file.type.startsWith("video/") || file.size < SKIP_BELOW_BYTES) {
    return file;
  }

  const ffmpeg = await getFFmpeg();
  const progressHandler = ({ progress }: { progress: number }) => {
    onProgress?.(Math.min(1, Math.max(0, progress)));
  };
  ffmpeg.on("progress", progressHandler);

  const inputName = "input";
  const outputName = "output.mp4";
  try {
    await ffmpeg.writeFile(inputName, await fetchFile(file));
    await ffmpeg.exec([
      "-i",
      inputName,
      "-vf",
      `scale='min(${MAX_WIDTH},iw)':-2`,
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "28",
      "-c:a",
      "aac",
      "-b:a",
      "96k",
      "-movflags",
      "+faststart",
      outputName,
    ]);
    const data = await ffmpeg.readFile(outputName);
    const compressed = new File(
      [Uint8Array.from(data as Uint8Array)],
      file.name.replace(/\.[^.]+$/, "") + ".mp4",
      { type: "video/mp4" },
    );
    // Se per qualche motivo il risultato non è più piccolo, tieni l'originale.
    return compressed.size > 0 && compressed.size < file.size ? compressed : file;
  } catch (error) {
    console.error("[client-video-compress] compressione fallita, carico il video originale", error);
    return file;
  } finally {
    ffmpeg.off("progress", progressHandler);
    await ffmpeg.deleteFile(inputName).catch(() => {});
    await ffmpeg.deleteFile(outputName).catch(() => {});
  }
}
