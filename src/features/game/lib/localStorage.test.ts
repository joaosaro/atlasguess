import {
  getStoredMapBorders,
  setStoredMapBorders,
  STORAGE_KEYS,
} from './localStorage'

describe('renderer preference storage', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('does not expose the retired view-mode key', () => {
    expect(STORAGE_KEYS).not.toHaveProperty('viewMode')
  })

  it('defaults missing or invalid border preferences to on', () => {
    expect(getStoredMapBorders()).toBe('on')

    window.localStorage.setItem(STORAGE_KEYS.mapBorders, 'invalid')

    expect(getStoredMapBorders()).toBe('on')
  })

  it('stores valid border preferences', () => {
    setStoredMapBorders('off')

    expect(window.localStorage.getItem(STORAGE_KEYS.mapBorders)).toBe('off')
    expect(getStoredMapBorders()).toBe('off')
  })
})
