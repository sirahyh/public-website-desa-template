// Muat salinan konten pengunjung sebelum halaman publik dirender.
(async function () {
 try {
  const content = await window.DesaDemo.loadContent(desa)
  for (const key of Object.keys(desa)) delete desa[key]
  Object.assign(desa, content)
 } catch (error) {
  const note = document.createElement('p')
  note.className = 'demo-storage-warning'
  note.textContent = 'Data demo browser tidak dapat dibaca. Halaman menampilkan data contoh.'
  document.body.prepend(note)
  console.error(error)
 }
 const script = document.createElement('script')
 script.src = '/app.js'
 if (location.pathname.endsWith('/infografis.html')) {
  script.onload = () => {
   const chart = document.createElement('script')
   chart.src = '/infografis.js'
   document.body.append(chart)
  }
 }
 document.body.append(script)
})()
