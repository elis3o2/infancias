import { Alert, Button, CircularProgress, Paper, Stack, TextField, Typography } from "@mui/material"
import SearchRoundedIcon from "@mui/icons-material/SearchRounded"
import { AlertMessage } from "@/common/components"
import { InstitucionCard } from "@/features/domicilio"
import type { SolicitudCrud } from "../types"
import { ArchivoVistaCard } from "../Archivo"
import { ContactoCard } from "../Contacto"
import { DescripcionCard } from "../Motivo"
import { AceptarButtons } from "./AceptarButtons"
import { DatosSinAsignarSolicitud } from "../Personas"
import { RelacionesAdolescentesCard } from "../Personas"
import { AdolescenteRevisionCard } from "./AdolescenteRevisionCard"
import { AgregarFamiliarValidacion } from "./AgregarFamiliarValidacion"
import { HistoriaClinicaCard } from "./HistoriaClinicaCard"
import { useSolicitudValidacion } from "./useSolicitudValidacion"
import { EstadoHistoriasClinicas } from "@/features/persona"

export const SolicitudValidar = ({ solicitud }: { solicitud: SolicitudCrud }) => {
  const validacion = useSolicitudValidacion(solicitud)
  const { ciudadanos, buscando } = validacion
  return (
    <Stack spacing={{ xs: 2, sm: 3 }}>
      <ContactoCard telefono={solicitud.telefono} correo={solicitud.correo} />
      {solicitud.institucion && <InstitucionCard institucion={solicitud.institucion} />}
      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3, bgcolor: "action.hover" }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { sm: "center" } }}>
          <Stack spacing={0.5}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Verificar identidad y antecedentes</Typography>
            <Typography variant="body2" color="text.secondary">
              Revisá cada adolescente junto con sus familiares e instituciones de referencia.
            </Typography>
          </Stack>
          <Button variant="contained" onClick={validacion.buscar} disabled={buscando}
            startIcon={buscando ? <CircularProgress size={16} color="inherit" /> : <SearchRoundedIcon />}>
            {buscando ? "Buscando..." : ciudadanos && validacion.hayPendientes ? "Continuar búsqueda" : ciudadanos ? "Actualizar datos" : "Buscar datos"}
          </Button>
        </Stack>
        {validacion.errorBusqueda && <Alert severity="warning" sx={{ mt: 2 }}>{validacion.errorBusqueda}</Alert>}
        {ciudadanos && validacion.hayPendientes && <Alert severity="info" sx={{ mt: 2 }}>
          Los datos obtenidos se conservan mientras permanezcas en esta pantalla. Continuar consulta solamente
          a las personas pendientes. Si se alcanzó el límite, esperá el tiempo indicado antes de continuar.
        </Alert>}
      </Paper>
      <EstadoHistoriasClinicas {...validacion.historias} />

      <RelacionesAdolescentesCard adolescentes={solicitud.adolescentes} relaciones_adolescentes={solicitud.relaciones_adolescentes} />

      {solicitud.adolescentes.map((adolescente) => (
        <AdolescenteRevisionCard key={adolescente.id} adolescente={adolescente}
          revision={validacion.revisiones[adolescente.id]}
          onChange={(cambios) => validacion.actualizar(adolescente.id, cambios)}
          resultado={ciudadanos?.adolescentes.find((resultado) => resultado.id === adolescente.id) ?? null}
          resultadosFamiliares={ciudadanos?.familiares ?? []} />
      ))}
      <DatosSinAsignarSolicitud solicitud={solicitud} />
      <AgregarFamiliarValidacion adolescentes={solicitud.adolescentes} onAgregar={validacion.agregarFamiliar} />
      {ciudadanos && <HistoriaClinicaCard respuestas={ciudadanos.hcf}
        altaFamiliar={{ adolescentes: solicitud.adolescentes, revisiones: validacion.revisiones, onAgregar: validacion.agregarFamiliar }}
        pendiente={buscando || validacion.historias.cargando || validacion.historias.error || validacion.hayPendientes} />}
      <DescripcionCard nombre="Descripción" texto={solicitud.descripcion} />
      <TextField label="Agregar más información" value={validacion.descripcion}
        onChange={(event) => validacion.setDescripcion(event.target.value.slice(0, 256))}
        multiline minRows={2} fullWidth helperText={`${validacion.descripcion.length}/256`} />
      <ArchivoVistaCard archivos={solicitud.archivos} />

      <Alert severity="info">
        Todos los niños, niñas o adolescentes deben compartir carpeta. Si ya tienen carpetas distintas, se detendrá
        la validación y se informará el conflicto.
      </Alert>
      {validacion.familiaresSinAdolescente.length > 0 && <Alert severity="warning">
        Esta solicitud tiene familiares anteriores sin niño, niña o adolescente asociado. Es necesario asociarlos
        antes de confirmar la solicitud: {validacion.familiaresSinAdolescente.map((familiar) => `${familiar.nombre} ${familiar.apellido}`).join(", ")}.
      </Alert>}
      {validacion.hayRechazados && <Alert severity="warning">
        Para aceptar deben estar confirmados todos los niños, niñas o adolescentes y sus familiares. Revisá los datos
        rechazados o rechazá la solicitud completa.
      </Alert>}
      <AceptarButtons disabledConfirmar={!validacion.puedeAceptar} disabledRechazar={buscando}
        rechazoObligatorio={validacion.todosRechazados} onConfirmar={validacion.aceptar} onRechazar={validacion.rechazar} />
      <AlertMessage open={validacion.alerta !== null} handleClose={validacion.cerrarAlerta}
        message={validacion.alerta?.mensaje ?? ""} severity={validacion.alerta?.severity ?? "info"} />
    </Stack>
  )
}
