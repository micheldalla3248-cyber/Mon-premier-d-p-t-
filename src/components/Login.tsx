import React, { useState } from 'react'

interface LoginProps {
  onLogin: (username: string) => void
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (username.trim()) {
      onLogin(username.trim())
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col items-center justify-center min-h-screen gap-4">
      <h2 className="text-xl font-bold">Connexion</h2>
      <input
        type="text"
        value={username}
        onChange={e => setUsername(e.target.value)}
        placeholder="Nom d'utilisateur"
        className="px-3 py-2 rounded-lg border dark:bg-gray-800"
      />
      <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Se connecter</button>
    </form>
  )
}
