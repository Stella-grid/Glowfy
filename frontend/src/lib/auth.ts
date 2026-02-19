import { apiRequest } from './api'

export type Role = 'client' | 'owner' | 'admin'

export type Me = {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: Role
}

export async function login(username: string, password: string): Promise<void> {
  const data = await apiRequest<{ access: string; refresh: string }>(
    '/auth/token/',
    'POST',
    { username, password },
    { auth: false }
  )
  localStorage.setItem('glowfy_access_token', data.access)
  localStorage.setItem('glowfy_refresh_token', data.refresh)
}

export async function register(input: {
  username: string
  email?: string
  password: string
  first_name?: string
  last_name?: string
  role: Role
}): Promise<void> {
  await apiRequest('/auth/register/', 'POST', input, { auth: false })
}

export function logout(): void {
  localStorage.removeItem('glowfy_access_token')
  localStorage.removeItem('glowfy_refresh_token')
}

export async function getMe(): Promise<Me> {
  return apiRequest<Me>('/auth/me/', 'GET')
}
