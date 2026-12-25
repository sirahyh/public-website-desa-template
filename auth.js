const crypto = require('node:crypto')
const fs = require('node:fs')

class AuthError extends Error {
 constructor(message, status = 400) { super(message); this.status = status }
}

const publicUser = ({ id, name, username, role }) => ({ id, name, username, role })
const passwordHash = (password, salt) => crypto.scryptSync(password, salt, 64).toString('hex')

function createAuth(file, bootstrapPassword) {
 if (!fs.existsSync(file) && bootstrapPassword) {
  if (bootstrapPassword.length < 10) throw new Error('DESADESA_ADMIN_PASSWORD minimal 10 karakter')
  const salt = crypto.randomBytes(16).toString('hex')
  fs.writeFileSync(file, JSON.stringify([{ id: crypto.randomUUID(), name: 'Administrator', username: 'admin', role: 'admin', salt, hash: passwordHash(bootstrapPassword, salt) }], null, 2), { mode: 0o600, flag: 'wx' })
 }
 let users = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []
 if (!Array.isArray(users) || (users.length && !users.some(user => user.role === 'admin'))) throw Error('Berkas pengguna tidak valid: admin tidak tersedia')
 const sessions = new Map()
 const attempts = new Map()
 const life = 12 * 60 * 60 * 1000
 const save = next => {
  fs.writeFileSync(file + '.tmp', JSON.stringify(next, null, 2), { mode: 0o600 })
  fs.renameSync(file + '.tmp', file)
  users = next
 }
 const tokenFrom = req => req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
 const session = req => {
  const token = tokenFrom(req)
  const entry = token && sessions.get(token)
  if (!entry) return null
  if (entry.expires < Date.now()) { sessions.delete(token); return null }
  const user = users.find(item => item.id === entry.userId)
  if (!user) { sessions.delete(token); return null }
  return publicUser(user)
 }
 const invalidate = userId => {
  for (const [token, entry] of sessions) if (entry.userId === userId) sessions.delete(token)
 }
 const requireUser = req => {
  const user = session(req)
  if (!user) throw new AuthError('Silakan masuk sebagai pengguna', 401)
  return user
 }
 const requireAdmin = req => {
  const user = requireUser(req)
  if (user.role !== 'admin') throw new AuthError('Hanya Admin yang dapat mengelola pengguna', 403)
  return user
 }
 const login = (username, password, remote = '') => {
  const key = remote || 'local'
  const state = attempts.get(key) || { count: 0, until: 0 }
  if (state.until > Date.now()) throw new AuthError('Terlalu banyak percobaan. Coba lagi nanti.', 429)
  const user = typeof username === 'string' ? users.find(item => item.username === username.trim().toLowerCase()) : null
  const hash = typeof password === 'string' && user ? passwordHash(password, user.salt) : null
  const valid = hash && crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(user.hash, 'hex'))
  if (!valid) {
   state.count++
   if (state.count >= 5) { state.until = Date.now() + 15 * 60 * 1000; state.count = 0 }
   attempts.set(key, state)
   throw new AuthError('Nama pengguna atau kata sandi salah', 401)
  }
  attempts.delete(key)
  const token = crypto.randomBytes(32).toString('hex')
  sessions.set(token, { userId: user.id, expires: Date.now() + life })
  return { token, user: publicUser(user), expiresIn: life }
 }
 const list = () => users.map(publicUser)
 const validateFields = (input, existing) => {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new AuthError('Data pengguna tidak valid')
  const name = typeof input.name === 'string' ? input.name.trim() : ''
  const username = typeof input.username === 'string' ? input.username.trim().toLowerCase() : ''
  const role = input.role
  if (!name || name.length > 80) throw new AuthError('Nama pengguna wajib diisi, maksimal 80 karakter')
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) throw new AuthError('Username harus 3–32 karakter: huruf kecil, angka, titik, garis bawah, atau tanda hubung')
  if (!['admin', 'editor'].includes(role)) throw new AuthError('Peran pengguna tidak valid')
  if (users.some(user => user.username === username && user.id !== existing?.id)) throw new AuthError('Username sudah dipakai', 409)
  if (!existing || input.password) {
   if (typeof input.password !== 'string' || input.password.length < 10 || input.password.length > 128) throw new AuthError('Kata sandi harus 10–128 karakter')
  }
  return { name, username, role }
 }
 const create = input => {
  if (!users.length) throw new AuthError('Buat akun Admin pertama melalui halaman login', 403)
  const fields = validateFields(input)
  const salt = crypto.randomBytes(16).toString('hex')
  const user = { id: crypto.randomUUID(), ...fields, salt, hash: passwordHash(input.password, salt) }
  save([...users, user])
  return publicUser(user)
 }
 const update = (id, input, actorId) => {
  const existing = users.find(user => user.id === id)
  if (!existing) throw new AuthError('Pengguna tidak ditemukan', 404)
  const fields = validateFields(input, existing)
  if (existing.id === actorId && fields.role !== 'admin') throw new AuthError('Admin tidak dapat menurunkan peran akunnya sendiri')
  if (existing.role === 'admin' && fields.role !== 'admin' && users.filter(user => user.role === 'admin').length === 1) throw new AuthError('Minimal satu Admin harus tersedia')
  const changed = { ...existing, ...fields }
  if (input.password) {
   changed.salt = crypto.randomBytes(16).toString('hex')
   changed.hash = passwordHash(input.password, changed.salt)
  }
  save(users.map(user => user.id === id ? changed : user))
  invalidate(id)
  return publicUser(changed)
 }
 const remove = (id, actorId) => {
  const existing = users.find(user => user.id === id)
  if (!existing) throw new AuthError('Pengguna tidak ditemukan', 404)
  if (id === actorId) throw new AuthError('Admin tidak dapat menghapus akunnya sendiri')
  if (existing.role === 'admin' && users.filter(user => user.role === 'admin').length === 1) throw new AuthError('Minimal satu Admin harus tersedia')
  save(users.filter(user => user.id !== id))
  invalidate(id)
 }
 const setup = input => {
  if (users.length) throw new AuthError('Akun Admin sudah dibuat', 409)
  const fields = validateFields({ ...input, role: 'admin' })
  const salt = crypto.randomBytes(16).toString('hex')
  const user = { id: crypto.randomUUID(), ...fields, salt, hash: passwordHash(input.password, salt) }
  try { fs.writeFileSync(file, JSON.stringify([user], null, 2), { mode: 0o600, flag: 'wx' }) }
  catch (error) { if (error.code === 'EEXIST') throw new AuthError('Akun Admin sudah dibuat', 409); throw error }
  users = [user]
  return login(user.username, input.password)
 }
 return { setupRequired: () => users.length === 0, setup, session, requireUser, requireAdmin, login, logout: req => { const token = tokenFrom(req); if (token) sessions.delete(token) }, list, create, update, remove }
}

module.exports = { createAuth, AuthError }
