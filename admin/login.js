const $ = selector => document.querySelector(selector)
const tokenKey = 'admin-desa-session'

function message(text) {
 const box = $('#message')
 box.textContent = text
 box.hidden = !text
}

function view(setup) {
 $('#form-title').textContent = setup ? 'Buat akun Admin pertama' : 'Masuk ke Admin Desa'
 $('#form-description').textContent = setup ? 'Buat akun pengelola agar kamu dapat masuk dan mulai mengatur website desa.' : 'Masukkan akun yang diberikan Admin untuk melanjutkan.'
 $('#setup-form').hidden = !setup
 $('#login-form').hidden = setup
 document.title = (setup ? 'Buat akun' : 'Masuk') + ' · Admin Desa'
 const field = setup ? $('#setup-name') : $('#login-username')
 field.focus()
}

function viewDemo() {
 const active = window.DesaDemo.currentProfile()
 if (active) { location.replace('/admin/#dashboard'); return }
 const profiles = window.DesaDemo.profiles()
 if (!profiles.length) { location.replace('/admin/register.html'); return }
 $('#form-title').textContent = 'Masuk ke akun demo'
 $('#form-description').textContent = 'Pilih akun demo yang pernah dibuat di browser ini untuk melanjutkan.'
 $('#setup-form').hidden = true
 $('#login-form').hidden = true
 document.title = 'Masuk Demo · Admin Desa'
 const list = $('#previous-list')
 list.replaceChildren()
 for (const profile of profiles) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'previous-demo'
  button.dataset.demoId = profile.id
  const info = document.createElement('span')
  const name = document.createElement('b')
  name.textContent = profile.name + (profile.username ? ' · @' + profile.username : '')
  const expiry = document.createElement('small')
  expiry.textContent = 'Berlaku sampai ' + new Date(profile.expiresAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
  info.append(name, expiry)
  button.append(info, document.createTextNode('Lanjutkan →'))
  list.append(button)
 }
 $('#previous-demos').hidden = false
 $('#register-link').hidden = false
 list.querySelector('button')?.focus()
}

async function responseJson(response) {
 const body = await response.json().catch(() => null)
 if (!response.ok) throw Error(body?.error || 'Server tidak dapat memproses permintaan.')
 return body
}

function enter(body) {
 if (!body?.token || !body?.user) throw Error('Server tidak mengirim sesi pengguna.')
 sessionStorage.setItem(tokenKey, body.token)
 location.replace('/admin/#dashboard')
}

async function start() {
 if (window.DesaDemo) {
  try { viewDemo() } catch (error) { message(error.message || 'Penyimpanan browser tidak tersedia.') }
  return
 }
 try {
  const token = sessionStorage.getItem(tokenKey)
  const response = await fetch('/api/admin/session', { headers: token ? { Authorization: 'Bearer ' + token } : {} })
  const status = await responseJson(response)
  if (status.user) { location.replace('/admin/#dashboard'); return }
  sessionStorage.removeItem(tokenKey)
  view(Boolean(status.setupRequired))
  const notice = sessionStorage.getItem('admin-desa-login-message')
  sessionStorage.removeItem('admin-desa-login-message')
  if (notice) message(notice)
 } catch (error) {
  view(false)
  message(error.message || 'Server tidak dapat dihubungi.')
 }
}

document.addEventListener('click', event => {
 const button = event.target.closest('[data-demo-id]')
 if (!button) return
 try {
  window.DesaDemo.selectProfile(button.dataset.demoId)
  location.replace('/admin/#dashboard')
 } catch (error) { message(error.message || 'Demo tidak dapat dibuka.') }
})

document.addEventListener('change', event => {
 if (!event.target.matches('[data-show-password]')) return
 event.target.closest('form').querySelectorAll('input[type="password"],input[data-visible-password]').forEach(input => {
  input.type = event.target.checked ? 'text' : 'password'
  input.toggleAttribute('data-visible-password', event.target.checked)
 })
})

document.addEventListener('submit', async event => {
 if (!['login-form', 'setup-form'].includes(event.target.id)) return
 event.preventDefault()
 message('')
 const form = event.target
 const button = form.querySelector('button[type="submit"]')
 const values = Object.fromEntries(new FormData(form))
 if (form.id === 'setup-form' && values.password !== values.confirm) { message('Kata sandi yang diulang belum sama.'); return }
 button.disabled = true
 try {
  const setup = form.id === 'setup-form'
  const response = await fetch(setup ? '/api/admin/setup' : '/api/admin/session', {
   method: 'POST', headers: { 'Content-Type': 'application/json' },
   body: JSON.stringify(setup ? { name: values.name, username: values.username, password: values.password } : { username: values.username, password: values.password }),
  })
  enter(await responseJson(response))
 } catch (error) { message(error.message || 'Gagal masuk. Coba lagi.') }
 finally { button.disabled = false }
})

start()
