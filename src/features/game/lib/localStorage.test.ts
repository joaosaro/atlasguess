import { STORAGE_KEYS } from './localStorage'

describe('renderer preference storage', () => {
  it('does not expose the retired view-mode key', () => {
    expect(STORAGE_KEYS).not.toHaveProperty('viewMode')
  })
})
