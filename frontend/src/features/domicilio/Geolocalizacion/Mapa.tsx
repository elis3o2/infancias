import { lazy, Suspense } from "react"
import { Box } from "@mui/material"

const MapaLeaflet = lazy(() => import("./MapaLeaflet").then((module) => ({ default: module.Mapa })))

type Props = { latitud: number; longitud: number; nombre: string }

export function Mapa(props: Props) {
  return <Suspense fallback={<Box role="status" aria-label="Cargando mapa" sx={{ height: "clamp(160px, 28dvh, 240px)" }} />}>
    <MapaLeaflet {...props} />
  </Suspense>
}
