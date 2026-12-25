const formatInfo = value => new Intl.NumberFormat('id-ID').format(value)
const datasets = desa.infografis
const colors = ['#24755a', '#7eac81', '#d5ad64', '#6b9fa1', '#adb789', '#c99074']
const percent = (value, total) => total ? (value / total * 100).toFixed(1) : '0.0'
const sum = items => items.reduce((total, [, value]) => total + value, 0)
const color = index => colors[index % colors.length]

function renderComparison(items, total) {
 const cards = items.map(([label, value], index) => `<div class="gender-person gender-person-${index % 2}"><span>${e(label)}</span><strong>${formatInfo(value)}</strong><small>${percent(value, total)}% dari total</small></div>`).join('')
 const bar = items.map(([, value], index) => `<span style="width:${percent(value, total)}%;background:${color(index)}"></span>`).join('')
 return `<div class="gender-grid">${cards}</div><div class="gender-bar" role="img" aria-label="Perbandingan nilai tiap kategori">${bar}</div>`
}

function renderVerticalBars(items) {
 const max = Math.max(...items.map(([, value]) => value), 0)
 const bars = items.map(([label, value], index) => `<div class="age-column"><span>${formatInfo(value)}</span><div class="age-rail"><i style="height:${max ? value / max * 100 : 0}%;background:${color(index)}"></i></div><small>${e(label)}</small></div>`).join('')
 return `<div class="age-chart" role="img" aria-label="Grafik batang vertikal">${bars}</div>`
}

function renderHorizontalBars(items) {
 const max = Math.max(...items.map(([, value]) => value), 0)
 const bars = items.map(([label, value], index) => `<div class="school-row"><span>${e(label)}</span><div class="school-track"><i style="width:${max ? value / max * 100 : 0}%;background:${color(index)}"></i></div><b>${formatInfo(value)}</b></div>`).join('')
 return `<div class="school-chart" role="img" aria-label="Grafik batang horizontal">${bars}</div>`
}

function renderDonut(items, total, unit) {
 let running = 0
 const gradient = total ? items.map(([, value], index) => {
  const start = running
  running += value / total * 100
  return `${color(index)} ${start}% ${running}%`
 }).join(',') : '#e0e9df'
 const legend = items.map(([label, value], index) => `<div class="viz-key"><i style="background:${color(index)}"></i><span>${e(label)}</span><b>${formatInfo(value)}</b><small>${percent(value, total)}%</small></div>`).join('')
 return `<div class="marriage-layout"><div class="marriage-ring" style="background:conic-gradient(${gradient})" role="img" aria-label="Diagram donat"><div><strong>${formatInfo(total)}</strong><small>${e(unit)}</small></div></div><div class="marriage-legend">${legend}</div></div>`
}

function renderCards(items, total) {
 const cards = items.map(([label, value], index) => `<div class="work-card"><div class="work-icon" style="background:${color(index)}"></div><small>${e(label)}</small><strong>${formatInfo(value)}</strong><span>${percent(value, total)}% dari total</span></div>`).join('')
 return `<div class="work-grid">${cards}</div>`
}

function renderChart(item, total) {
 switch (item.chartType) {
  case 'comparison': return renderComparison(item.data, total)
  case 'horizontal-bar': return renderHorizontalBars(item.data)
  case 'donut': return renderDonut(item.data, total, item.satuan)
  case 'cards': return renderCards(item.data, total)
  default: return renderVerticalBars(item.data)
 }
}

function renderSection(item, index) {
 const total = sum(item.data)
 return `<section class="viz-section" id="grafik-${index}"><div class="viz-title"><div><span class="section-kicker">${String(index + 1).padStart(2, '0')} / INFOGRAFIS DESA</span><h2>${e(item.judul)}</h2><p>${e(item.keterangan)}</p></div><span class="viz-total">${formatInfo(total)} <small>${e(item.satuan)}</small></span></div>${renderChart(item, total)}</section>`
}

document.querySelector('.info-hero .section-kicker').textContent = 'DATA DESA · ' + (desa.anggaran.find(([label]) => label === 'Tahun anggaran')?.[1] || '')
document.querySelector('.info-hero p').textContent = `Jelajahi data ${desa.nama} melalui berbagai visualisasi.`

const statIcons = ['hall', 'file', 'chart', 'leaf']
document.querySelector('#stats').innerHTML = desa.statistik.map(([label, value], index) => `<div class="stat-tile">${icon(statIcons[index % statIcons.length])}<div><strong>${e(value)}</strong><span>${e(label)}</span></div></div>`).join('')
document.querySelector('#info-tabs').innerHTML = datasets.map((item, index) => `<a href="#grafik-${index}" aria-label="Lihat infografis ${e(item.judul)}">${icon(paths[item.icon] ? item.icon : 'chart')}<span>${e(item.judul)}</span></a>`).join('')
document.querySelector('#infographic-sections').innerHTML = datasets.length ? datasets.map(renderSection).join('') : '<p class="empty-info">Belum ada infografis yang ditampilkan.</p>'
