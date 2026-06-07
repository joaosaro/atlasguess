import { STORAGE_KEYS } from './localStorage'

describe('renderer preference storage', () => {
  it('does not expose a view-mode storage key', () => {
    expect(STORAGE_KEYS).not.toHaveProperty('viewMode')
  })
})
