import type { CountryOption } from '../types'
import { Button } from '../../../components/ui/Button'
import { SelectField } from '../../../components/ui/SelectField'

interface DevGameControlsProps {
  isVisible: boolean
  overrideIso2: string
  countryOptions: CountryOption[]
  onOverrideChange: (iso2: string) => void
  onResetLocalGuess: () => void
}

export function DevGameControls({
  isVisible,
  overrideIso2,
  countryOptions,
  onOverrideChange,
  onResetLocalGuess,
}: DevGameControlsProps) {
  if (!isVisible) {
    return null
  }

  return (
    <section className="dev-country-override">
      <div className="dev-country-actions">
        <SelectField
          id="dev-country-select"
          label="Dev target override"
          className="dev-country-select"
          shellClassName="dev-country-field"
          value={overrideIso2}
          onChange={(event) => onOverrideChange(event.target.value)}
        >
          <option value="">Daily target</option>
          {countryOptions.map((country) => (
            <option key={country.iso2} value={country.iso2}>
              {country.name}
            </option>
          ))}
        </SelectField>
        <Button variant="danger" className="dev-country-reset" onClick={onResetLocalGuess}>
          Reset
        </Button>
      </div>
    </section>
  )
}
