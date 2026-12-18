// Visualisasi data contoh pada content.js.
const formatInfo = value => new Intl.NumberFormat('id-ID').format(value)
const datasets = desa.infografis
const totals = datasets.map(item => item.data.reduce((sum, [, value]) => sum + value, 0))
const colors = ['#24755a', '#7eac81', '#d5ad64', '#6b9fa1', '#adb789', '#c99074']
const percent = (value, total) => (value / total * 100).toFixed(1)
const sectionTitle = (index, subtitle) => `<div class="viz-title"><div><span class="section-kicker">0${index + 1} / DEMOGRAFI</span><h2>${datasets[index].judul}</h2><p>${subtitle}</p></div><span class="viz-total">${formatInfo(totals[index])} <small>jiwa</small></span></div>`
const key = (label, value, total, index) => `<div class="viz-key"><i style="background:${colors[index % colors.length]}"></i><span>${label}</span><b>${formatInfo(value)}</b><small>${percent(value, total)}%</small></div>`

const gender = datasets[0].data
const age = datasets[1].data
const hamlet = datasets[2].data
const married = datasets[3].data
const school = datasets[4].data
const work = datasets[5].data
const [population, household] = desa.statistik
const menuNames = ['Penduduk', 'Kelompok Umur', 'Dusun', 'Perkawinan', 'Pendidikan', 'Pekerjaan']

document.querySelector('#info-tabs').innerHTML = menuNames.map((name, index) =>
  `<a href="#grafik-${index}" aria-label="Lihat infografis ${name}">${icon(datasets[index].icon)}<span>${name}</span></a>`
).join('')

document.querySelector('#stats').innerHTML = [
  [population[0], population[1], 'hall'],
  [household[0], household[1], 'file'],
  [gender[0][0], formatInfo(gender[0][1]), 'chart'],
  [gender[1][0], formatInfo(gender[1][1]), 'leaf']
].map(([label, value, symbol]) => `<div class="stat-tile">${icon(symbol)}<div><strong>${value}</strong><span>${label}</span></div></div>`).join('')

const split = gender.map(([label, value], index) => `<div class="gender-person gender-person-${index}"><span>${label}</span><strong>${formatInfo(value)}</strong><small>${percent(value, totals[0])}% dari total penduduk</small></div>`).join('')
const genderBar = gender.map(([, value], index) => `<span style="width:${percent(value, totals[0])}%;background:${colors[index]}"></span>`).join('')
const ageMax = Math.max(...age.map(([, value]) => value))
const ageChart = age.map(([label, value], index) => `<div class="age-column"><span>${formatInfo(value)}</span><div class="age-rail"><i style="height:${Math.max(4, value / ageMax * 100)}%;background:${colors[index]}"></i></div><small>${label}</small></div>`).join('')
const hamletMax = Math.max(...hamlet.map(([, value]) => value))
const hamletChart = hamlet.map(([label, value], index) => `<div class="hamlet-row"><div class="hamlet-number">0${index + 1}</div><div class="hamlet-main"><div><b>Dusun ${label}</b><strong>${formatInfo(value)} <small>jiwa</small></strong></div><div class="hamlet-track"><span style="width:${value / hamletMax * 100}%;background:${colors[index]}"></span></div></div></div>`).join('')
let running = 0
const marriageGradient = married.map(([, value], index) => {
  const start = running
  running += value / totals[3] * 100
  return `${colors[index]} ${start}% ${running}%`
}).join(',')
const marriageKeys = married.map(([label, value], index) => key(label, value, totals[3], index)).join('')
const schoolMax = Math.max(...school.map(([, value]) => value))
const schoolChart = school.map(([label, value], index) => `<div class="school-row"><span>${label}</span><div class="school-track"><i style="width:${value / schoolMax * 100}%;background:${colors[index]}"></i></div><b>${formatInfo(value)}</b></div>`).join('')
const workChart = work.map(([label, value], index) => `<div class="work-card"><div class="work-icon" style="background:${colors[index]}"></div><small>${label}</small><strong>${formatInfo(value)}</strong><span>${percent(value, totals[5])}% penduduk</span></div>`).join('')

document.querySelector('#infographic-sections').innerHTML = `
<section class="viz-section" id="grafik-0">${sectionTitle(0, 'Komposisi laki-laki dan perempuan di desa.')}
  <div class="gender-grid">${split}</div><div class="gender-bar" aria-label="Laki-laki ${gender[0][1]} dan perempuan ${gender[1][1]}">${genderBar}</div></section>
<section class="viz-section" id="grafik-1">${sectionTitle(1, 'Sebaran warga dari usia dini hingga lanjut usia.')}
  <div class="age-chart" role="img" aria-label="Grafik batang penduduk berdasarkan kelompok umur">${ageChart}</div></section>
<section class="viz-section" id="grafik-2">${sectionTitle(2, 'Persebaran penduduk di empat dusun.')}
  <div class="hamlet-chart">${hamletChart}</div></section>
<section class="viz-section" id="grafik-3">${sectionTitle(3, 'Rincian status perkawinan warga.')}
  <div class="marriage-layout"><div class="marriage-ring" style="background:conic-gradient(${marriageGradient})" role="img" aria-label="Diagram lingkaran status perkawinan"><div><strong>${formatInfo(totals[3])}</strong><small>penduduk</small></div></div><div class="marriage-legend">${marriageKeys}</div></div></section>
<section class="viz-section" id="grafik-4">${sectionTitle(4, 'Pendidikan terakhir dan penduduk usia sekolah.')}
  <div class="school-chart">${schoolChart}</div></section>
<section class="viz-section" id="grafik-5">${sectionTitle(5, 'Kegiatan utama dan mata pencaharian warga.')}
  <div class="work-grid">${workChart}</div></section>`
