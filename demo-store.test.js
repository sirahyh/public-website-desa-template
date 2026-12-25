const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { execFileSync } = require('node:child_process')
const crypto = require('node:crypto')

function storage() {
 const values = new Map()
 return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: key => values.delete(key) }
}

function database() {
 const values = new Map()
 let created = false
 return {
  open() {
   const request = {}
   const db = {
    createObjectStore() {}, close() {},
    transaction() {
     const transaction = {}
     transaction.objectStore = () => Object.fromEntries(['get', 'put', 'delete'].map(method => [method, value => {
      const operation = {}
      queueMicrotask(() => {
       if (method === 'get') operation.result = values.get(value)
       if (method === 'put') values.set(value.id, value)
       if (method === 'delete') values.delete(value)
       operation.onsuccess?.()
       queueMicrotask(() => transaction.oncomplete?.())
      })
      return operation
     }]))
     return transaction
    },
   }
   queueMicrotask(() => {
    request.result = db
    if (!created) { created = true; request.onupgradeneeded?.() }
    request.onsuccess?.()
   })
   return request
  },
 }
}

test('dua ruang demo memakai konten terpisah dan reset kembali ke data awal', async () => {
 const browser = { localStorage: storage(), indexedDB: database(), crypto }
 vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'demo-store.js'), 'utf8'), { window: browser, structuredClone })
 const demo = browser.DesaDemo
 const base = { nama: 'Desa awal', berita: [] }
 assert.equal((await demo.loadContent(base)).nama, 'Desa awal')
 const pertama = demo.createProfile('Pengunjung Satu', 'satu')
 await demo.saveContent({ ...base, nama: 'Desa pertama' })
 const kedua = demo.createProfile('Pengunjung Dua', 'dua')
 assert.throws(() => demo.createProfile('Pengunjung Lain', 'satu'), /sudah dipakai/)
 assert.equal((await demo.loadContent(base)).nama, 'Desa awal')
 await demo.saveContent({ ...base, nama: 'Desa kedua' })
 demo.selectProfile(pertama.id)
 assert.equal((await demo.loadContent(base)).nama, 'Desa pertama')
 await demo.resetContent()
 assert.equal((await demo.loadContent(base)).nama, 'Desa awal')
 demo.selectProfile(kedua.id)
 assert.equal((await demo.loadContent(base)).nama, 'Desa kedua')
 demo.logout()
 assert.equal((await demo.loadContent(base)).nama, 'Desa awal')
 assert.equal(demo.profiles().length, 2)
 const expired = demo.profiles().map(item => item.id === pertama.id ? { ...item, expiresAt: Date.now() - 1 } : item)
 browser.localStorage.setItem('desa-demo-profiles-v1', JSON.stringify(expired))
 assert.equal(demo.profiles().length, 1)
 assert.throws(() => demo.selectProfile(pertama.id), /berakhir/)
})

test('hasil build hanya memuat aset statis dan data dasar dari Git', () => {
 execFileSync(process.execPath, ['build-demo.js'], { cwd: __dirname })
 const output = path.join(__dirname, 'dist')
 for (const name of ['index.html','content.js','app.js','demo-store.js','demo-bootstrap.js','admin/index.html','admin/login.html','admin/register.html','admin/register.js','images/desa.jpg']) assert.equal(fs.existsSync(path.join(output, name)), true, name)
 for (const name of ['server.js','auth.js','users.json','data.json','mobile']) assert.equal(fs.existsSync(path.join(output, name)), false, name)
 const expected = require('./content')
 const script = fs.readFileSync(path.join(output, 'content.js'), 'utf8')
 assert.match(script, /^const desa = /)
 const built = JSON.parse(vm.runInNewContext(script + '\nJSON.stringify(desa)'))
 assert.deepEqual(built, require('./server').validate(expected))
})

test('halaman publik memuat data demo sebelum skrip halaman dan grafik', async () => {
 const source = fs.readFileSync(path.join(__dirname, 'demo-bootstrap.js'), 'utf8')
 const loaded = []
 const data = { nama: 'Data awal' }
 const document = {
  createElement: () => ({}),
  body: { append(script) { loaded.push(script.src); if (script.onload) queueMicrotask(script.onload) } },
 }
 vm.runInNewContext(source, { window: { DesaDemo: { loadContent: async () => ({ nama: 'Data demo' }) } }, desa: data, document, location: { pathname: '/infografis.html' }, console })
 await new Promise(resolve => setImmediate(resolve))
 assert.equal(data.nama, 'Data demo')
 assert.deepEqual(loaded, ['/app.js', '/infografis.js'])
})

test('login dan penyimpanan admin demo tidak memanggil API server', async () => {
 const loginDocument = { querySelector: () => ({ hidden: true }), addEventListener() {} }
 const profile = { id: 'demo-1', name: 'Pengunjung Demo' }
 const demo = { currentProfile: () => null, profiles: () => [], loadContent: async value => structuredClone(value), saveContent: async value => { demo.saved = value } }
 const noFetch = () => { throw Error('Demo tidak boleh memanggil API') }
 let destination = ''
 vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'admin/login.js'), 'utf8'), { window: { DesaDemo: demo }, document: loginDocument, location: { replace(url) { destination = url } }, sessionStorage: storage(), fetch: noFetch })
 assert.equal(destination, '/admin/register.html')

 const list = { children: [], replaceChildren() { this.children = [] }, append(child) { this.children.push(child) }, querySelector() { return this.children[0] } }
 const loginView = new Map([['#previous-list', list]])
 const handlers = {}
 const existingDocument = {
  querySelector(selector) {
   if (!loginView.has(selector)) loginView.set(selector, { hidden: true, textContent: '' })
   return loginView.get(selector)
  },
  createElement() { return { dataset: {}, append() {}, focus() {} } },
  createTextNode(value) { return value },
  addEventListener(type, callback) { handlers[type] = callback },
 }
 demo.profiles = () => [{ ...profile, username: 'pengunjung', expiresAt: Date.now() + 60000 }]
 vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'admin/login.js'), 'utf8'), { window: { DesaDemo: demo }, document: existingDocument, location: { replace(url) { destination = url } }, sessionStorage: storage(), fetch: noFetch })
 assert.equal(loginView.get('#form-title').textContent, 'Masuk ke akun demo')
 assert.equal(loginView.get('#register-link').hidden, false)
 assert.equal(list.children.length, 1)
 demo.selectProfile = id => { assert.equal(id, profile.id) }
 handlers.click({ target: { closest: () => list.children[0] } })
 assert.equal(destination, '/admin/#dashboard')

 demo.currentProfile = () => profile
 demo.profiles = () => [profile]
 const nodes = new Map()
 const document = {
  querySelector(selector) {
   if (!nodes.has(selector)) nodes.set(selector, { innerHTML: '', open: false, close() {} })
   return nodes.get(selector)
  },
  addEventListener() {},
  body: { classList: { remove() {} } },
 }
 const context = { window: { DesaDemo: demo, addEventListener() {} }, document, location: { hash: '', replace(url) { destination = url } }, sessionStorage: storage(), desa: require('./content'), icons: { FileText: '' }, fetch: noFetch, structuredClone, setTimeout() {} }
 vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'admin/app.js'), 'utf8'), context)
 await new Promise(resolve => setImmediate(resolve))
 assert.match(nodes.get('#app').innerHTML, /Pengunjung Demo · Demo/)
 assert.doesNotMatch(nodes.get('#app').innerHTML, /Pengelolaan Pengguna/)
 const changed = { ...require('./content'), nama: 'Desa dari browser' }
 await context.save(changed)
 assert.equal(demo.saved.nama, 'Desa dari browser')
 context.showLogin()
 assert.equal(destination, '/admin/login.html')
})

test('halaman daftar membuat akun demo baru melalui penyimpanan browser', () => {
 let onSubmit
 let destination = ''
 const calls = []
 const form = { elements: { name: { value: 'Warga Baru' }, username: { value: 'wargabaru' } }, addEventListener(type, callback) { if (type === 'submit') onSubmit = callback } }
 const message = { textContent: '', hidden: true }
 const link = { hidden: true }
 const document = { querySelector(selector) { return selector === '#register-form' ? form : selector === '#message' ? message : link } }
 const demo = { profiles: () => [], createProfile: (...args) => calls.push(args) }
 vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'admin/register.js'), 'utf8'), { window: { DesaDemo: demo }, document, location: { replace(url) { destination = url } } })
 onSubmit({ preventDefault() {} })
 assert.deepEqual(calls, [['Warga Baru', 'wargabaru']])
 assert.equal(destination, '/admin/#dashboard')
})
