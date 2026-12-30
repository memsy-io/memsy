interface Palette {
  text: string
  comment: string
  string: string
  keyword: string
  call: string
  constant: string
  /** Parameter and key names: present, but quieter than the values beside them. */
  name: string
}

/** Code in the colours of the samples on memsy.io, with a version dark enough for white. */
function codeTheme(type: 'light' | 'dark', c: Palette) {
  const rules: Array<[string, string[]]> = [
    [c.comment, ['comment', 'punctuation.definition.comment']],
    [c.string, ['string', 'punctuation.definition.string', 'constant.character.escape']],
    [c.keyword, ['keyword', 'storage', 'variable.language', 'keyword.operator.expression', 'keyword.operator.new']],
    [c.text, ['keyword.operator', 'punctuation', 'meta.template.expression', 'string.unquoted', 'string variable']],
    [c.call, ['entity.name', 'support.function', 'support.class', 'support.type', 'meta.function-call.generic', 'entity.other.inherited-class']],
    [c.constant, ['constant.numeric', 'constant.language', 'constant.other.option', 'variable.other.constant', 'support.constant']],
    [c.name, ['variable.parameter', 'support.type.property-name', 'meta.object-literal.key', 'entity.name.tag.yaml', 'entity.other.attribute-name']],
  ]
  return {
    name: `memsy-${type}`,
    type,
    colors: { 'editor.foreground': c.text, 'editor.background': type === 'dark' ? '#0b0b0d' : '#fafafa' },
    settings: [
      { settings: { foreground: c.text } },
      ...rules.map(([foreground, scope]) => ({ scope, settings: { foreground } })),
    ],
  }
}

export const codeThemes = {
  dark: codeTheme('dark', {
    text: '#f2f2f4',
    comment: '#9a9aa3',
    string: '#ffd66b',
    keyword: '#ff86ae',
    call: '#a5b4ff',
    constant: '#ffa477',
    name: '#c4c4cc',
  }),
  light: codeTheme('light', {
    text: '#1b1b1f',
    comment: '#6a6a73',
    string: '#166b2c',
    keyword: '#c2104a',
    call: '#2a49d6',
    constant: '#a8440c',
    name: '#4b4b55',
  }),
}
