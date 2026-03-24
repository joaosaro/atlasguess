import { fireEvent, render, screen } from '@testing-library/react'
import { Button } from './Button'
import { ToggleGroup } from './ToggleGroup'

describe('ui primitives', () => {
  it('renders button variants with semantic classes', () => {
    render(
      <Button variant="secondary" size="sm">
        Secondary action
      </Button>,
    )

    expect(
      screen.getByRole('button', { name: 'Secondary action' }).className,
    ).toContain('button-secondary')
    expect(
      screen.getByRole('button', { name: 'Secondary action' }).className,
    ).toContain('button-sm')
  })

  it('changes the selected toggle option through the shared toggle group', () => {
    const onChange = vi.fn()

    render(
      <ToggleGroup
        label="View mode"
        value="globe"
        onChange={onChange}
        options={[
          { value: 'globe', label: 'Globe' },
          { value: 'map', label: 'Map' },
        ]}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Map' }))

    expect(onChange).toHaveBeenCalledWith('map')
  })
})
