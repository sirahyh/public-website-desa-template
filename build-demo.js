const fs = require('node:fs')
const path = require('node:path')
const { validate } = require('./server')

const root = __dirname
const output = path.join(root, 'dist')
const pages = ['index','artikel','berita','profil-desa','pemerintahan','potensi-desa','galeri','infografis','apb-desa','layanan-desa','kontak']
const rootAssets = [...pages.map(name => name + '.html'), 'app.js','infografis.js','demo-store.js','demo-bootstrap.js','style.css','logo.svg']
const adminAssets = ['index.html','login.html','register.html','app.js','login.js','register.js','icons.js','style.css','login.css','logo.svg','landscape.svg']

fs.rmSync(output, { recursive: true, force: true })
fs.mkdirSync(path.join(output, 'admin'), { recursive: true })
for (const name of rootAssets) fs.copyFileSync(path.join(root, name), path.join(output, name))
for (const name of adminAssets) fs.copyFileSync(path.join(root, 'admin', name), path.join(output, 'admin', name))
fs.cpSync(path.join(root, 'images'), path.join(output, 'images'), { recursive: true })

const content = validate(require('./content'))
fs.writeFileSync(path.join(output, 'content.js'), 'const desa = ' + JSON.stringify(content).replaceAll('<', '\\u003c') + ';\n')

console.log('Demo statis siap di: ' + output)
console.log('Data awal: content.js yang dilacak Git')
console.log('Folder dist berisi aset statis saja; API, akun, dan data pribadi tidak ikut.')
