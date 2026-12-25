const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const vm=require('node:vm')
const {Readable}=require('node:stream')
const {createServer,validate}=require('./server')
const initial=require('./content')

function request(server,url,body,options={}){
 return new Promise((resolve,reject)=>{
  const req=Readable.from(body!==undefined?[Buffer.from(JSON.stringify(body))]:[])
  Object.assign(req,{url,method:options.method||(body!==undefined?'PUT':'GET'),headers:{host:'localhost','content-type':'application/json',...options.headers},socket:{remoteAddress:options.remoteAddress||'127.0.0.1'}})
  const res={writeHead(status,headers){this.status=status;this.headers=headers},end(data){resolve({status:this.status,body:String(data),headers:this.headers})}}
  Promise.resolve(server.listeners('request')[0](req,res)).catch(reject)
 })
}

test('API bersama melindungi penulisan dan menolak versi data lama',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'website-desa-auth-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 const file=path.join(dir,'data.json')
 const server=createServer(file,{password:'sandi-uji-123',allowLan:true})
 assert.deepEqual(JSON.parse((await request(server,'/api/admin/session')).body),{required:true,setupRequired:false,user:null})
 const initialResponse=await request(server,'/api/content')
 assert.match(initialResponse.headers.ETag,/^"[a-f0-9]{64}"$/)
 const original=JSON.parse(initialResponse.body)
 assert.equal((await request(server,'/api/content',original)).status,401)
 assert.equal((await request(server,'/api/admin/session',{username:'admin',password:'salah'},{method:'POST'})).status,401)
 const login=await request(server,'/api/admin/session',{username:'admin',password:'sandi-uji-123'},{method:'POST',headers:{host:'192.168.1.5'}})
 assert.equal(login.status,200)
 const token=JSON.parse(login.body).token
 assert.equal(JSON.parse(login.body).user.role,'admin')
 const headers={authorization:'Bearer '+token,'if-match':initialResponse.headers.ETag}
 assert.equal((await request(server,'/api/content',original,{headers:{authorization:headers.authorization}})).status,428)
 const changed=structuredClone(original)
 changed.nama='Desa dari app'
 const saved=await request(server,'/api/content',changed,{headers})
 assert.equal(saved.status,200)
 assert.notEqual(saved.headers.ETag,initialResponse.headers.ETag)
 assert.equal((await request(server,'/api/content',original,{headers})).status,409)
 assert.equal(JSON.parse((await request(server,'/api/content')).body).nama,'Desa dari app')
 assert.equal((await request(server,'/api/content',undefined,{headers:{host:'evil.example'}})).status,403)
 await request(server,'/api/admin/session',undefined,{method:'DELETE',headers:{authorization:headers.authorization}})
 assert.equal((await request(server,'/api/content',changed,{headers:{authorization:headers.authorization,'if-match':saved.headers.ETag}})).status,401)
})

test('API Node lokal membuat Admin pertama hanya dari komputer server',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'website-desa-setup-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 const file=path.join(dir,'data.json')
 const server=createServer(file,{allowLan:true})
 assert.equal(JSON.parse((await request(server,'/api/admin/session')).body).setupRequired,true)
 assert.equal((await request(server,'/admin/login.html')).status,200)
 assert.equal((await request(server,'/admin/login.js')).status,200)
 assert.equal((await request(server,'/admin/login.css')).status,200)
 assert.equal((await request(server,'/admin/register.html')).status,200)
 assert.equal((await request(server,'/admin/register.js')).status,200)
 const input={name:'Pengelola Desa',username:'pengelola',password:'rahasia-desaku-123'}
 assert.equal((await request(server,'/api/admin/setup',input,{method:'POST',remoteAddress:'192.168.1.20'})).status,403)
 assert.equal((await request(server,'/api/admin/setup',input,{method:'POST',headers:{host:'192.168.1.5'}})).status,403)
 const setup=await request(server,'/api/admin/setup',input,{method:'POST'})
 assert.equal(setup.status,201)
 assert.equal(JSON.parse(setup.body).user.role,'admin')
 assert.equal(JSON.parse((await request(server,'/api/admin/session')).body).setupRequired,false)
 assert.equal((await request(server,'/api/admin/setup',input,{method:'POST'})).status,409)
 const token=JSON.parse(setup.body).token
 assert.equal(JSON.parse((await request(server,'/api/admin/session',undefined,{headers:{authorization:'Bearer '+token}})).body).user.username,'pengelola')
 const restarted=createServer(file)
 assert.equal((await request(restarted,'/api/admin/session',{username:'pengelola',password:'rahasia-desaku-123'},{method:'POST'})).status,200)
})

test('Admin mengelola akun, Editor hanya mengelola konten, dan sesi lama dicabut',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'website-desa-users-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 const file=path.join(dir,'data.json')
 const server=createServer(file,{password:'rahasia-awal-123'})
 const login=async(username,password)=>request(server,'/api/admin/session',{username,password},{method:'POST'})
 const adminLogin=await login('admin','rahasia-awal-123')
 const adminToken=JSON.parse(adminLogin.body).token
 const adminHeaders={authorization:'Bearer '+adminToken}
 assert.equal((await request(server,'/api/admin/users')).status,401)
 const admin=JSON.parse((await request(server,'/api/admin/users',undefined,{headers:adminHeaders})).body).users[0]
 assert.equal(admin.hash,undefined)
 assert.equal((await request(server,'/api/admin/users/'+admin.id,undefined,{method:'DELETE',headers:adminHeaders})).status,400)
 assert.equal((await request(server,'/api/admin/users/'+admin.id,{name:'Administrator',username:'admin',role:'editor',password:''},{method:'PATCH',headers:adminHeaders})).status,400)
 const created=await request(server,'/api/admin/users',{name:'Editor Desa',username:'editor',role:'editor',password:'editor-rahasia-123'},{method:'POST',headers:adminHeaders})
 assert.equal(created.status,201)
 const editor=JSON.parse(created.body).user
 assert.equal(editor.hash,undefined)
 assert.equal((await request(server,'/api/admin/users',{name:'Duplikat',username:'editor',role:'editor',password:'rahasia-baru-123'},{method:'POST',headers:adminHeaders})).status,409)
 const editorLogin=await login('editor','editor-rahasia-123')
 const editorToken=JSON.parse(editorLogin.body).token
 const editorHeaders={authorization:'Bearer '+editorToken}
 assert.equal((await request(server,'/api/admin/users',undefined,{headers:editorHeaders})).status,403)
 assert.equal((await request(server,'/api/admin/users',{name:'Coba',username:'coba',role:'admin',password:'rahasia-baru-123'},{method:'POST',headers:editorHeaders})).status,403)
 const before=await request(server,'/api/content')
 const next=JSON.parse(before.body);next.nama='Desa oleh Editor'
 assert.equal((await request(server,'/api/content',next,{headers:{...editorHeaders,'if-match':before.headers.ETag}})).status,200)
 const changed=await request(server,'/api/admin/users/'+editor.id,{name:'Editor Baru',username:'editor2',role:'editor',password:'password-baru-123'},{method:'PATCH',headers:adminHeaders})
 assert.equal(changed.status,200)
 assert.equal((await request(server,'/api/admin/session',undefined,{headers:editorHeaders})).body.includes('"user":null'),true)
 assert.equal((await login('editor','editor-rahasia-123')).status,401)
 const newLogin=await login('editor2','password-baru-123')
 assert.equal(newLogin.status,200)
 assert.equal((await request(server,'/api/admin/users/'+editor.id,undefined,{method:'DELETE',headers:adminHeaders})).status,200)
 assert.equal((await request(server,'/api/admin/session',undefined,{headers:{authorization:'Bearer '+JSON.parse(newLogin.body).token}})).body.includes('"user":null'),true)
 assert.equal((await login('editor2','password-baru-123')).status,401)
 const restarted=createServer(file)
 assert.equal((await request(restarted,'/api/admin/users')).status,401)
 assert.equal((await request(restarted,'/api/admin/session',{username:'admin',password:'rahasia-awal-123'},{method:'POST'})).status,200)
})

test('perubahan admin tersimpan dan dipakai seluruh halaman publik',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'website-desa-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 const file=path.join(dir,'data.json'),server=createServer(file,{password:'sandi-awal-123'})
 const before=JSON.parse((await request(server,'/api/content')).body)
 assert.equal(before.nama,initial.nama)
 assert.equal(before.berita[0].id,initial.berita[0].id)
 const next=structuredClone(before)
 next.nama='Desa Uji'
 next.berita.unshift({foto:'kerja.jpg',kategori:'Kegiatan',tanggal:'18 Desember 2026',judul:'Berita dari admin',isi:['Isi berita uji.']})
 next.infografis[0].data[0][1]=2345
 next.infografis[0].chartType='donut'
 next.infografis.push({judul:'Usaha Desa',icon:'chart',chartType:'horizontal-bar',keterangan:'Jumlah usaha warga',satuan:'usaha',data:[['Kuliner',12],['Kerajinan',8]]})
 const login=await request(server,'/api/admin/session',{username:'admin',password:'sandi-awal-123'},{method:'POST'})
 const token=JSON.parse(login.body).token
 assert.equal((await request(server,'/api/content',next,{headers:{authorization:'Bearer '+token,'if-match':(await request(server,'/api/content')).headers.ETag}})).status,200)
 const content=await request(server,'/content.js')
 assert.equal(content.status,200)
 const publicData=vm.runInNewContext(content.body+'; desa')
 assert.equal(publicData.nama,'Desa Uji')
 assert.equal(publicData.berita[0].judul,'Berita dari admin')
 assert.equal(publicData.berita[1].id,before.berita[0].id)
 assert.equal(publicData.infografis[0].data[0][1],2345)
 assert.equal(publicData.infografis[0].chartType,'donut')
 assert.equal(publicData.infografis.at(-1).judul,'Usaha Desa')
 assert.equal(publicData.infografis.at(-1).chartType,'horizontal-bar')
 assert.equal(JSON.parse((await request(createServer(file),'/api/content')).body).nama,'Desa Uji')
 const redirect=await request(server,'/admin')
 assert.equal(redirect.status,308)
 assert.equal(redirect.headers.Location,'/admin/')
 const admin=await request(server,'/admin/')
 assert.equal(admin.status,200)
 assert.match(admin.body,/src="\/admin\/icons\.js"/)
 assert.match(admin.body,/src="\/admin\/app\.js"/)
 assert.equal((await request(server,'/admin/icons.js')).status,200)
 assert.equal((await request(server,'/admin/app.js')).status,200)
 assert.equal((await request(server,'/demo-store.js')).status,200)
 assert.equal((await request(server,'/demo-bootstrap.js')).status,200)
 assert.equal((await request(server,'/server.js')).status,404)
})

test('data dan gambar yang tidak valid ditolak',()=>{
 const next=structuredClone(initial)
 next.atasan[1]=99
 assert.throws(()=>validate(next))
 next.atasan[1]=0
 next.berita[0].foto='javascript:alert(1)'
 assert.throws(()=>validate(next))
 next.berita[0].foto='kerja.jpg'
 next.berita[1].id=next.berita[0].id
 assert.throws(()=>validate(next))
 next.berita[1].id='berita-2'
 next.statistik.pop()
 assert.throws(()=>validate(next))
 next.statistik.push(['Dusun','4'])
 next.infografis[0].chartType='unknown'
 assert.throws(()=>validate(next))
 next.infografis=[]
 assert.equal(validate(next).infografis.length,0)
})

test('data infografis lama mendapat jenis grafik bawaan',()=>{
 const old=structuredClone(initial)
 for(const chart of old.infografis)delete chart.chartType
 const migrated=validate(old)
 assert.deepEqual(migrated.infografis.map(chart=>chart.chartType),['comparison','vertical-bar','horizontal-bar','donut','horizontal-bar','cards'])
})
