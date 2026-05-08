import PDFCompress from "@/components/PDFCompress";
import { MdPictureAsPdf } from "react-icons/md";

const EMBED_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://miguelacm.es/tools/pdf-compress";

export default function Home() {
  return (
    <main className="min-h-screen px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-4xl">

        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm text-primary">
            <MdPictureAsPdf className="text-base" />
            Herramienta gratuita · Free tool
          </div>
          <h1 className="mb-4 text-4xl font-bold text-white sm:text-5xl">
            <span className="gradient-text">Comprimir PDF</span>
            <br />
            <span className="text-2xl font-medium text-text-muted sm:text-3xl">Reducir tamaño sin perder calidad</span>
          </h1>
          <p className="mx-auto max-w-2xl text-base text-text-muted">
            Reduce el tamaño de un PDF eliminando metadatos innecesarios y optimizando la estructura interna con object streams.
            Sin pérdida de calidad en imágenes ni en texto.
            100% en el navegador — tu archivo nunca sale de tu dispositivo.
          </p>
        </div>

        <div className="glass rounded-2xl border border-border/20 p-5 sm:p-8">
          <PDFCompress />
        </div>

        <div className="mt-12 glass rounded-2xl border border-border/20 p-6 sm:p-8">
          <h2 className="mb-6 text-2xl font-bold text-white">
            ¿Cómo comprimir un PDF? / How to compress a PDF?
          </h2>
          <ol className="space-y-5">
            {[
              {
                n: "1",
                t: "Carga tu PDF / Upload your PDF",
                d: "Arrastra el archivo PDF sobre la zona de carga o haz clic para seleccionarlo. Se mostrará el nombre, número de páginas y tamaño actual del archivo. / Drag your PDF or click to select it. The filename, page count and size are shown.",
              },
              {
                n: "2",
                t: "Revisa lo que se optimizará / Review what will be optimized",
                d: "La herramienta indica exactamente qué hará: eliminar metadatos del documento (autor, título, productor, fechas) y recomprimir la estructura interna con object streams. / The tool explains exactly what it will do: strip metadata and recompress with object streams.",
              },
              {
                n: "3",
                t: "Comprime y descarga / Compress and download",
                d: "Haz clic en 'Comprimir y descargar'. Verás el tamaño original, el tamaño comprimido y el porcentaje de reducción. El archivo se descarga automáticamente como 'nombre_compressed.pdf'. / Click Compress & download. You see original size, compressed size and reduction percentage.",
              },
              {
                n: "4",
                t: "Verifica el resultado / Verify the result",
                d: "Si no hay reducción es porque el PDF ya estaba optimizado o tenía pocos metadatos. En ese caso puedes intentar con otro compresor que también procese imágenes embebidas. / If there is no reduction, the PDF was already optimized.",
              },
            ].map((s) => (
              <li key={s.n} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {s.n}
                </span>
                <div>
                  <h3 className="mb-1 font-semibold text-white">{s.t}</h3>
                  <p className="text-sm leading-relaxed text-text-muted">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-8 glass rounded-2xl border border-border/20 p-6 sm:p-8">
          <h2 className="mb-6 text-2xl font-bold text-white">
            Preguntas frecuentes / FAQ
          </h2>
          <div className="space-y-6">
            {[
              {
                q: "¿Qué hace exactamente esta herramienta? / What does this tool do exactly?",
                a: "Elimina todos los metadatos del documento PDF (título, autor, asunto, palabras clave, productor, creador y fechas) y vuelve a guardar el archivo activando la compresión por object streams de PDF. Esto puede reducir considerablemente el tamaño en documentos generados por Word, LibreOffice u otras herramientas que añaden muchos metadatos. / Strips all document metadata and resaves with PDF object stream compression.",
              },
              {
                q: "¿Se degradan las imágenes o el texto? / Are images or text degraded?",
                a: "No. La herramienta no recomprime ni modifica las imágenes incrustadas en el PDF, solo la estructura del documento. El texto, las imágenes y el diseño visual permanecen intactos. / No. Images and text are not touched. Only the document structure is optimized.",
              },
              {
                q: "¿Por qué a veces no hay reducción de tamaño? / Why is there sometimes no size reduction?",
                a: "Si el PDF ya fue generado con compresión de object streams activada y tiene pocos metadatos, la herramienta no podrá reducirlo más. Funciona mejor con PDFs exportados desde Word, LibreOffice, Adobe Acrobat o escaneados con software que añade muchos metadatos. / If the PDF was already optimized, there may be no reduction. Works best on Office-exported PDFs.",
              },
              {
                q: "¿Los PDFs con contraseña funcionan? / Do password-protected PDFs work?",
                a: "No. Los PDFs cifrados no pueden procesarse. Deberás eliminar la protección antes de comprimir. / No. Encrypted PDFs cannot be processed. Remove the protection first.",
              },
              {
                q: "¿Mi PDF se sube a algún servidor? / Is my PDF uploaded to any server?",
                a: "No. Todo el procesamiento ocurre en tu navegador usando la librería pdf-lib. El archivo nunca abandona tu dispositivo y no se envía nada a ningún servidor externo. / No. Everything runs locally using pdf-lib. Your file never leaves your device.",
              },
            ].map((item) => (
              <div key={item.q}>
                <h3 className="mb-2 font-semibold text-white">{item.q}</h3>
                <p className="text-sm leading-relaxed text-text-muted">{item.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 glass rounded-2xl border border-border/20 p-6 sm:p-8">
          <h2 className="mb-4 text-xl font-bold text-white">
            Incrusta en tu web / Embed on your website
          </h2>
          <p className="mb-4 text-sm text-text-muted">
            Integra este compresor de PDFs en cualquier página web con un simple iframe:
          </p>
          <pre className="overflow-x-auto rounded-lg bg-surface/80 p-4 text-xs text-text-muted">
            <code>{`<iframe
  src="${EMBED_URL}"
  width="100%"
  height="700"
  frameborder="0"
  loading="lazy"
  style="border-radius:12px"
  title="PDF Compress — MACM"
></iframe>`}</code>
          </pre>
          <p className="mt-3 text-xs text-text-muted/60">
            Herramienta embebible gracias a <code className="text-primary/80">frame-ancestors *</code>.
            Sin cookies, sin tracking, 100% gratuita.
          </p>
        </div>

      </div>
    </main>
  );
}
