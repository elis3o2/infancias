import { getListadoSolicitudesUrl } from "../api"
import type { SolicitudValidadaProps } from "./types"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button, Stack } from "@mui/material"
import type { AlertSeverity } from "@/common/types"
import { AlertMessage } from "@/common/components"
import { derivarSolicitud } from "./api"
import { getSolicitudErrorMessage } from "../utils"
import { EquipoSelect } from "../Equipo"
import { DatosSolicitud } from "../Detalle/components/DatosSolicitud"
import { PersonasAdmision } from "./components/PersonasAdmision"
import { usePermisosSolicitud } from "../permissions"

export const SolicitudValidada = ({ solicitud, onActualizar }: SolicitudValidadaProps) => {
  const { puedeDerivar } = usePermisosSolicitud(solicitud)
  const navigate = useNavigate()
  const [equipoId, setEquipoId] = useState<number | null>(null)
  const [derivando, setDerivando] = useState(false)
  const [agregandoPersona, setAgregandoPersona] = useState(false)
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertMessage, setAlertMessage] = useState("")
  const [alertSeverity, setAlertSeverity] = useState<AlertSeverity>("success")

  const mostrarAlerta = (message: string, severity: AlertSeverity) => {
    setAlertMessage(message)
    setAlertSeverity(severity)
    setAlertOpen(true)
  }

  const handleDerivar = async () => {
    if (!puedeDerivar || equipoId === null || derivando || agregandoPersona) return

    try {
      setDerivando(true)
      await derivarSolicitud(solicitud.id, equipoId)
      navigate(getListadoSolicitudesUrl())
    } catch (error) {
      mostrarAlerta(
        getSolicitudErrorMessage(error, "No se pudo derivar la solicitud."),
        "error",
      )
    } finally {
      setDerivando(false)
    }
  }

  return (
    <Stack spacing={{ xs: 2, sm: 3 }}>
      <DatosSolicitud solicitud={solicitud} />
      <PersonasAdmision solicitud={solicitud} bloqueado={derivando}
        onActualizar={onActualizar} onGuardando={setAgregandoPersona} />

      {puedeDerivar && (
        <Stack spacing={2} sx={{ mt: 2 }}>
          <EquipoSelect equipoId={equipoId} onChange={setEquipoId} />
          <Button
            variant="contained"
            onClick={handleDerivar}
            disabled={equipoId === null || derivando || agregandoPersona}
          >
            {derivando ? "Derivando..." : "Derivar"}
          </Button>
        </Stack>
      )}

      <AlertMessage
        open={alertOpen}
        handleClose={() => setAlertOpen(false)}
        message={alertMessage}
        severity={alertSeverity}
      />
    </Stack>
  )
}
