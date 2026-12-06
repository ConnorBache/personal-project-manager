const { createHash, randomBytes, scrypt, timingSafeEqual } = require('node:crypto')
const { promisify } = require('node:util')

const derivePasswordHash = promisify(scrypt)

async function hashPassword(password) {
    const salt = randomBytes(16).toString('hex')
    const hash = await derivePasswordHash(password, salt, 64)
    return [salt, hash.toString('hex')].join(':')
}

async function passwordMatches(password, storedHash) {
    const [salt, hexHash] = storedHash.split(':')
    if (!salt || !hexHash) return false

    const expected = Buffer.from(hexHash, 'hex')
    const actual = await derivePasswordHash(password, salt, 64)
    return expected.length === actual.length && timingSafeEqual(expected, actual)
}

function createLoginToken() {
    const randomNumber = randomBytes(8).readBigUInt64BE()
    return Number(randomNumber >> 11n)
}

function hashLoginToken(token) {
    return createHash('sha256').update(String(token)).digest()
}

module.exports = { hashPassword, passwordMatches, createLoginToken, hashLoginToken }
