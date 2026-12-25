const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const initial=require('./content')

const source=fs.readFileSync(path.join(__dirname,'infografis.js'),'utf8')
const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))

function render(data){
 const nodes=new Map()
 const document={querySelector(selector){
  if(!nodes.has(selector))nodes.set(selector,{innerHTML:'',textContent:''})
  return nodes.get(selector)
 }}
 vm.runInNewContext(source,{desa:data,document,e:escape,icon:name=>`<svg>${name}</svg>`,paths:{hall:true,chart:true,pin:true,file:true,gallery:true,leaf:true}})
 return nodes
}

test('halaman publik menampilkan setiap jenis grafik dan kategori tambahan',()=>{
 const data=structuredClone(initial)
 data.infografis.push({judul:'Usaha <Desa>',icon:'chart',chartType:'donut',keterangan:'Jenis usaha warga',satuan:'usaha',data:[['Kuliner',12],['Kerajinan',8]]})
 const nodes=render(data)
 const sections=nodes.get('#infographic-sections').innerHTML
 assert.equal((sections.match(/class="viz-section"/g)||[]).length,7)
 for(const className of ['gender-grid','age-chart','school-chart','marriage-ring','work-grid'])assert.match(sections,new RegExp(`class="${className}"`))
 assert.match(sections,/Usaha &lt;Desa&gt;/)
 assert.doesNotMatch(sections,/<Desa>/)
 assert.match(nodes.get('#info-tabs').innerHTML,/grafik-6/)
})

test('halaman publik tetap terbaca saat kategori infografis kosong',()=>{
 const data=structuredClone(initial)
 data.infografis=[]
 const nodes=render(data)
 assert.equal(nodes.get('#info-tabs').innerHTML,'')
 assert.match(nodes.get('#infographic-sections').innerHTML,/Belum ada infografis/)
})
