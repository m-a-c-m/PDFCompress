"use client";

import { useState, useRef, useCallback } from "react";
import { FiDownload, FiX } from "react-icons/fi";
import { MdPictureAsPdf } from "react-icons/md";

interface Props {
  locale?: string;
}

type CompressMode = "structural" | "screen" | "balanced" | "hq";

interface ModeConfig {
  id: CompressMode;
  labelEs: string;
  labelEn: string;
  descEs: string;
  descEn: string;
  renderScale: number;
  jpegQuality: number;
}

const MODES: ModeConfig[] = [
  {
    id: "structural",
    labelEs: "Estructural",
    labelEn: "Structural",
    descEs: "Solo metadatos y estructura. Sin pérdida de calidad. Funciona mejor con PDFs de texto.",
    descEn: "Metadata and structure only. No quality loss. Works best with text PDFs.",
    renderScale: 0,
    jpegQuality: 0,
  },
  {
    id: "screen",
    labelEs: "Pantalla / Web",
    labelEn: "Screen / Web",
    descEs: "72 DPI · JPEG 60%. Gran reducción en PDFs con imágenes. El texto se rasteriza.",
    descEn: "72 DPI · JPEG 60%. Big reduction for image-heavy PDFs. Text becomes rasterized.",
    renderScale: 1,
    jpegQuality: 0.6,
  },
  {
    id: "balanced",
    labelEs: "Equilibrado",
    labelEn: "Balanced",
    descEs: "96 DPI · JPEG 80%. Buen equilibrio calidad-tamaño. Texto legible en pantalla.",
    descEn: "96 DPI · JPEG 80%. Good quality-size balance. Text readable on screen.",
    renderScale: 1.33,
    jpegQuality: 0.8,
  },
  {
    id: "hq",
    labelEs: "Alta calidad",
    labelEn: "High quality",
    descEs: "150 DPI · JPEG 92%. Mínima pérdida visual. Apta para impresión básica.",
    descEn: "150 DPI · JPEG 92%. Minimal visual loss. Suitable for basic printing.",
    renderScale: 2.08,
    jpegQuality: 0.92,
  },
];

export default function PDFCompress({ locale = "es" }: Props) {
  const isEs = locale === "es";

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState<CompressMode>("balanced");
  const [compressing, setCompressing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ original: number; compressed: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadPdf = useCallback(async (file: File) => {
    setError(null);
    setResult(null);
    setPdfFile(null);
    setPageCount(0);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      setPageCount(doc.getPageCount());
      setPdfFile(file);
    } catch {
      setError(isEs ? "No se pudo leer el PDF. Puede estar protegido o dañado." : "Could not read the PDF. It may be protected or corrupted.");
    }
  }, [isEs]);

  const compress = useCallback(async () => {
    if (!pdfFile) return;
    setCompressing(true);
    setError(null);
    setResult(null);
    setProgress(0);

    try {
      const modeConfig = MODES.find((m) => m.id === mode)!;

      if (mode === "structural") {
        const { PDFDocument } = await import("pdf-lib");
        const bytes = await pdfFile.arrayBuffer();
        const srcDoc = await PDFDocument.load(bytes);
        srcDoc.setTitle("");
        srcDoc.setAuthor("");
        srcDoc.setSubject("");
        srcDoc.setKeywords([]);
        srcDoc.setProducer("");
        srcDoc.setCreator("");
        srcDoc.setCreationDate(new Date(0));
        srcDoc.setModificationDate(new Date(0));
        const outBytes = await srcDoc.save({ useObjectStreams: true, addDefaultPage: false });
        const blob = new Blob([outBytes.buffer as ArrayBuffer], { type: "application/pdf" });
        setResult({ original: pdfFile.size, compressed: blob.size });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = pdfFile.name.replace(/\.pdf$/i, "") + "_compressed.pdf";
        a.click();
        URL.revokeObjectURL(url);
        return;
      }

      // Image-based compression: re-render each page with pdfjs → rebuild with jsPDF
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
      const { jsPDF } = await import("jspdf");

      const bytes = await pdfFile.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: bytes }).promise;
      const count = pdfDoc.numPages;

      let doc: InstanceType<typeof jsPDF> | null = null;

      for (let i = 1; i <= count; i++) {
        const page = await pdfDoc.getPage(i);

        // Page dimensions in PDF points (scale=1 → 1px per pt)
        const viewport1 = page.getViewport({ scale: 1 });
        const mmW = (viewport1.width / 72) * 25.4;
        const mmH = (viewport1.height / 72) * 25.4;

        // Render at desired resolution
        const viewport = page.getViewport({ scale: modeConfig.renderScale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvas, viewport }).promise;

        const out = document.createElement("canvas");
        out.width = canvas.width;
        out.height = canvas.height;
        const ctx = out.getContext("2d")!;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, out.width, out.height);
        ctx.drawImage(canvas, 0, 0);
        const dataUrl = out.toDataURL("image/jpeg", modeConfig.jpegQuality);

        if (!doc) {
          const orientation = mmW > mmH ? "landscape" : "portrait";
          doc = new jsPDF({ orientation, unit: "mm", format: [mmW, mmH] });
        } else {
          doc.addPage([mmW, mmH]);
        }

        doc.addImage(dataUrl, "JPEG", 0, 0, mmW, mmH);
        setProgress(Math.round((i / count) * 100));
      }

      const outBytes = doc!.output("arraybuffer");
      const blob = new Blob([outBytes], { type: "application/pdf" });
      setResult({ original: pdfFile.size, compressed: blob.size });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = pdfFile.name.replace(/\.pdf$/i, "") + "_compressed.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      setError(isEs ? "Error al procesar el PDF." : "Error processing the PDF.");
    } finally {
      setCompressing(false);
      setProgress(0);
    }
  }, [pdfFile, mode, isEs]);

  const fmt = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  };

  const selectedMode = MODES.find((m) => m.id === mode)!;

  return (
    <div className="flex flex-col gap-4">
      {!pdfFile ? (
        <div
          onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f?.type === "application/pdf") loadPdf(f); }}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border/40 bg-surface/20 p-10 transition-colors hover:border-primary/40 hover:bg-primary/5"
        >
          <MdPictureAsPdf className="text-4xl text-text-muted/60" />
          <div className="text-center">
            <p className="text-sm font-medium text-text-muted">
              {isEs ? "Arrastra tu PDF aquí o haz clic para seleccionarlo" : "Drag your PDF here or click to select it"}
            </p>
            <p className="mt-1 text-xs text-text-muted/50">PDF</p>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-border/30 bg-surface/40 px-4 py-3">
          <div className="flex items-center gap-3">
            <MdPictureAsPdf className="text-2xl text-primary" />
            <div>
              <p className="text-sm font-medium text-text">{pdfFile.name}</p>
              <p className="text-xs text-text-muted/60">
                {pageCount} {isEs ? "páginas" : "pages"} · {fmt(pdfFile.size)}
              </p>
            </div>
          </div>
          <button
            onClick={() => { setPdfFile(null); setPageCount(0); setResult(null); setError(null); }}
            className="rounded-lg border border-border/40 px-3 py-1.5 text-xs text-text-muted transition-colors hover:border-red-500/40 hover:text-red-400"
          >
            <FiX className="inline text-xs" /> {isEs ? "Cambiar" : "Change"}
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) loadPdf(f); e.target.value = ""; }}
      />

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {pdfFile && pageCount > 0 && (
        <>
          {/* Mode selector */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => { setMode(m.id); setResult(null); }}
                className={`flex flex-col gap-1 rounded-xl border px-3 py-3 text-left transition-all ${
                  mode === m.id
                    ? "border-primary/50 bg-primary/10"
                    : "border-border/30 bg-surface/40 hover:border-primary/30"
                }`}
              >
                <span className={`text-sm font-semibold ${mode === m.id ? "text-primary" : "text-text"}`}>
                  {isEs ? m.labelEs : m.labelEn}
                </span>
                <span className="text-[11px] leading-relaxed text-text-muted/70">
                  {isEs ? m.descEs : m.descEn}
                </span>
              </button>
            ))}
          </div>

          {/* Warning for lossy modes */}
          {mode !== "structural" && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-400/80">
              {isEs
                ? "Los modos de compresión por imagen re-renderizan el PDF página a página. El texto se convierte en imagen (no seleccionable) y se pierden los hipervínculos."
                : "Image compression modes re-render the PDF page by page. Text becomes an image (non-selectable) and hyperlinks are lost."}
            </div>
          )}

          {/* Progress */}
          {compressing && mode !== "structural" && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-text-muted/60">
                <span>{isEs ? "Comprimiendo…" : "Compressing…"}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface/60">
                <div
                  className="h-2 rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Result */}
          {result && (
            <div className={`rounded-xl border px-4 py-4 ${
              result.compressed < result.original ? "border-green-500/30 bg-green-500/10" : "border-amber-500/30 bg-amber-500/10"
            }`}>
              <div className="flex flex-wrap gap-6">
                <div>
                  <p className="text-xs text-text-muted/60">{isEs ? "Tamaño original" : "Original size"}</p>
                  <p className="text-lg font-bold text-text">{fmt(result.original)}</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted/60">{isEs ? "Tamaño comprimido" : "Compressed size"}</p>
                  <p className={`text-lg font-bold ${result.compressed < result.original ? "text-green-400" : "text-amber-400"}`}>
                    {fmt(result.compressed)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-muted/60">{isEs ? "Reducción" : "Reduction"}</p>
                  <p className={`text-lg font-bold ${result.compressed < result.original ? "text-green-400" : "text-amber-400"}`}>
                    {result.compressed < result.original
                      ? `-${Math.round((1 - result.compressed / result.original) * 100)}%`
                      : (isEs ? "Sin reducción" : "No reduction")}
                  </p>
                </div>
              </div>
              {result.compressed >= result.original && mode === "structural" && (
                <p className="mt-3 text-xs text-amber-400/80">
                  {isEs
                    ? "Este PDF ya está bien optimizado estructuralmente. Prueba el modo Pantalla, Equilibrado o Alta calidad para compresión real de imágenes."
                    : "This PDF is already well optimized structurally. Try Screen, Balanced or High quality mode for real image compression."}
                </p>
              )}
            </div>
          )}

          <div className="flex justify-end">
            <button
              onClick={compress}
              disabled={compressing}
              className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              <FiDownload />
              {compressing
                ? isEs ? "Comprimiendo…" : "Compressing…"
                : isEs
                ? `Comprimir (${isEs ? selectedMode.labelEs : selectedMode.labelEn}) y descargar`
                : `Compress (${selectedMode.labelEn}) & download`}
            </button>
          </div>
        </>
      )}

      {!pdfFile && !error && (
        <p className="text-center text-sm text-text-muted/40">
          {isEs
            ? "Sube un PDF y elige el modo de compresión según tu necesidad."
            : "Upload a PDF and choose the compression mode according to your needs."}
        </p>
      )}
    </div>
  );
}
