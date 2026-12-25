const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const net = require('node:net')
const { createAuth } = require('./auth')
const initial = require('./content')

const root = __dirname
const dataFile = process.env.DESADESA_DATA_FILE || path.join(root, 'data.json')
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'}
const scalar = ['nama','kecamatan','kabupaten','provinsi','alamat','lokasiKantor','email','telepon','jam','panorama']
const tuples = {profil:2,pemerintah:3,statistik:2,penduduk:2,galeri:3,anggaran:2,layanan:2,potensi:3}
const image = value => /^(?:[\w-]+\.(?:jpg|jpeg|png|webp)|data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+)$/.test(value)
function cleanString(value, max=10000) {
 if(typeof value!=='string'||value.length>max) throw Error('Isian tidak valid')
 return value.trim()
}
function validate(input) {
 if(!input||typeof input!=='object'||Array.isArray(input)) throw Error('Data tidak valid')
 const data={}
 for(const key of scalar)data[key]=cleanString(input[key],key==='panorama'?5600000:500)
 if(!data.nama)throw Error('Nama desa wajib diisi')
 if(data.panorama&&!image(data.panorama))throw Error('Gambar tidak valid')
 for(const [key,width] of Object.entries(tuples)){
  if(!Array.isArray(input[key])||input[key].length>200)throw Error('Daftar tidak valid')
  if(key==='statistik'&&input[key].length!==4)throw Error('Empat statistik utama harus tersedia')
  data[key]=input[key].map(row=>{
   if(!Array.isArray(row)||row.length!==width)throw Error('Baris tidak valid')
   return row.map((value,i)=>{
    const v=cleanString(value,((key==='pemerintah'&&i===2)||(key==='galeri'&&i===0)||(key==='potensi'&&i===0))?5600000:10000)
    if(((key==='pemerintah'&&i===2)||(key==='galeri'&&i===0)||(key==='potensi'&&i===0))&&v&&!image(v))throw Error('Gambar tidak valid')
    return v
   })
  })
 }
 if(!Array.isArray(input.atasan)||input.atasan.length!==data.pemerintah.length)throw Error('Struktur perangkat tidak valid')
 data.atasan=input.atasan.map((value,i)=>{
  if(value===null)return null
  if(!Number.isInteger(value)||value<0||value>=i)throw Error('Atasan tidak valid')
  return value
 })
 if(!Array.isArray(input.berita)||input.berita.length>200)throw Error('Berita tidak valid')
 const newsIds=new Set()
 data.berita=input.berita.map((row,index)=>{
  if(!row||typeof row!=='object'||!Array.isArray(row.isi)||row.isi.length>100)throw Error('Berita tidak valid')
  const judul=cleanString(row.judul,300)
  const berita={id:row.id===undefined?`legacy-${index}-${crypto.createHash('sha256').update(judul).digest('hex').slice(0,12)}`:cleanString(row.id,80),foto:cleanString(row.foto,5600000),kategori:cleanString(row.kategori,100),tanggal:cleanString(row.tanggal,100),judul,isi:row.isi.map(p=>cleanString(p))}
  if(!berita.judul||!berita.id||!/^[\w-]+$/.test(berita.id)||newsIds.has(berita.id)||berita.foto&&!image(berita.foto))throw Error('Berita tidak valid')
  newsIds.add(berita.id)
  return berita
 })
 if(!Array.isArray(input.infografis)||input.infografis.length>50)throw Error('Daftar infografis tidak valid')
 const legacyTypes=['comparison','vertical-bar','horizontal-bar','donut','horizontal-bar','cards']
 const chartTypes=new Set(['comparison','vertical-bar','horizontal-bar','donut','cards'])
 data.infografis=input.infografis.map((row,index)=>{
  if(!row||!Array.isArray(row.data)||row.data.length<2||row.data.length>100)throw Error('Infografis harus berisi setidaknya dua data')
  const chartType=row.chartType===undefined?legacyTypes[index]||'vertical-bar':cleanString(row.chartType,30)
  if(!chartTypes.has(chartType))throw Error('Jenis grafik tidak valid')
  const judul=cleanString(row.judul,150)
  if(!judul)throw Error('Judul infografis wajib diisi')
  return {judul,icon:cleanString(row.icon,30),chartType,keterangan:cleanString(row.keterangan,500),satuan:cleanString(row.satuan,50),data:row.data.map(pair=>{
   if(!Array.isArray(pair)||pair.length!==2||typeof pair[1]!=='number'||!Number.isFinite(pair[1])||pair[1]<0)throw Error('Nilai infografis tidak valid')
   return [cleanString(pair[0],150),pair[1]]
  })}
 })
 return data
}
function createServer(file=dataFile,options={}){
 const password=options.password??process.env.DESADESA_ADMIN_PASSWORD??''
 const allowLan=options.allowLan??process.env.DESADESA_HOST==='0.0.0.0'
 const auth=createAuth(options.usersFile||path.join(path.dirname(file),'users.json'),password)
 if(!fs.existsSync(file)){
  fs.writeFileSync(file,JSON.stringify(initial,null,2))
 }
 const stored=JSON.parse(fs.readFileSync(file,'utf8'))
 let data=validate(stored)
 if(JSON.stringify(stored)!==JSON.stringify(data))fs.writeFileSync(file,JSON.stringify(data,null,2))
 const version=()=>'"'+crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex')+'"'
 const send=(res,body,status=200,type='application/json; charset=utf-8',headers={})=>{
  res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers})
  res.end(type.startsWith('application/json')?JSON.stringify(body):body)
 }
 const readJson=async(req,limit=50000000)=>{
  const chunks=[];let size=0
  for await(const chunk of req){size+=chunk.length;if(size>limit)throw Error('Data terlalu besar');chunks.push(chunk)}
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
 }
 const validHost=host=>{
  if(['localhost','127.0.0.1'].includes(host))return true
  return allowLan&&net.isIP(host)===4
 }
 return http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost')
  if(!validHost(req.headers.host?.split(':')[0]))return send(res,{error:'Akses ditolak'},403)
  const writeAllowed=()=>req.headers['content-type']?.split(';')[0]==='application/json'&&(!req.headers.origin||['http://'+req.headers.host,'https://'+req.headers.host].includes(req.headers.origin))
  if(req.method==='GET'&&url.pathname==='/api/admin/session')return send(res,{required:true,setupRequired:auth.setupRequired(),user:auth.session(req)})
  if(req.method==='POST'&&url.pathname==='/api/admin/setup'){
   const remote=req.socket?.remoteAddress
   if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(remote)||!['localhost','127.0.0.1'].includes(req.headers.host?.split(':')[0])||!writeAllowed())return send(res,{error:'Akun pertama hanya dapat dibuat dari browser di komputer server'},403)
   try{return send(res,auth.setup(await readJson(req,10000)),201)}
   catch(error){return send(res,{error:error.message||'Gagal membuat akun'},error.status||400)}
  }
  if(req.method==='POST'&&url.pathname==='/api/admin/session'){
   if(!writeAllowed())return send(res,{error:'Akses ditolak'},403)
   try{
    const input=await readJson(req,10000)
    return send(res,auth.login(input.username,input.password,req.socket?.remoteAddress))
   }catch(error){return send(res,{error:error.message||'Gagal masuk'},error.status||400)}
  }
  if(req.method==='DELETE'&&url.pathname==='/api/admin/session'){
   auth.logout(req)
   return send(res,{ok:true})
  }
  if(url.pathname==='/api/admin/users'||url.pathname.startsWith('/api/admin/users/')){
   try{
    const actor=auth.requireAdmin(req)
    const id=url.pathname.startsWith('/api/admin/users/')?url.pathname.slice('/api/admin/users/'.length):''
    if(req.method==='GET'&&!id)return send(res,{users:auth.list()})
    if(!['POST','PATCH','DELETE'].includes(req.method))return send(res,{error:'Metode tidak tersedia'},405)
    if(req.method!=='DELETE'&&!writeAllowed())return send(res,{error:'Akses ditolak'},403)
    if(req.method==='POST'&&!id)return send(res,{user:auth.create(await readJson(req,10000))},201)
    if(req.method==='PATCH'&&id)return send(res,{user:auth.update(id,await readJson(req,10000),actor.id)})
    if(req.method==='DELETE'&&id){auth.remove(id,actor.id);return send(res,{ok:true})}
    return send(res,{error:'Tidak ditemukan'},404)
   }catch(error){return send(res,{error:error.message||'Gagal mengelola pengguna'},error.status||400)}
  }
  if(req.method==='GET'&&url.pathname==='/api/content')return send(res,data,200,'application/json; charset=utf-8',{'ETag':version()})
  if(req.method==='GET'&&url.pathname==='/content.js')return send(res,'const desa = '+JSON.stringify(data).replaceAll('<','\\u003c')+';',200,mime['.js'])
  if(req.method==='PUT'&&url.pathname==='/api/content'){
   if(!writeAllowed())return send(res,{error:'Akses ditolak'},403)
   try{auth.requireUser(req)}catch(error){return send(res,{error:error.message},error.status)}
   if(!req.headers['if-match'])return send(res,{error:'Muat ulang data sebelum menyimpan'},428)
   try{
    const next=validate(await readJson(req))
    if(req.headers['if-match']&&req.headers['if-match']!==version())return send(res,{error:'Data telah berubah di perangkat lain. Muat ulang sebelum menyimpan.'},409)
    fs.writeFileSync(file+'.tmp',JSON.stringify(next,null,2))
    fs.renameSync(file+'.tmp',file)
    data=next
    return send(res,data,200,'application/json; charset=utf-8',{'ETag':version()})
   }catch(error){return send(res,{error:error.message||'Gagal menyimpan'},error.message==='Data terlalu besar'?413:400)}
  }
  if(req.method!=='GET')return send(res,{error:'Metode tidak tersedia'},405)
  if(url.pathname==='/admin'||url.pathname==='/admin/login'||url.pathname==='/admin/register'){
   res.writeHead(308,{'Location':url.pathname==='/admin' ? '/admin/' : url.pathname==='/admin/login' ? '/admin/login.html' : '/admin/register.html','Cache-Control':'no-store'})
   return res.end()
  }
  let name=url.pathname==='/'?'index.html':url.pathname.slice(1)
  if(name.endsWith('/'))name+='index.html'
  const publicFile=/^(?:index|artikel|berita|profil-desa|pemerintahan|potensi-desa|galeri|infografis|apb-desa|layanan-desa|kontak)\.html$|^(?:app|infografis|demo-store|demo-bootstrap)\.js$|^style\.css$|^logo\.svg$/.test(name)
  const adminFile=/^admin\/(?:index\.html|login\.html|register\.html|app\.js|login\.js|register\.js|icons\.js|style\.css|login\.css|logo\.svg|landscape\.svg)$/.test(name)
  const photoFile=/^images\/[\w-]+\.(?:jpg|jpeg|png|webp)$/.test(name)
  if(!publicFile&&!adminFile&&!photoFile)return send(res,{error:'Tidak ditemukan'},404)
  const ext=path.extname(name)
  if(!mime[ext])return send(res,{error:'Tidak ditemukan'},404)
  const filePath=path.join(root,name)
  if(!filePath.startsWith(root+path.sep))return send(res,{error:'Tidak ditemukan'},404)
  fs.readFile(filePath,(error,body)=>error?send(res,{error:'Tidak ditemukan'},404):send(res,body,200,mime[ext]))
 })
}
module.exports={createServer,validate}
if(require.main===module){
 const port=Number(process.env.PORT||3000),host=process.env.DESADESA_HOST||'127.0.0.1'
 createServer().listen(port,host,()=>console.log(`Website desa: http://${host}:${port} | Admin: http://${host}:${port}/admin`))
}
