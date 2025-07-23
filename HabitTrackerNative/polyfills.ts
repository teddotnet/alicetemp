import 'react-native-get-random-values'
import { crypto as rnCrypto } from 'react-native-webcrypto'
import * as ExpoCrypto from 'expo-crypto'

if (!('crypto' in globalThis)) {
  // @ts-ignore
  globalThis.crypto = rnCrypto || {}
} else {
  if (rnCrypto) {
    for (const k in rnCrypto) {
      // @ts-ignore
      globalThis.crypto[k] = (rnCrypto as any)[k]
    }
  }
}

// helper turn hex to arraybuffer
function hexToArrayBuffer(hex: string): ArrayBuffer {
  const arr = new Uint8Array(hex.length / 2)
  for (let i = 0; i < arr.length; i++) {
    arr[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  }
  return arr.buffer
}

// make sure subtle is there
// @ts-ignore
if (!globalThis.crypto.subtle) {
  // @ts-ignore
  globalThis.crypto.subtle = {}
}

// add digest if missing (only sha256 works rn)
if (typeof (globalThis.crypto as any).subtle.digest !== 'function') {
  // @ts-ignore
  globalThis.crypto.subtle.digest = async (algorithm: any, data: BufferSource) => {
    const name = typeof algorithm === 'string' ? algorithm : algorithm?.name
    if (!name) throw new TypeError('algo name needed')
    const algo = String(name).toUpperCase()
    if (algo !== 'SHA-256') throw new Error('only sha256 supportd')

    const buf = data instanceof ArrayBuffer ? data : (data as ArrayBufferView).buffer
    const bytes = new Uint8Array(buf)
    let s = ''
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i])

    const hex = await ExpoCrypto.digestStringAsync(
      ExpoCrypto.CryptoDigestAlgorithm.SHA256,
      s,
      { encoding: ExpoCrypto.CryptoEncoding.HEX }
    )
    return hexToArrayBuffer(hex)
  }
}

console.log(
  'polyfills:',
  'crypto', typeof globalThis.crypto,
  'subtle', !!(globalThis.crypto as any)?.subtle,
  'digest', typeof (globalThis.crypto as any)?.subtle?.digest
)
