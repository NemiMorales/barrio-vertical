/** Lado mayor máximo de las fotos en la web. */
export const LADO_MAX = 1600

export interface FotoLista {
  blob: Blob
  ancho: number
  alto: number
  extension: 'webp' | 'jpg'
}

/**
 * Achica una foto en el navegador antes de subirla: lado mayor de 1600 px y WebP al 80 %
 * (o JPG si el navegador no sabe hacer WebP). Así nadie sube fotos de 5 MB.
 */
export async function comprimirFoto(archivo: File, ladoMax = LADO_MAX): Promise<FotoLista> {
  if (!archivo.type.startsWith('image/')) throw new Error('Ese archivo no es una foto.')
  const bmp = await createImageBitmap(archivo)
  const k = Math.min(1, ladoMax / Math.max(bmp.width, bmp.height))
  const ancho = Math.round(bmp.width * k)
  const alto = Math.round(bmp.height * k)
  const canvas = document.createElement('canvas')
  canvas.width = ancho
  canvas.height = alto
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Este navegador no puede achicar fotos.')
  ctx.drawImage(bmp, 0, 0, ancho, alto)
  bmp.close()
  const aBlob = (tipo: string, calidad: number) => new Promise<Blob | null>((ok) => canvas.toBlob(ok, tipo, calidad))
  let blob = await aBlob('image/webp', 0.8)
  if (blob && blob.type === 'image/webp') return { blob, ancho, alto, extension: 'webp' }
  blob = await aBlob('image/jpeg', 0.82)
  if (!blob) throw new Error('No pudimos achicar la foto.')
  return { blob, ancho, alto, extension: 'jpg' }
}

export function peso(bytes: number): string {
  if (bytes >= 1048576) return (bytes / 1048576).toFixed(1).replace('.', ',') + ' MB'
  return Math.max(1, Math.round(bytes / 1024)) + ' KB'
}
