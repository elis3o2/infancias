export function resolveAppBasePath(pathname: string, defaultBase: string): string {
  for (const prefix of ["/casainfancias", "/formularioinfancias"]) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return `${prefix}/`
  }
  return defaultBase
}

// Una misma compilación mantiene la navegación y la API bajo la ruta de entrada.
export const APP_BASE_PATH = resolveAppBasePath(
  typeof window === "undefined" ? "" : window.location.pathname,
  import.meta.env.BASE_URL,
)
