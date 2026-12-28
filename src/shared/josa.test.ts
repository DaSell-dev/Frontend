import { withRo } from './josa'

describe('으로/로', () => {
  it('받침에 따라 붙인다', () => {
    expect(withRo('망원동')).toBe('망원동으로')
    expect(withRo('서교')).toBe('서교로')
    expect(withRo('을지로1가')).toBe('을지로1가로')
    expect(withRo('신월')).toBe('신월로')
    expect(withRo('Seoul')).toBe('Seoul(으)로')
  })
})
