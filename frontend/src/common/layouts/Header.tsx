import { AppBar, Toolbar, Box, Typography } from "@mui/material"
import { useNavigate } from "react-router-dom"
import { APP_BASE_PATH } from "../appBasePath"

export const Header = () => {
  const navigate = useNavigate();
  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        backgroundColor: "#005cc6",
      }}
    >
      <Toolbar variant="dense" sx={{ minHeight: 56, py: 1, gap: 1.5 }}>
      <Box
        component="img"
        src={`${APP_BASE_PATH}azul.png`}
        alt="Municipalidad de Rosario"
        onClick={() => navigate("/solicitud/")}
        sx={{
          height: { xs: 32, sm: 40 },
          width: "auto",
          maxWidth: { xs: 80, sm: 120 },
          objectFit: 'contain',
          flexShrink: 0,
          cursor: "pointer",
        }}
      />
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              lineHeight: 1.2,
            }}
          >
            Servicio Local de Promoción y Protección de Derechos de Niñas, Niños y Adolescentes
          </Typography>

          <Typography
            variant="body2"
            sx={{
              lineHeight: 1.2,
              opacity: 0.9,
            }}
          >
            Municipalidad de Rosario
          </Typography>
        </Box>
      </Toolbar>
    </AppBar>
  )
}
