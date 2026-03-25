import {
  parseGuessStatusInput,
  parseSubmitGuessInput,
} from './inputValidation'

describe('inputValidation dayKey window', () => {
  const originalNodeEnv = process.env.NODE_ENV

  afterAll(() => {
    process.env.NODE_ENV = originalNodeEnv
  })

  it('rejects far-future day keys in production', () => {
    process.env.NODE_ENV = 'production'

    expect(() =>
      parseGuessStatusInput({
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        dayKey: '2099-01-01',
      }),
    ).toThrow('Invalid day key.')
  })

  it('allows broad day keys outside production', () => {
    process.env.NODE_ENV = 'test'

    expect(() =>
      parseSubmitGuessInput({
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        dayKey: '2099-01-01',
        lat: 0,
        lng: 0,
        viewMode: 'map',
      }),
    ).not.toThrow()
  })
})
