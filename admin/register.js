const form = document.querySelector('#register-form')
const message = document.querySelector('#message')

function error(text) {
 message.textContent = text
 message.hidden = !text
}

try {
 if (!window.DesaDemo) throw Error('Penyimpanan demo tidak tersedia. Muat ulang halaman.')
 document.querySelector('#login-link').hidden = window.DesaDemo.profiles().length === 0
} catch (cause) { error(cause.message || 'Browser tidak dapat membuka penyimpanan demo.') }

form.addEventListener('submit', event => {
 event.preventDefault()
 error('')
 try {
  if (!window.DesaDemo) throw Error('Penyimpanan demo tidak tersedia.')
  window.DesaDemo.createProfile(form.elements.name.value, form.elements.username.value)
  location.replace('/admin/#dashboard')
 } catch (cause) { error(cause.message || 'Akun demo tidak dapat dibuat.') }
})
