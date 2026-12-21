import type { ArchivoComponentProps } from "../types"
import { ArchivoForm } from "./ArchivoForm"
import { ArchivoView } from "./ArchivoView"
import { TitledCard } from "@/common/components"

export const ArchivoComponent = ({ archivos, setArchivos }: ArchivoComponentProps) => {

  const handleRemove = (id: number) =>
    setArchivos((prev) => prev.filter((archivo) => archivo.id !== id))

  return (
    <TitledCard
      titulo="Archivos"
      componente={<>
          <ArchivoForm archivos={archivos} setArchivos={setArchivos} />
          <ArchivoView archivos={archivos} onRemove={handleRemove} />
        </>}
    />
  )
}
