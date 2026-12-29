import { useEffect, useState } from 'react'
import { defaultHomeFields, filterHomeFields } from './homeFields'

export default function useHomeFields() {
  const [fields, setFields] = useState(defaultHomeFields)
  useEffect(() => {
    fetch('/api/home-fields').then(r => r.ok ? r.json() : null).then(value => {
      const visible = filterHomeFields(value)
      if (visible.length) {
        const saved = new Map(visible.map(field => [field.name, field]))
        const defaults = defaultHomeFields.map(field => saved.get(field.name) || field)
        const custom = visible.filter(field => !defaultHomeFields.some(defaultField => defaultField.name === field.name))
        setFields([...defaults, ...custom])
      }
    }).catch(() => {})
  }, [])
  return fields
}
