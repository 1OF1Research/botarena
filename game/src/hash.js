export function hash(log) {
  let value = 0xcbf29ce484222325n
  for (const byte of new TextEncoder().encode(JSON.stringify(log))) {
    value = BigInt.asUintN(64, (value ^ BigInt(byte)) * 0x100000001b3n)
  }
  return value.toString(16).padStart(16, '0')
}
