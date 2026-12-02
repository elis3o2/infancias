import { Box } from '@mui/material'
import type { ReactNode } from 'react'

/** Se adapta al ancho disponible, incluso dentro de tarjetas o diálogos. */
export function FormGrid({ children }: { children: ReactNode }) {
  return <Box sx={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
    gap: 2,
    alignItems: 'start',
    minWidth: 0,
    '& > *': { minWidth: 0 },
  }}>{children}</Box>
}
