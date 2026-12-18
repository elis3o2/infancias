import type { DescripcionCardProps } from "../types"
import { TitledCard } from "@/common/components"
import { Box, Typography } from "@mui/material"

export const DescripcionCard = ({ nombre, texto }: DescripcionCardProps) => {
  return (
    <TitledCard
      titulo={nombre}
      componente={
        <Box
            sx={{
              bgcolor: "action.hover",
              borderRadius: 2,
              px: 2,
              py: 2,
            }}
          >
            <Typography
              variant="body1"
              sx={{whiteSpace: "pre-wrap", wordBreak: "break-word" }}
            >
              {texto || "Sin datos"}
            </Typography>
        </Box>
      }
    />
  )
}
