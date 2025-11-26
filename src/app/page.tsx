'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'

export default function Page() {
  const [game, setGame] = useState<any>(null)
  const [round, setRound] = useState<any>(null)
  const [remaining, setRemaining] = useState<string>('--:--:--:--')
  const [msg, setMsg] = useState<string>('')

  // ✅ Verileri çek
  useEffect(() => {
    const fetchData = async () => {
      const gRes = await fetch('/api/game/state')
      const gameData = await gRes.json()
      setGame(gameData)

      const rRes = await fetch('/api/round/state')
      const roundData = await rRes.json()
      setRound(roundData)
    }

    fetchData()
  }, [])

  // ✅ Geri sayım hesapla
  useEffect(() => {
    if (!round?.ends_at) return

    const interval = setInterval(() => {
      const now = new Date().getTime()
      const end = new Date(round.ends_at).getTime()
      const diff = end - now

      if (diff <= 0) {
        setRemaining('00 : 00 : 00 : 00')
        clearInterval(interval)
        return
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
      const mins = Math.floor((diff / (1000 * 60)) % 60)
      const secs = Math.floor((diff / 1000) % 60)

      setRemaining(
        `${String(days).padStart(2, '0')} : ${String(hours).padStart(2, '0')} : ${String(mins).padStart(2, '0')} : ${String(secs).padStart(2, '0')}`
      )
    }, 1000)

    return () => clearInterval(interval)
  }, [round])

  // ✅ TAP işlemi (her roundda 1 kez)
  const handleTap = async () => {
    if (!game || !round) return

    try {
      const user_id = '6d44cacf-3fb7-4e54-9afb-79861a89d8c0' // geçici kullanıcı
      const res = await fetch('/api/tap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          game_id: game.id,
          user_id,
          round_key: round.round_key,
        }),
      })

      const data = await res.json()
      if (data.error === 'Already tapped this round') {
        setMsg('⚠️ Bu turda zaten tıkladın!')
      } else if (data.success) {
        setMsg('✅ Tıklama kaydedildi!')
      } else {
        setMsg('❌ Veritabanı hatası!')
      }
    } catch (e) {
      setMsg('⚠️ Sunucu hatası!')
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-rose-100 text-gray-900">
      <h1 className="text-6xl font-extrabold text-red-700 mb-6">TAPFINALE</h1>

      <p className="text-xl mb-3">
        Durum: <span className="font-semibold">{game?.status || '...'}</span>
      </p>

      <div className="font-mono text-6xl tracking-widest bg-black text-green-400 px-10 py-4 rounded-lg shadow-lg mb-8">
        {remaining}
      </div>

      <button
        onClick={handleTap}
        className="bg-red-600 text-white font-bold py-4 px-12 rounded-2xl hover:bg-red-700 text-2xl"
      >
        TAP
      </button>

      {msg && (
        <div className="mt-5 text-lg px-5 py-2 bg-green-100 text-green-800 rounded-xl shadow">
          {msg}
        </div>
      )}

      <p className="mt-12 text-gray-500 text-sm">
        (Bu ekran Supabase’ten canlı gelen oyun durumunu gösterir)
      </p>
    </div>
  )
}
