import type { CountryOption } from '../types'

interface DevGameControlsProps {
  isVisible: boolean
  overrideIso2: string
  countryOptions: CountryOption[]
  onOverrideChange: (iso2: string) => void
}

export function DevGameControls({
  isVisible,
  overrideIso2,
  countryOptions,
  onOverrideChange,
}: DevGameControlsProps) {
  if (!isVisible) {
    return null
  }

  return (
    <section className="dev-country-override">
      <label className="dev-country-label" htmlFor="dev-country-select">
        Dev target override
      </label>
      <select
        id="dev-country-select"
        className="dev-country-select"
        value={overrideIso2}
        onChange={(event) => onOverrideChange(event.target.value)}
      >
        <option value="">Daily target</option>
        {countryOptions.map((country) => (
          <option key={country.iso2} value={country.iso2}>
            {country.name}
          </option>
        ))}
      </select>
    </section>
  )
}
