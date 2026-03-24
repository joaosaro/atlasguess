import { render, screen } from '@testing-library/react'
import { DesignSystemPage } from './design-system'

describe('design system route', () => {
  it('renders the internal inventory without game data', () => {
    render(<DesignSystemPage />)

    expect(screen.getByRole('heading', { level: 1, name: 'Design System' })).toBeTruthy()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Shared card surface' }),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Primary' })).toBeTruthy()
  })
})
