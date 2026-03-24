import { useState } from 'react'
import { ToggleGroup } from './ToggleGroup'

export const Modes = () => {
  const [mode, setMode] = useState<'globe' | 'map'>('globe')

  return (
    <div className="stack-md">
      <ToggleGroup
        label="View mode"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'globe', label: 'Globe' },
          { value: 'map', label: 'Map' },
        ]}
      />
      <p className="panel-copy">Active mode: {mode}</p>
    </div>
  )
}

export const Compact = () => {
  const [step, setStep] = useState<'country' | 'capital'>('country')

  return (
    <ToggleGroup
      size="sm"
      label="Challenge step"
      value={step}
      onChange={setStep}
      options={[
        { value: 'country', label: 'Country' },
        { value: 'capital', label: 'Capital' },
      ]}
    />
  )
}
