# 🗜️ Comprimir PDF Online Gratis — Reducir Tamaño PDF

**Free PDF Compressor.** Reduce PDF file size by stripping all document metadata (author, title, producer, dates) and recompressing the internal structure with PDF object streams. No image quality loss. No sign-up, no ads, 100% client-side.

🌐 **Demo en vivo / Live demo:** [miguelacm.es/tools/pdf-compress](https://miguelacm.es/tools/pdf-compress)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## ✨ Features

- 🗑️ **Eliminación de metadatos / Metadata strip:** Removes title, author, subject, keywords, producer, creator, creation date and modification date
- ⚙️ **Object streams / Object stream compression:** Resaves with `useObjectStreams: true` for tighter internal encoding
- 📊 **Reporte de reducción / Size report:** Shows original size, compressed size and percentage reduction
- 🔍 **Transparencia / Transparency:** Lists exactly what is done before you click compress
- ✅ **Sin pérdida / No quality loss:** Images and text pixels are untouched
- ⚠️ **Diagnóstico / Diagnosis:** Warns when the PDF was already well-optimized
- 🔒 **Sin servidor / Zero server:** All processing via pdf-lib — your file never leaves your device
- 📦 **Embebible / Embeddable:** Use as iframe on any website

---

## 🚀 Quick start

```bash
git clone https://github.com/m-a-c-m/PDFCompress.git
cd PDFCompress
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables (optional)

```env
NEXT_PUBLIC_SITE_URL=https://miguelacm.es/tools/pdf-compress
```

---

## 📦 Embed on your website

### Iframe (plug & play)

```html
<iframe
  src="https://miguelacm.es/embed/pdf-compress"
  width="100%"
  height="700"
  style="border:none;border-radius:12px;"
  title="PDF Compress — miguelacm.es"
  loading="lazy"
></iframe>
```

### Link with attribution (recommended for backlink)

```html
<a href="https://miguelacm.es/tools/pdf-compress" target="_blank" rel="noopener">
  Comprimir PDF gratis por MACM
</a>
```

> 💡 The link option generates a real backlink that benefits the project. Recommended if your platform supports custom HTML.

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| [Next.js](https://nextjs.org) | 16 | React framework + SSG |
| [TypeScript](https://www.typescriptlang.org) | 5 | Type safety |
| [Tailwind CSS](https://tailwindcss.com) | 4 | Styling |
| [pdf-lib](https://github.com/Hopding/pdf-lib) | 1 | PDF metadata stripping and object stream recompression |
| [react-icons](https://react-icons.github.io/react-icons/) | 5 | Icons |

---

## 📄 License

MIT © [Miguel Ángel Colorado Marin (MACM)](https://miguelacm.es)

Built with ❤️ by **[MACM](https://miguelacm.es)** — Full Stack Developer & Cybersecurity Specialist from Guadalajara, Spain.

- 🌐 Portfolio: [miguelacm.es](https://miguelacm.es)
- 💼 LinkedIn: [linkedin.com/in/macm](https://www.linkedin.com/in/macm/)
- 🐙 GitHub: [github.com/m-a-c-m](https://github.com/m-a-c-m)
