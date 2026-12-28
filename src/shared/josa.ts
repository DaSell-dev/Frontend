/** 받침이 있으면 '으로', 없거나 ㄹ 받침이면 '로'. 한글이 아니면 '(으)로' */
export function withRo(word: string): string {
  const last = word.charCodeAt(word.length - 1)
  if (Number.isNaN(last) || last < 0xac00 || last > 0xd7a3) return `${word}(으)로`
  const jong = (last - 0xac00) % 28
  return `${word}${jong === 0 || jong === 8 ? '로' : '으로'}`
}
