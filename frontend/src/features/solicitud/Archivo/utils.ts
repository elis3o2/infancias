export const MAX_ARCHIVOS = 5

export const MAX_TAMANO_ARCHIVO = 10 * 1024 * 1024

export const MAX_TAMANO_TOTAL = 30 * 1024 * 1024

const TIPOS_ADMITIDOS = new Set(["application/pdf", "image/jpeg", "image/png"])

const EXTENSIONES_ADMITIDAS = new Set(["pdf", "jpg", "jpeg", "png"])

export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function esArchivoAdmitido(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? ""
  return TIPOS_ADMITIDOS.has(file.type) || EXTENSIONES_ADMITIDAS.has(extension)
}

export function tipoArchivo(mime: string) {
  if (mime === "application/pdf") return "PDF"
  if (mime === "image/jpeg") return "JPG"
  if (mime === "image/png") return "PNG"
  return mime.split("/").at(-1)?.toUpperCase() ?? "Archivo"
}

export function shortMime(mime: string) {
  const map: Record<string, string> = {
    "application/pdf":  "PDF",
    "image/png":        "PNG",
    "image/jpeg":       "JPG",
    "image/gif":        "GIF",
    "image/webp":       "WEBP",
    "video/mp4":        "MP4",
    "audio/mpeg":       "MP3",
    "audio/ogg":        "OGG",
    "text/plain":       "TXT",
    "text/csv":         "CSV",
    "application/json": "JSON",
    "application/zip":  "ZIP",
  };
  return map[mime] || mime.split("/")[1]?.toUpperCase() || "—";
}

export function mimeColor(mime: string) {
  if (mime.startsWith("image/"))       return "#6366F1";
  if (mime.startsWith("video/"))       return "#EC4899";
  if (mime.startsWith("audio/"))       return "#F59E0B";
  if (mime === "application/pdf")      return "#EF4444";
  if (mime.startsWith("text/"))        return "#10B981";
  return "#94A3B8";
}
