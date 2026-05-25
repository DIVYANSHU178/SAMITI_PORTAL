import { useState, useCallback } from 'react'

export const useComingSoon = () => {
  const [show, setShow] = useState(false)

  const trigger = useCallback(() => {
    setShow(true)
    setTimeout(() => setShow(false), 3000)
  }, [])

  return { show, trigger }
}
