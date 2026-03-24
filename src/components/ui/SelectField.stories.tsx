import { useState } from 'react'
import { SelectField } from './SelectField'

export const Default = () => {
  const [locale, setLocale] = useState('en')

  return (
    <div className="design-system-field-demo">
      <SelectField
        id="story-locale"
        label="Language"
        hint="Preview of the shared field shell and note treatment."
        value={locale}
        onChange={(event) => setLocale(event.target.value)}
      >
        <option value="en">English</option>
        <option value="pt">Portuguese</option>
        <option value="es">Spanish</option>
      </SelectField>
    </div>
  )
}

export const ErrorState = () => (
  <div className="design-system-field-demo">
    <SelectField
      id="story-locale-error"
      label="Language"
      defaultValue=""
      error="Select a language to continue."
    >
      <option value="" disabled>
        Choose one
      </option>
      <option value="en">English</option>
      <option value="pt">Portuguese</option>
      <option value="es">Spanish</option>
    </SelectField>
  </div>
)
