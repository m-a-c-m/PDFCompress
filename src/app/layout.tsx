import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://miguelacm.es/tools/pdf-compress";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Comprimir PDF Online Gratis — Reducir Tamaño PDF",
    template: "%s | PDF Compress",
  },
  description:
    "Reduce el tamaño de un PDF eliminando metadatos y optimizando la estructura interna. Sin pérdida de calidad de imágenes ni texto. 100% en el navegador, sin registro.",
  keywords: [
    "comprimir pdf online gratis",
    "reducir tamaño pdf gratis",
    "optimizar pdf online",
    "compress pdf free",
    "pdf compressor online",
    "reducir peso pdf",
    "pdf reduce size free",
    "comprimir archivo pdf",
    "minify pdf online",
    "eliminar metadatos pdf",
  ],
  authors: [{ name: "Miguel Ángel Colorado Marin", url: "https://miguelacm.es" }],
  creator: "Miguel Ángel Colorado Marin",
  openGraph: {
    title: "Comprimir PDF Online Gratis — Reducir Tamaño PDF",
    description:
      "Reduce el tamaño del PDF eliminando metadatos y optimizando la estructura. Sin registro. Por MACM.",
    url: SITE_URL,
    siteName: "PDF Compress — MACM",
    type: "website",
    locale: "es_ES",
  },
  twitter: {
    card: "summary_large_image",
    title: "Comprimir PDF Online Gratis",
    description: "Reduce el tamaño del PDF sin perder calidad. Sin registro. Por MACM · miguelacm.es",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="author" href="https://miguelacm.es" />
        <meta name="author" content="Miguel Ángel Colorado Marin" />
        <meta name="copyright" content="Miguel Ángel Colorado Marin — miguelacm.es" />
      </head>
      <body className="antialiased">
        {children}
        <footer className="pb-8 text-center text-xs text-text-muted/40">
          ⚡ por{" "}
          <a
            href="https://miguelacm.es"
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted/60 transition-colors hover:text-text-muted underline-offset-2 hover:underline"
          >
            MACM · miguelacm.es
          </a>
          {" · "}
          <a
            href="https://github.com/m-a-c-m/PDFCompress"
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted/60 transition-colors hover:text-text-muted underline-offset-2 hover:underline"
          >
            Código abierto
          </a>
        </footer>
      </body>
    </html>
  );
}
