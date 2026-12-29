import { useEffect, useState } from 'react'
import { defaultHomeFields, filterHomeFields } from './homeFields'

export default function useHomeFields() {
  const [fields, setFields] = useState(defaultHomeFields)
  useEffect(() => {
    fetch('/api/home-fields').then(r => r.ok ? r.json() : null).then(value => {
      const visible = filterHomeFields(value)
      if (visible.length) setFields(visible)
    }).catch(() => {})
  }, [])
  return fields
}
