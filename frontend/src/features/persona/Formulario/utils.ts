export function correoEsValido(correo: string) : boolean {
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return correo.trim() !== "" && EMAIL_REGEX.test(correo.trim())
}


