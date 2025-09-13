import { useState, useEffect } from 'react'

export function useLocalStorageList(key: string, initialValue: string[]) {
  const [list, setList] = useState<string[]>(() => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(list))
  }, [key, list])

  return [list, setList] as const
}
