const $ = selector => document.querySelector(selector)
const esc = value => String(value ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const glyph = (name,size=19) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.FileText}</svg>`
const menu = [
 ['dashboard','Dasbor','LayoutDashboard','RINGKASAN'],
 ['identitas','Identitas & Kontak','Landmark','KONTEN DESA'],
 ['profil','Profil Desa','BookOpen'],
 ['pemerintah','Pemerintahan','UsersRound'],
 ['berita','Berita','Newspaper'],
 ['layanan','Layanan Desa','Files'],
 ['potensi','Potensi Desa','Store'],
 ['galeri','Galeri','Images'],
 ['statistik','Statistik Utama','ChartNoAxesCombined','DATA DESA'],
 ['penduduk','Data Penduduk','UsersRound'],
 ['infografis','Infografis','ChartPie'],
 ['anggaran','APB Desa','ShoppingBag'],
 ['users','Pengelolaan Pengguna','UsersRound','PENGATURAN']
]
const specs = {
 profil:{title:'Bagian profil',fields:[['Judul','text'],['Isi','textarea']]},
 pemerintah:{title:'Perangkat desa',fields:[['Jabatan','text'],['Nama','text'],['Foto','image'],['Atasan','parent']]},
 berita:{title:'Berita',fields:[['Foto','image'],['Kategori','text'],['Tanggal','text'],['Judul','text'],['Isi berita','paragraphs']]},
 layanan:{title:'Layanan',fields:[['Nama layanan','text'],['Persyaratan & prosedur','textarea']]},
 potensi:{title:'Potensi',fields:[['Gambar','image'],['Nama potensi','text'],['Deskripsi','textarea']]},
 galeri:{title:'Foto galeri',fields:[['Gambar','image'],['Judul','text'],['Keterangan','textarea']]},
 statistik:{title:'Statistik',fields:[['Indikator','text'],['Nilai & satuan','text']]},
 penduduk:{title:'Data penduduk',fields:[['Indikator','text'],['Nilai & satuan','text']]},
 anggaran:{title:'Pos anggaran',fields:[['Keterangan','text'],['Nilai','text']]},
 infografis:{title:'Kategori infografis',fields:[['Judul','text'],['Ikon','icon'],['Jenis grafik','chartType'],['Keterangan','textarea'],['Satuan','text'],['Data (Label | Angka, satu per baris)','dataset']]}
}
const identityFields=[['Nama desa','nama'],['Kecamatan','kecamatan'],['Kabupaten','kabupaten'],['Provinsi','provinsi'],['Alamat kantor','alamat'],['Koordinat kantor (opsional)','lokasiKantor'],['Email','email'],['Telepon','telepon'],['Jam pelayanan','jam'],['Foto panorama','panorama']]
const fixedLists=new Set(['statistik'])
const chartTypeLabels={'comparison':'Perbandingan','vertical-bar':'Batang vertikal','horizontal-bar':'Batang horizontal','donut':'Donat','cards':'Kartu angka'}
const publicPages={identitas:'kontak.html',profil:'profil-desa.html',pemerintah:'pemerintahan.html',berita:'berita.html',layanan:'layanan-desa.html',potensi:'potensi-desa.html',galeri:'galeri.html',statistik:'index.html#data',penduduk:'infografis.html',infografis:'infografis.html',anggaran:'apb-desa.html'}
const imageSrc = src => src?.startsWith('data:image/') ? src : src ? '../images/'+encodeURIComponent(src) : ''
const tokenKey='admin-desa-session'
const demoMode=Boolean(window.DesaDemo)
let data, page='dashboard', busy=false, upload='', uploading=false, uploadRevision=0, token=sessionStorage.getItem(tokenKey)||'', etag='', currentUser=null, userRows=[]
function toast(message){$('#toast').textContent=message;setTimeout(()=>{$('#toast').textContent=''},3500)}
function heading(key){return menu.find(x=>x[0]===key)?.[1]||'Dasbor'}
function itemTitle(key,row){return key==='berita'?row.judul:key==='infografis'?row.judul:key==='pemerintah'?row[1]:key==='galeri'||key==='potensi'?row[1]:row[0]}
function itemDetail(key,row){return key==='berita'?`${row.kategori} · ${row.tanggal}`:key==='pemerintah'?row[0]:key==='infografis'?`${chartTypeLabels[row.chartType]||'Grafik'} · ${row.data.length} data`:key==='galeri'?row[2]:key==='potensi'?row[2]:row[1]}
function itemImage(key,row){return key==='berita'?row.foto:key==='pemerintah'?row[2]:key==='galeri'||key==='potensi'?row[0]:''}
function render(){
 page=location.hash.slice(1)||'dashboard';if(!menu.some(x=>x[0]===page))page='dashboard'
 if(page==='users'&&(demoMode||currentUser?.role!=='admin'))page='dashboard'
 document.title=heading(page)+' · Admin '+data.nama
 const links=menu.filter(([key])=>key!=='users'||(!demoMode&&currentUser?.role==='admin')).map(([key,label,icon,group])=>`${group?`<small>${group}</small>`:''}<a href="#${key}" class="${page===key?'active':''}">${glyph(icon)}${label}</a>`).join('')
 $('#app').innerHTML=`<aside><a class="brand" href="#dashboard"><img src="/admin/logo.svg" alt="">Admin Desa</a><div class="nav">${links}</div>${demoMode?`<a class="new-demo-link" href="/admin/register.html">${glyph('Plus',16)} Daftar demo baru</a>`:''}<div class="village">${glyph('Landmark',21)}<div><b>${esc(data.nama)}</b><span>${esc(data.kabupaten)}</span></div></div></aside>
 <button type="button" class="shade" data-action="toggle" aria-label="Tutup menu"></button>
 <div class="layout"><header><button class="plain" type="button" data-action="toggle" aria-label="Menu">${glyph('PanelLeft',21)}</button><span class="divider"></span><strong>${heading(page)}</strong><span class="account-name">${esc(currentUser?.name||'')} · ${demoMode?'Demo':currentUser?.role==='admin'?'Admin':'Editor'}</span><button class="plain logout" type="button" data-action="logout">Keluar</button><a class="site-link" href="../index.html" target="_blank" rel="noopener">${glyph('ExternalLink',17)} Lihat website</a></header><main>${page==='dashboard'?dashboard():page==='identitas'?identity():page==='users'?usersPage():listing(page)}</main></div>`
}
function usersPage(){
 return `<div class="between page-heading"><div><h1>Pengelolaan Pengguna</h1><p class="subheading">Admin dapat membuat akun, mengubah peran, dan mengatur ulang kata sandi.</p></div><button class="primary" type="button" data-action="add-user">${glyph('Plus',17)} Tambah pengguna</button></div>
 <section class="card table"><div class="scroll"><table><thead><tr><th>Pengguna</th><th>Username</th><th>Peran</th><th>Aksi</th></tr></thead><tbody>${userRows.map(user=>`<tr><td><b>${esc(user.name)}</b>${user.id===currentUser.id?' <small>(akun kamu)</small>':''}</td><td>${esc(user.username)}</td><td><span class="role-badge">${user.role==='admin'?'Admin':'Editor'}</span></td><td><div class="actions"><button class="row-action edit-action" type="button" data-action="edit-user" data-id="${esc(user.id)}" aria-label="Edit ${esc(user.name)}">${glyph('Pencil',16)}</button>${user.id===currentUser.id?'':`<button class="row-action delete-action" type="button" data-action="delete-user" data-id="${esc(user.id)}" aria-label="Hapus ${esc(user.name)}">${glyph('Trash2',16)}</button>`}</div></td></tr>`).join('')}</tbody></table></div></section>`
}
async function loadUsers(){
 const response=await fetch('../api/admin/users',{headers:{Authorization:'Bearer '+token}})
 const payload=await response.json()
 if(response.status===401){token='';currentUser=null;showLogin('Sesi berakhir. Masuk kembali.');return}
 if(!response.ok)throw Error(payload.error||'Gagal memuat pengguna')
 userRows=payload.users
 render()
}
function userEditor(id=null){
 const user=userRows.find(item=>item.id===id)
 if(id&&!user)return
 $('#editor').innerHTML=`<div class="between"><h2>${user?'Edit':'Tambah'} pengguna</h2><button class="plain" type="button" data-action="close" aria-label="Tutup">${glyph('X')}</button></div><form id="user-form" data-id="${esc(id||'')}"><label>Nama lengkap<input name="name" value="${esc(user?.name||'')}" required maxlength="80"></label><label>Username<input name="username" value="${esc(user?.username||'')}" required minlength="3" maxlength="32" pattern="[a-zA-Z0-9._-]+" autocapitalize="none"></label><label>Peran<select name="role"><option value="editor" ${user?.role==='editor'?'selected':''}>Editor · kelola konten</option><option value="admin" ${user?.role==='admin'?'selected':''}>Admin · konten dan pengguna</option></select></label><label>Kata sandi ${user?'baru (kosongkan jika tidak diubah)':''}<input type="password" name="password" minlength="10" maxlength="128" autocomplete="new-password" ${user?'':'required'}></label><footer><button class="secondary" type="button" data-action="close">Batal</button><button class="primary" type="submit">Simpan pengguna</button></footer></form>`
 $('#editor').showModal()
}
function dashboard(){
 const count=[['berita','Berita','Newspaper'],['pemerintah','Perangkat Desa','UsersRound'],['layanan','Layanan','Files'],['galeri','Foto Galeri','Images']]
 return `<section class="hero"><div class="date">${glyph('CalendarDays',16)} ${demoMode?'Demo pribadi di browser ini':'Pengelolaan website desa'}</div><h1>Selamat datang di Admin ${esc(data.nama)}</h1><p>${demoMode?'Perubahan hanya terlihat di browser ini selama 24 jam. Muat ulang website publik untuk melihat hasilnya.':'Perbarui informasi desa di sini. Setiap perubahan tersimpan langsung tampil pada website publik setelah halaman dimuat ulang.'}</p><div class="actions"><a class="primary" href="#berita">${glyph('Plus',16)} Kelola berita</a><a class="secondary" href="../index.html" target="_blank" rel="noopener">${glyph('ExternalLink',16)} Buka website</a>${demoMode?'<a class="secondary" href="/admin/register.html">Daftar demo baru</a><button class="secondary" type="button" data-action="reset-demo">Reset data demo</button>':''}</div></section>
 <div class="metrics">${count.map(([key,label,icon])=>`<a class="card metric" href="#${key}"><div><span class="badge">${glyph(icon,20)}</span>${label}</div><strong>${data[key].length}</strong><small>Lihat dan ubah ${label.toLowerCase()}</small></a>`).join('')}</div>
 <div class="dashboard-detail"><section class="card latest"><div class="between"><h2>Berita terbaru</h2><a class="link" href="#berita">Kelola berita ${glyph('ArrowRight',15)}</a></div>${data.berita.slice(0,3).map(item=>`<a class="latest-item" href="#berita" aria-label="Kelola berita ${esc(item.judul)}"><img src="${esc(imageSrc(item.foto))}" alt=""><span><b>${esc(item.judul)}</b><small>${esc(item.kategori)} · ${esc(item.tanggal)}</small></span>${glyph('ArrowRight',16)}</a>`).join('')||'<p class="empty">Belum ada berita.</p>'}</section><section class="card workflow"><h2>Alur pengelolaan</h2><ol><li><b>Pilih menu konten</b><span>Buka bagian website yang ingin diperbarui.</span></li><li><b>Ubah dan simpan</b><span>${demoMode?'Perubahan tersimpan di browser kamu.':'Perubahan tersimpan pada sumber data bersama.'}</span></li><li><b>Periksa website</b><span>Muat ulang halaman publik untuk melihat hasilnya.</span></li></ol><a class="secondary" href="../index.html" target="_blank" rel="noopener">${glyph('ExternalLink',16)} Lihat website publik</a></section></div>
 <section class="card quick"><h2>Menu sesuai website publik</h2><p>Profil, pemerintahan, data desa, APB Desa, layanan, berita, potensi, dan galeri menggunakan sumber konten yang sama dengan halaman publik.</p><div class="quick-links">${menu.filter(x=>!['dashboard','identitas','users'].includes(x[0])).map(([key,label,icon])=>`<a href="#${key}">${glyph(icon,17)}${label}${glyph('ArrowRight',15)}</a>`).join('')}</div></section>`
}
function identity(){
 const fields=keys=>keys.map(key=>{const [label]=identityFields.find(([,name])=>name===key);return field(label,key,data[key],key==='panorama'?'image':key==='email'?'email':key==='telepon'?'tel':'text')}).join('')
 return `<div class="between page-heading"><div><h1>Identitas & Kontak</h1><p class="subheading">Informasi ini digunakan pada beranda, profil desa, header, footer, dan halaman kontak.</p></div><a class="secondary" href="../kontak.html" target="_blank" rel="noopener">${glyph('ExternalLink',16)} Lihat halaman publik</a></div><form id="identity-form" class="identity-layout"><div class="identity-sections"><section class="card form-section"><div class="section-heading"><span class="section-number">01</span><div><h2>Identitas desa</h2><p>Nama dan wilayah yang tampil di seluruh website.</p></div></div><div class="field-grid">${fields(['nama','kecamatan','kabupaten','provinsi'])}</div></section><section class="card form-section"><div class="section-heading"><span class="section-number">02</span><div><h2>Kantor & kontak</h2><p>Alamat dan cara warga menghubungi kantor desa.</p></div></div><div class="field-grid">${fields(['alamat','lokasiKantor','email','telepon','jam'])}</div></section><section class="card form-section"><div class="section-heading"><span class="section-number">03</span><div><h2>Foto beranda</h2><p>Gambar utama pada bagian pembuka website.</p></div></div>${fields(['panorama'])}</section><footer class="identity-actions"><button class="primary" type="submit">${glyph('Check',16)} Simpan perubahan</button></footer></div><aside class="identity-note card"><h2>Tempat informasi muncul</h2><p>Perubahan di halaman ini memakai sumber data yang sama dengan website publik.</p><ul><li>Nama desa: header, beranda, dan footer</li><li>Alamat dan kontak: profil serta kontak</li><li>Foto panorama: bagian pembuka beranda</li></ul><a class="link" href="../index.html" target="_blank" rel="noopener">Buka beranda ${glyph('ArrowRight',15)}</a></aside></form>`
}
function listing(key){
 const rows=data[key]
 return `<div class="between page-heading"><div><h1>${heading(key)}</h1><p class="subheading">${fixedLists.has(key)?`${rows.length} bagian tetap. Pilih baris untuk mengubah isinya.`:`${rows.length} konten tampil di website publik.`}</p></div><div class="heading-actions"><a class="secondary" href="../${publicPages[key]}" target="_blank" rel="noopener">${glyph('ExternalLink',16)} Lihat halaman publik</a>${fixedLists.has(key)?'':`<button class="primary" type="button" data-action="add">${glyph('Plus',17)} Tambah ${specs[key].title}</button>`}</div></div>
 <section class="card table"><div class="filters"><input type="search" id="filter" placeholder="Cari ${heading(key).toLowerCase()}..." aria-label="Cari konten"></div><div id="results">${table(key,rows)}</div></section>`
}
function table(key,rows){
 if(!rows.length)return '<p class="empty">Belum ada konten.</p>'
 return `<div class="scroll"><table><thead><tr><th>Konten</th><th>Ringkasan</th><th>Aksi</th></tr></thead><tbody>${rows.map((row,index)=>`<tr data-search="${esc((itemTitle(key,row)+' '+itemDetail(key,row)).toLowerCase())}"><td><button class="rowTitle" type="button" data-action="edit" data-index="${index}">${itemImage(key,row)?`<img class="thumb" src="${esc(imageSrc(itemImage(key,row)))}" alt="">`:''}${esc(itemTitle(key,row))}</button></td><td class="summary-cell" title="${esc(itemDetail(key,row))}">${esc(itemDetail(key,row).slice(0,180))}</td><td><div class="actions"><button class="row-action edit-action" type="button" data-action="edit" data-index="${index}" aria-label="Edit ${esc(itemTitle(key,row))}">${glyph('Pencil',16)}</button>${fixedLists.has(key)?'':`<button class="row-action delete-action" type="button" data-action="delete" data-index="${index}" aria-label="Hapus ${esc(itemTitle(key,row))}">${glyph('Trash2',16)}</button>`}</div></td></tr>`).join('')}</tbody></table></div>`
}
function field(label,name,value,type){
 const safe=esc(value)
 if(type==='image')return `<label>${label}<input type="file" name="${name}" accept="image/png,image/jpeg,image/webp"><small>JPG, PNG, atau WebP. Maksimum 4 MB.</small>${value?`<img class="cover" src="${esc(imageSrc(value))}" alt="Pratinjau gambar">`:''}<button class="link remove-image" type="button" data-action="clear-image">Hapus gambar</button></label>`
 if(type==='textarea'||type==='paragraphs'||type==='dataset')return `<label>${label}<textarea name="${name}" rows="${type==='paragraphs'||type==='dataset'?7:4}">${safe}</textarea>${type==='paragraphs'?'<small>Pisahkan paragraf dengan baris kosong.</small>':''}</label>`
 if(type==='parent')return `<label>${label}<select name="${name}"><option value="">Tidak ada</option>${data.pemerintah.map(([role,person],i)=>`<option value="${i}" ${String(value)===String(i)?'selected':''}>${esc(person)} · ${esc(role)}</option>`).join('')}</select></label>`
 if(type==='icon')return `<label>${label}<select name="${name}">${[['hall','Gedung'],['chart','Grafik'],['pin','Lokasi'],['file','Dokumen'],['gallery','Galeri'],['leaf','Daun']].map(([value,text])=>`<option value="${value}" ${value===safe?'selected':''}>${text}</option>`).join('')}</select></label>`
 if(type==='chartType')return `<label>${label}<select name="${name}">${Object.entries(chartTypeLabels).map(([option,text])=>`<option value="${option}" ${option===value?'selected':''}>${text}</option>`).join('')}</select><small>Tampilan grafik pada halaman publik.</small></label>`
 return `<label>${label}<input type="${type==='email'||type==='tel'?type:'text'}" name="${name}" value="${safe}" ${['Nama desa','Judul','Nama layanan','Indikator','Jabatan','Nama'].includes(label)?'required':''}></label>`
}
function edit(index){
 const key=page, row=index===null?null:data[key][index]
 if(index!==null&&!row)return
 const spec=specs[key]
 const values=key==='berita'?[row?.foto||'',row?.kategori||'',row?.tanggal||new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}),row?.judul||'',row?.isi?.join('\n\n')||'']:
 key==='infografis'?[row?.judul||'',row?.icon||'chart',row?.chartType||'vertical-bar',row?.keterangan||'',row?.satuan||'jiwa',row?.data?.map(([label,value])=>`${label} | ${value}`).join('\n')||'']:
 key==='pemerintah'?[...(row||['','','']),data.atasan[index]??'']:(row||Array(spec.fields.length).fill(''))
 upload='';uploading=false;uploadRevision++
 $('#editor').innerHTML=`<div class="between"><h2>${index===null?'Tambah':'Edit'} ${spec.title}</h2><button class="plain" type="button" data-action="close" aria-label="Tutup">${glyph('X')}</button></div><form id="item-form" data-index="${index===null?'':index}">${spec.fields.map(([label,type],i)=>field(label,String(i),values[i],type)).join('')}<footer><button class="secondary" type="button" data-action="close">Batal</button><button class="primary" type="submit">Simpan perubahan</button></footer></form>`
 $('#editor').showModal()
}
function toItem(key,form,old){
 const values=specs[key].fields.map(([,type],i)=>type==='image'?(upload==='__clear__'?'':upload||old?.[i]||''):String(form.get(String(i))||'').trim())
 if(key==='berita'){
  values[0]=upload==='__clear__'?'':upload||old?.foto||''
  return {id:old?.id||crypto.randomUUID(),foto:values[0],kategori:values[1],tanggal:values[2],judul:values[3],isi:values[4].split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean)}
 }
 if(key==='infografis'){
  const dataset=values[5].split('\n').map(x=>x.trim()).filter(Boolean).map(line=>{
   const parts=line.split('|');const value=Number(parts.pop().trim());const label=parts.join('|').trim()
   if(!label||!Number.isFinite(value)||value<0)throw Error('Format data grafik: Label | Angka')
   return [label,value]
  })
  return {judul:values[0],icon:values[1],chartType:values[2],keterangan:values[3],satuan:values[4],data:dataset}
 }
 if(key==='pemerintah')return values.slice(0,3)
 return values
}
async function save(next){
 if(busy)return
 busy=true
 try{
  if(demoMode){
   await window.DesaDemo.saveContent(next)
   data=next
   upload=''
   if($('#editor').open)$('#editor').close()
   render()
   toast('Tersimpan di browser ini. Muat ulang website publik untuk melihatnya.')
   return
  }
  const headers={'Content-Type':'application/json'}
  if(token)headers.Authorization='Bearer '+token
  if(etag)headers['If-Match']=etag
  const response=await fetch('../api/content',{method:'PUT',headers,body:JSON.stringify(next)})
  const payload=await response.json()
  if(response.status===401){token='';showLogin('Sesi admin berakhir. Masuk kembali.');return}
  if(!response.ok)throw Error(payload.error||'Gagal menyimpan')
  data=payload
  etag=response.headers.get('ETag')||''
  upload=''
  $('#editor').close()
  render()
  toast('Perubahan tersimpan dan siap tampil di website publik.')
 }catch(error){toast(error.message||'Gagal menyimpan')}
 finally{busy=false}
}
function showLogin(message=''){
 if($('#editor').open)$('#editor').close()
 token='';currentUser=null;sessionStorage.removeItem(tokenKey)
 if(message)sessionStorage.setItem('admin-desa-login-message',message)
 location.replace(demoMode&&!window.DesaDemo.profiles().length?'/admin/register.html':'/admin/login.html')
}
async function start(){
 try{
  if(demoMode){
   const profile=window.DesaDemo.currentProfile()
   if(!profile){showLogin();return}
   currentUser={id:profile.id,name:profile.name,role:'demo'}
   data=await window.DesaDemo.loadContent(desa)
   render()
   return
  }
  const statusResponse=await fetch('../api/admin/session',{headers:token?{Authorization:'Bearer '+token}:{}})
  if(!statusResponse.ok)throw Error()
  const status=await statusResponse.json()
  currentUser=status.user
  if(!currentUser){token='';showLogin();return}
  const response=await fetch('../api/content')
  if(!response.ok)throw Error()
  data=await response.json()
  etag=response.headers.get('ETag')||''
  render()
  if(page==='users')await loadUsers()
 }
 catch{$('#app').innerHTML='<main class="connection"><h1>Data demo tidak dapat dibuka</h1><p>Periksa apakah browser mengizinkan penyimpanan situs, lalu muat ulang halaman.</p></main>'}
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-action]');if(!button)return
 const action=button.dataset.action
 if(action==='toggle'){document.body.classList.toggle('open');return}
 if(action==='logout'){
  if(demoMode){window.DesaDemo.logout();userRows=[];showLogin();return}
  fetch('../api/admin/session',{method:'DELETE',headers:{Authorization:'Bearer '+token}}).catch(()=>{})
  userRows=[];showLogin('Kamu sudah keluar.');return
 }
 if(action==='reset-demo'&&demoMode){
  if(!confirm('Kembalikan seluruh konten demo ke data awal?'))return
  window.DesaDemo.resetContent().then(()=>{data=structuredClone(desa);render();toast('Data awal sudah dikembalikan.')}).catch(error=>toast(error.message||'Gagal mereset demo'))
  return
 }
 if(action==='add-user'){userEditor();return}
 if(action==='edit-user'){userEditor(button.dataset.id);return}
 if(action==='delete-user'){
  const user=userRows.find(item=>item.id===button.dataset.id)
  if(!user||!confirm(`Hapus akun “${user.name}”?`))return
  fetch('../api/admin/users/'+encodeURIComponent(user.id),{method:'DELETE',headers:{Authorization:'Bearer '+token}}).then(async response=>{
   const payload=await response.json();if(!response.ok)throw Error(payload.error||'Gagal menghapus pengguna')
   await loadUsers();toast('Pengguna dihapus.')
  }).catch(error=>toast(error.message));return
 }
 if(action==='close'){$('#editor').close();return}
 if(action==='add'){edit(null);return}
 if(action==='edit'){edit(Number(button.dataset.index));return}
 if(action==='clear-image'){
  upload='__clear__';uploading=false;uploadRevision++;button.closest('label').querySelector('img')?.remove();button.closest('label').querySelector('input').value='';return
 }
 if(action==='delete'){
  if(fixedLists.has(page))return
  const index=Number(button.dataset.index),row=data[page][index]
  if(!confirm(`Hapus “${itemTitle(page,row)}”?`))return
  const next=structuredClone(data);next[page].splice(index,1)
  if(page==='pemerintah')next.atasan=next.atasan.filter((_,i)=>i!==index).map(parent=>parent===null||parent===index?null:parent>index?parent-1:parent)
  save(next)
 }
})
document.addEventListener('change',event=>{
 const file=event.target.files?.[0];if(!file)return
 if(file.size>4000000||!['image/png','image/jpeg','image/webp'].includes(file.type)){event.target.value='';toast('Gunakan gambar JPG, PNG, atau WebP maksimal 4 MB.');return}
 const revision=++uploadRevision
 uploading=true
 const reader=new FileReader();reader.onload=()=>{
  if(revision!==uploadRevision)return
  upload=reader.result
  uploading=false
  const label=event.target.closest('label');let img=label.querySelector('img')
  if(!img){img=document.createElement('img');img.className='cover';img.alt='Pratinjau gambar';label.insertBefore(img,label.querySelector('.remove-image'))}
  img.src=upload
 };reader.onerror=()=>{if(revision!==uploadRevision)return;uploading=false;toast('Gagal membaca gambar.')};reader.readAsDataURL(file)
})
document.addEventListener('input',event=>{
 if(event.target.id!=='filter')return
 const term=event.target.value.toLowerCase().trim()
 document.querySelectorAll('#results tbody tr').forEach(row=>row.hidden=!row.dataset.search.includes(term))
})
document.addEventListener('submit',async event=>{
 event.preventDefault()
 if(event.target.id==='user-form'){
  const form=event.target, id=form.dataset.id, values=Object.fromEntries(new FormData(form))
  const button=form.querySelector('[type="submit"]');button.disabled=true
  try{
   const response=await fetch('../api/admin/users'+(id?'/'+encodeURIComponent(id):''),{method:id?'PATCH':'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(values)})
   const payload=await response.json()
   if(!response.ok)throw Error(payload.error||'Gagal menyimpan pengguna')
   $('#editor').close()
   if(id===currentUser.id){token='';currentUser=null;showLogin('Akun diperbarui. Masuk kembali.');return}
   await loadUsers();toast('Pengguna tersimpan.')
  }catch(error){toast(error.message||'Gagal menyimpan pengguna')}
  finally{button.disabled=false}
  return
 }
 if(uploading){toast('Tunggu gambar selesai diproses.');return}
 if(event.target.id==='identity-form'){
  const form=new FormData(event.target),next=structuredClone(data)
  for(const [,key] of identityFields)next[key]=key==='panorama'?(upload==='__clear__'?'':upload||data.panorama):String(form.get(key)||'').trim()
  save(next);return
 }
 if(event.target.id==='item-form'){
  try{
   const key=page,raw=event.target.dataset.index,index=raw===''?null:Number(raw),next=structuredClone(data),form=new FormData(event.target)
   const item=toItem(key,form,index===null?null:data[key][index])
   if(key==='pemerintah'){
    const parent=form.get('3')===''?null:Number(form.get('3'))
    if(parent!==null&&parent>=(index===null?next.pemerintah.length:index))throw Error('Atasan harus berada di atas perangkat yang diedit.')
    if(index===null){next.pemerintah.push(item);next.atasan.push(parent)}else{next.pemerintah[index]=item;next.atasan[index]=parent}
   }else if(index===null){if(key==='berita')next.berita.unshift(item);else next[key].push(item)}else next[key][index]=item
   save(next)
  }catch(error){toast(error.message)}
 }
})
window.addEventListener('hashchange',()=>{document.body.classList.remove('open');upload='';uploading=false;uploadRevision++;if(!currentUser)showLogin();else if(data){render();if(page==='users')loadUsers().catch(error=>toast(error.message))}})
start()
