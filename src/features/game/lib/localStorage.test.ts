import { clearStoredGameState, STORAGE_KEYS } from './localStorage'

describe('renderer preference storage', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('does not expose or migrate the retired view-mode key', () => {
    window.localStorage.setItem('atlasguess:viewMode', 'globe')
    window.localStorage.setItem(STORAGE_KEYS.clientUserId, 'client-id')

    expect(STORAGE_KEYS).not.toHaveProperty('viewMode')

    clearStoredGameState()

    expect(window.localStorage.getItem(STORAGE_KEYS.clientUserId)).toBeNull()
    expect(window.localStorage.getItem('atlasguess:viewMode')).toBe('globe')
  })
})
