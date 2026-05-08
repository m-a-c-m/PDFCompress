"use client";

import { useState, useRef, useCallback } from "react";
import { FiUpload, FiDownload, FiX } from "react-icons/fi";
import { MdPictureAsPdf } from "react-icons/md";

interface Props {
  locale?: string;
}

export default function PDFCompress({ locale = "es" }: Props) {
  const isEs = locale === "es";

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [compressing, setCompressing] = useState(false);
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

    try {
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
    } catch (err) {
      console.error(err);
      setError(isEs ? "Error al procesar el PDF." : "Error processing the PDF.");
    } finally {
      setCompressing(false);
    }
  }, [pdfFile, isEs]);

  const fmt = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  };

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
          {result.compressed >= result.original && (
            <p className="mt-3 text-xs text-amber-400/80">
              {isEs
                ? "Este PDF ya está bien optimizado. La compresión funciona mejor con PDFs que tienen muchos objetos repetidos o metadatos extensos."
                : "This PDF is already well optimized. Compression works best with PDFs that have many repeated objects or extensive metadata."}
            </p>
          )}
        </div>
      )}

      {pdfFile && pageCount > 0 && (
        <>
          <div className="rounded-xl border border-border/20 bg-surface/20 px-4 py-3 text-sm text-text-muted/70 space-y-1">
            <p className="font-medium text-text-muted">{isEs ? "Qué hace esta herramienta:" : "What this tool does:"}</p>
            <ul className="list-disc list-inside space-y-0.5 text-xs">
              <li>{isEs ? "Elimina metadatos del documento (autor, título, productor, fechas)" : "Removes document metadata (author, title, producer, dates)"}</li>
              <li>{isEs ? "Recomprime la estructura interna con object streams" : "Recompresses internal structure with object streams"}</li>
              <li>{isEs ? "No degrada la calidad de imágenes ni el texto" : "Does not degrade image quality or text"}</li>
              <li>{isEs ? "100% en el navegador — el archivo nunca sale de tu dispositivo" : "100% in browser — the file never leaves your device"}</li>
            </ul>
          </div>

          <div className="flex justify-end">
            <button
              onClick={compress}
              disabled={compressing}
              className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              <FiDownload />
              {compressing ? (isEs ? "Comprimiendo…" : "Compressing…") : (isEs ? "Comprimir y descargar" : "Compress & download")}
            </button>
          </div>
        </>
      )}

      {!pdfFile && !error && (
        <p className="text-center text-sm text-text-muted/40">
          {isEs
            ? "Sube un PDF para reducir su tamaño eliminando metadatos y optimizando la estructura."
            : "Upload a PDF to reduce its size by removing metadata and optimizing the structure."}
        </p>
      )}
    </div>
  );
}
