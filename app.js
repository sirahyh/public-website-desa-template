const $ = selector => document.querySelector(selector)
const paths = {
 search:'M20 20l-4.5-4.5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 phone:'M6 3H4a2 2 0 0 0-2 2c1 9 8 16 17 17a2 2 0 0 0 2-2v-3l-5-2-2 2a16 16 0 0 1-7-7l2-2-2-5Z',
 menu:'M3 5h18M3 12h18M3 19h18', close:'M5 5l14 14M5 19 19 5',
 left:'M20 12H4m7-7-7 7 7 7', right:'M4 12h16m-7-7 7 7-7 7',down:'M12 4v16m-7-7 7 7 7-7',
 chevron:'M6 9l6 6 6-6', pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 hall:'M2 9l10-6 10 6H2ZM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20',
 chart:'M3 21h18M5 17V9h3v8zm6 0V3h3v14zm6 0v-5h3v5z',
 file:'M14 2H5v20h14V7l-5-5v6h5M9 12h6m-6 4h6',
 leaf:'M12 22v-6C5 16 3 12 3 7q9 0 9 9Zm0-3Q11 3 22 3q0 10-10 10Z',
 gallery:'M6 3h13q2 0 2 2v12H8q-2 0-2-2ZM3 7v12q0 2 2 2h12M7 15l4-4 3 3 3-4 4 4M12 7.5a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 wallet:'M21 9V7H5a2 2 0 0 1 0-4h13v4M3 5v14q0 2 2 2h16v-5M22 11h-5a2 2 0 0 0 0 5h5Z'
}
const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[key]}"/></svg>`
const d=desa
const e=value=>String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const imageUrl=src=>{
 if(/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(src||''))return src
 return 'images/'+encodeURIComponent(/^[\w-]+\.(?:jpg|jpeg|png|webp)$/.test(src||'')?src:'desa.jpg')
}
document.body.style.setProperty('--panorama',`url("${imageUrl(d.panorama)}")`)
const region=[d.kecamatan,d.kabupaten,d.provinsi].join(', ')
const photos=[[d.panorama,'Panorama '+d.nama],...d.berita.map(n=>[n.foto,n.judul])]
const img=(src,alt='')=>`<img loading="lazy" src="${e(imageUrl(src))}" alt="${e(alt)}">`
const meta=n=>`<div class="meta">${e(n.kategori)} · ${e(n.tanggal)}</div>`
const rows=items=>items.map(([k,v])=>`<div class="row"><span>${e(k)}</span><b>${e(v)}</b></div>`).join('')
const page=location.pathname.split('/').pop().replace(/\.html$/,'') || 'index'
const routes={
 index:['Beranda',d.nama],
 'profil-desa':['Profil Desa',d.profil],
 pemerintahan:['Pemerintahan',d.pemerintah],
 'potensi-desa':['Potensi Desa',''],
 infografis:['Infografis',[d.statistik,d.penduduk]],
 'apb-desa':['APB Desa',d.anggaran],
 'layanan-desa':['Layanan Desa',d.layanan],
 berita:['Berita Desa',''],
 galeri:['Galeri',''],
 kontak:['Hubungi Kami',[d.alamat,d.jam,d.email,d.telepon]]
}
const link=(slug,label=routes[slug][0])=>`<a href="${slug}.html"${page===slug?' class="active" aria-current="page"':''}>${label}</a>`
const group=(label,items)=>`<details class="${items.includes(page)?'active':''}"><summary>${label}${icon('chevron')}</summary><div>${items.map(k=>link(k)).join('')}</div></details>`
const profile=['profil-desa','pemerintahan','potensi-desa']
document.title=page==='index'?d.nama+' | '+d.kabupaten:document.title+' | '+d.nama
document.body.insertAdjacentHTML('afterbegin',`
<header><div class="wrap bar">
<a class="brand" href="index.html"><img src="logo.svg" alt=""><span>${e(d.nama)}<small>${e(d.kabupaten)}</small></span></a>
<nav id="nav">
${link('index')}
${group('Profil Desa',profile)}
${group('Data Desa',['infografis','apb-desa'])}
${link('berita','Berita')}${link('galeri')}
</nav>
<div class="actions">
<button id="search" aria-label="Cari">${icon('search')}</button>
<a class="contact" href="kontak.html" aria-label="Hubungi Kami">${icon('phone')}Hubungi Kami</a>
<button class="toggle" aria-label="Menu" aria-controls="nav" aria-expanded="false">${icon('menu')}</button>
</div></div></header>`)
const demoProfile=window.DesaDemo?.currentProfile()
if(demoProfile) document.querySelector('header').insertAdjacentHTML('afterend',`<div class="demo-banner"><div class="wrap"><span>Pratinjau demo <b>${e(demoProfile.name)}</b> · hanya terlihat di browser ini</span><a href="/admin/">Kembali ke admin →</a></div></div>`)
document.body.insertAdjacentHTML('beforeend',`
<footer><div class="wrap"><div><b>Kantor ${e(d.nama)}</b><p>${e(d.alamat)}<br>${e(region)}</p></div><div class="footer-links">${link('kontak')}<a href="/admin/login.html">Coba admin demo</a></div></div>
<small>Demo portofolio · Seluruh data bersifat fiktif dan gambar dibuat dengan AI.</small></footer>
<dialog aria-labelledby="title"><div class="dialogbar"><h2 id="title">Cari</h2><button aria-label="Tutup">${icon('close')}</button></div>
<div id="body"><input type="search" aria-label="Cari informasi" placeholder="Cari berita, layanan, atau data desa…"><div id="results"></div></div></dialog>`)
if(profile.includes(page)){
 $('.banner').insertAdjacentHTML('afterend',`<div class="tabs"><div class="wrap">${profile.map(k=>link(k)).join('')}</div></div>`)
}
if(page==='index'){
 $('h1').textContent=d.nama
 $('#location').innerHTML=icon('pin')+e(region)
 $('.explore').innerHTML+=icon('down')
 document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon))
 document.querySelectorAll('.heading a').forEach(a=>a.innerHTML+=icon('right'))
 const shortcuts=[['profil-desa','hall'],['infografis','chart'],['layanan-desa','file'],['apb-desa','wallet'],['potensi-desa','leaf'],['galeri','gallery']]
 $('#jelajah').innerHTML=shortcuts.map(([slug,key])=>link(slug,`<span>${icon(key)}</span>${routes[slug][0]}`)).join('')
 $('#features').innerHTML=d.potensi.map(([src,name],i)=>`<a href="potensi-desa.html#potensi-${i}">${img(src)}<h3>${e(name)}</h3></a>`).join('')
 let slide=0
 function show(i){
  slide=(i+photos.length)%photos.length
  const [src,alt]=photos[slide]
  $('#cover').src=imageUrl(src)
  $('#cover').alt=alt
  const pad=n=>String(n).padStart(2,'0')
  $('#position').innerHTML=`${pad(slide+1)}<i style="--progress:${100*(slide+1)/photos.length}%"></i>${pad(photos.length)}`
 }
 show(0)
 $('.slider button').onclick=()=>show(slide-1)
 $('.slider button:last-child').onclick=()=>show(slide+1)
}
if($('#stats')) $('#stats').innerHTML=d.statistik.map(([k,v])=>`<div><strong>${e(v)}</strong>${e(k)}</div>`).join('')
if($('#stories')) $('#stories').innerHTML=d.berita.slice(0,page==='index'?3:undefined).map((n,i)=>`<a href="artikel.html?id=${encodeURIComponent(n.id??i)}">${img(n.foto)}${meta(n)}<h3>${e(n.judul)}</h3></a>`).join('')
if($('.office')) $('.office').innerHTML=`<h2>Kantor ${e(d.nama)}</h2><p>${e(d.alamat)}, ${e(region)}</p>`+rows([['Jam pelayanan',d.jam],['Telepon',d.telepon],['Email',d.email]])
function organizationChart(parent=null){
 const members=d.pemerintah.map(([role,name],i)=>{
   if(d.atasan[i]!==parent) return ''
   return `<li><div><span>${e(role)}</span><b>${e(name)}</b></div>${organizationChart(i)}</li>`
 }).join('')
 return members ? `<ul>${members}</ul>` : ''
}

function renderLocation(){
 const target=encodeURIComponent(d.lokasiKantor || region)
 const mapLabel=d.lokasiKantor ? 'Lokasi kantor desa' : 'Wilayah '+d.kecamatan
 $('#address').innerHTML=`
   <h3>${icon('pin')} Kantor ${e(d.nama)}</h3>
   <address>${e(d.alamat)}<br>${e(d.nama)}, ${e(d.kecamatan)}<br>${e(d.kabupaten)}, ${e(d.provinsi)}</address>
   <b>Jam pelayanan</b><div>${e(d.jam)}</div>
   ${d.lokasiKantor ? '' : '<small>Peta menunjukkan wilayah kecamatan. Alamat kantor ini fiktif.</small>'}
   <a href="https://www.google.com/maps/search/?api=1&amp;query=${target}" target="_blank" rel="noopener">Buka di Google Maps ↗</a>`
 $('#map').title=mapLabel
 $('#map').src=`https://www.google.com/maps?q=${target}&z=${d.lokasiKantor ? 16 : 12}&output=embed`
}

switch(page){
 case 'profil-desa':
   $('#profile').innerHTML=d.profil.map(([k,v])=>`<h2>${e(k)}</h2><p>${e(v)}</p>`).join('')
   $('#facts').innerHTML=rows(d.statistik)
   $('#organization').innerHTML=organizationChart()
   renderLocation()
   break
 case 'pemerintahan':
   $('#staff').innerHTML=d.pemerintah.map(([role,name,photo])=>`<div>${img(photo,'Potret ilustrasi '+name)}<div><small>${e(role)}</small><h3>${e(name)}</h3></div></div>`).join('')
   break
 case 'potensi-desa':
   $('#potential').innerHTML=d.potensi.map(([src,name,desc],i)=>`<article id="potensi-${i}">${img(src)}<div><h2>${e(name)}</h2><p>${e(desc)}</p></div></article>`).join('')
   break
 case 'apb-desa':
   $('#budget').innerHTML=rows(d.anggaran)
   break
 case 'layanan-desa':
   $('#services').innerHTML=d.layanan.map(([k,v])=>`<details><summary>${e(k)}${icon('chevron')}</summary><p>${e(v)}</p></details>`).join('')
   break
 case 'galeri':
   $('#gallery').innerHTML=d.galeri.map(([src,alt,caption])=>`<figure>${img(src,alt)}<figcaption><b>${e(alt)}</b><span>${e(caption)}</span></figcaption></figure>`).join('')
   break
 case 'artikel': {
   const id=new URLSearchParams(location.search).get('id')
   const n=d.berita.find(item=>item.id===id) ?? (id!==null&&/^\d+$/.test(id)?d.berita[Number(id)]:undefined)
   if(!n || !Array.isArray(n.isi)){
     $('#article').innerHTML='<p>Berita tidak ditemukan.</p>'+link('berita')
     break
   }
   document.title=n.judul+' | '+d.nama
   $('.banner').remove()
   $('#article').innerHTML=link('berita','← Semua berita')+`<h1>${e(n.judul)}</h1>`+meta(n)+img(n.foto)+n.isi.map(p=>'<p>'+e(p)+'</p>').join('')
 }
}

const searchItems=[
 ...Object.entries(routes).map(([slug,[name,text]])=>[slug+'.html',name,text]),
 ...d.berita.map((n,i)=>['artikel.html?id='+encodeURIComponent(n.id??i),n.judul,[n.kategori,n.isi]]),
 ...d.potensi.map(([,name,text],i)=>['potensi-desa.html#potensi-'+i,name,text])
]
const dialog=$('dialog')
const input=$('input')
input.oninput=()=>{
 const term=input.value.trim().toLowerCase()
 $('#results').innerHTML=searchItems.filter(([,name,text])=>(name+' '+text).toLowerCase().includes(term))
   .map(([url,name])=>`<a href="${url}">${e(name)}${icon('right')}</a>`).join('')||'<p>Informasi tidak ditemukan. Coba kata lain.</p>'
}
$('#search').onclick=()=>{
 input.value=''
 input.oninput()
 dialog.showModal()
 input.focus()
}
dialog.onclick=e=>{
 if(e.target===dialog||e.target.closest('button,a')) dialog.close()
}
function closeMenus(){
 $('#nav').classList.remove('visible')
 $('.toggle').setAttribute('aria-expanded','false')
 document.querySelectorAll('nav details').forEach(el=>el.open=false)
}
document.addEventListener('click',e=>{
 if(e.target.closest('.toggle')&&!$('#nav').classList.contains('visible')){
   $('#nav').classList.add('visible')
   $('.toggle').setAttribute('aria-expanded','true')
 }else if(e.target.closest('nav summary')){
   document.querySelectorAll('nav details').forEach(el=>{if(!el.contains(e.target)) el.open=false})
 }else closeMenus()
})
document.addEventListener('keydown',e=>{if(e.key==='Escape') closeMenus()})
