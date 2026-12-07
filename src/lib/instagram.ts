/**
 * Saca el usuario de Instagram de lo que pegue el vendedor:
 * "https://www.instagram.com/dondeellucho/?igsh=abc", "instagram.com/dondeellucho", "@dondeellucho" o "dondeellucho".
 * Devuelve null si no parece un usuario válido.
 */
export function usuarioInstagram(input: string): string | null {
  let v = input.trim()
  if (!v) return null
  const m = v.match(/instagram\.com\/([^/?#\s]+)/i)
  if (m) v = m[1]
  v = v.replace(/^@/, '').replace(/\/+$/, '')
  if (['p', 'reel', 'reels', 'stories', 'explore'].includes(v.toLowerCase())) return null
  return /^[A-Za-z0-9._]{1,30}$/.test(v) ? v.toLowerCase() : null
}

export const linkInstagram = (usuario: string) => `https://instagram.com/${usuario}`
