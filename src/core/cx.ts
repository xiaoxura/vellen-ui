/** Join truthy class names with zero dependencies. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  let out = ''
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i]
    if (!part) continue
    out = out ? `${out} ${part}` : part
  }
  return out
}
