// middleware.ts (PROJE KÖKÜNDE)
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export function middleware(_req: NextRequest) {
  // Şimdilik sadece geçiş yapalım; kural ekleyeceğimiz zaman genişletiriz.
  return NextResponse.next()
}

export const config = {
  // Hangi path'lerde çalışacağını burada belirtiyoruz
  matcher: ['/auth/:path*', '/profile/:path*', '/tap/:path*', '/round/:path*', '/game/:path*'],
}
