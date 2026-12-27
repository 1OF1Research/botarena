import { bots } from './bots.js'
import { duel } from './engine.js'
import { hash } from './hash.js'
import { robot, box, icon } from './art.js'

const names = Object.keys(bots)
const routes = { arena:'Arena', replay:'Replay', board:'Leaderboard', versions:'Versions', dev:'Developer' }
const query = new URLSearchParams(location.search)
const main = document.querySelector('main')
const seed = query.get('seed') || '20261226'
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let log = duel(seed, 'Taktik', 'Zufall-fix')
let digest = hash(log)
let cursor = query.get('shot') === 'replay' ? 34 : query.get('shot') === 'arena' ? 13 : 0
let timer, page
const pad = n => String(n).padStart(2,'0')
const badge = name => `<span class="bot c${names.indexOf(name)}">${robot(names.indexOf(name))}<b>${name}</b></span>`
const identity = () => `<section class="identity"><div><small>Duel seed</small>${escape(log.seed)}</div><div><small>Log hash · FNV-1a</small>${digest}</div></section>`

function setup() {
  return `<form>${log.players.map((p,i)=>`<label>Bot ${'AB'[i]}<select name="bot">${names.map(n=>`<option ${p===n?'selected':''}>${n}</option>`).join('')}</select></label>`).join('')}
    <label>Seed<input required name="seed" value="${escape(log.seed)}"></label>
    <button>${icon('reset')}${page==='arena'?'New duel':'Open replay'}</button></form>`
}

function card(s, i, r) {
  const won = r.winner === i
  return `<article class="seat side${i}">
    <div class="row"><small>Seat ${'AB'[i]}</small>${won?`<b class="win">★ WON +${r.profit}</b>`:''}</div>
    <div class="portrait">${robot(names.indexOf(s.name))}<div><h2>${s.name}</h2>
    <span class="score">${s.score}</span> pts</div></div>
    <div class="row bid"><span>Bid &nbsp; <b>${s.bid ?? 'Pass'}</b></span><span>${s.valid?'✓ Valid':s.bid===null?(s.capacity<r.size?'Low capacity':'No margin'):'Invalid'}</span></div>
    <div class="row"><span>Capacity</span><b>${s.capacity} / 24</b></div>
    <div class="meter">${Array.from({length:24},(_,k)=>`<i class="${k<s.capacity?'lit':''}"></i>`).join('')}</div>
  </article>`
}

function stage() {
  const r = log.rounds[cursor]
  const final = cursor === 59
  const summary = final ? `${log.winner===null?'Draw':log.players[log.winner]+' wins the duel'}`
    : r.winner===null?'Unclaimed':r.seats[r.winner].name+' wins'
  return `<div class="row status"><div>${[0,1].map(l=>`<button data-step="${l*30}" class="${l===r.leg?'active':''}">Playing ${l+1}</button>`).join('')}</div>
    <span>Seat A wins equal bids &nbsp; · &nbsp; Seats swap after 30 orders</span></div>
    <div class="stage">${card(r.seats[0],0,r)}
      <article class="parcel"><small>Order ${pad(r.index+1)} / 30</small>${box}
      <div class="row"><span>Size</span><b>${r.size} units</b></div>
      <div class="row"><span>Ceiling</span><b>${r.ceiling} pts</b></div>
      <div class="row"><span>Cost</span><b>${r.size*3} pts</b></div>
      <h3>${summary}</h3>${final ? log.players.map((name,i)=>name+' '+log.totals[i]).join(' · ')+'<br>' : ''}${r.rule}</article>
      ${card(r.seats[1],1,r)}</div>
    <section class="controls"><button title="Step back" data-step="${cursor-1}" ${cursor===0?'disabled':''}>${icon('back')}</button>
    <button class="primary" id="play">${timer?icon('pause')+'Pause':icon('play')+(final?'Restart':'Play')}</button>
    <button title="Step forward" data-step="${cursor+1}" ${final?'disabled':''}>${icon('next')}</button>
    <div class="track">${log.rounds.slice(r.leg*30,r.leg*30+30).map(t=>`<button title="Order ${t.index+1}" data-step="${30*t.leg+t.index}" class="side${t.winner} ${t.index<=r.index?'past':''} ${t.index===r.index?'now':''}"></button>`).join('')}</div>
    <b>${pad(r.index+1)} / 30</b></section>`
}

function replay() {
  return `<h2>Decision log</h2><section class="scroll"><table><thead><tr><th>Playing</th><th>Order</th><th>Seat A</th><th>Seat B</th><th>Winner</th><th>Decision</th></tr></thead><tbody>
  ${log.rounds.map((r,i)=>`<tr data-step="${i}" id="r${i}"><td>${r.leg+1}</td><td>${pad(r.index+1)}</td>${r.seats.map(s=>`<td>${s.name} · ${s.bid??'Pass'} ${s.valid?'✓':'–'}</td>`).join('')}<td>${r.seats[r.winner]?.name??'—'}</td><td>${r.rule}</td></tr>`).join('')}</tbody></table></section>`
}

function board() {
  const rows = names.map(name=>({name,w:0,d:0,l:0,points:0,total:0}))
  const matches = []
  for (const [i,a] of rows.entries()) for (const b of rows.slice(i+1)) {
    const match = duel(log.seed,a.name,b.name)
    matches.push(match)
    ;[a,b].forEach((row,k)=>{
      const result = match.winner===null?'d':match.winner===k?'w':'l'
      row[result]++
      row.points += {w:3,d:1,l:0}[result]
      row.total += match.totals[k]
    })
  }
  rows.sort((a,b)=>b.points-a.points || b.total-a.total)
  return `<p>Round robin · ${matches.length} duels · Both seat orders · Seed ${escape(log.seed)}</p>
    <section><table class="league"><thead><tr><th>Rank</th><th>Strategy</th><th>Wins</th><th>Draws</th><th>Losses</th><th>Avg score</th><th>Points</th></tr></thead>
    <tbody>${rows.map((r,i)=>`<tr><td>${pad(i+1)}</td><td>${badge(r.name)}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${(r.total/(rows.length-1)).toFixed(2)}</td><td>${r.points}</td></tr>`).join('')}</tbody></table></section>
    <p>Win +3 &nbsp; · &nbsp; Draw +1 &nbsp; · &nbsp; Loss 0 &nbsp; · &nbsp; Average score breaks ties</p>
    <h2>Match results</h2><div class="matches">${matches.map(m=>`<button data-pair="${m.players.join(',')}">${m.players[0]} <b>${m.totals.join(' – ')}</b> ${m.players[1]} ${icon('replay')}</button>`).join('')}</div>`
}

function versions() {
  const seeds = [log.seed,log.seed+'1',log.seed+'2']
  const changes = []
  const cards = ['Sprint','Marge','Zufall-fix'].map(opponent=>{
    const totals = [0,0]
    for (const seed of seeds) {
      const [old,next] = ['Taktik','Taktik-2'].map((name,i)=>{
        const m = duel(seed,name,opponent)
        totals[i]+=m.totals[0]
        return m.rounds
      })
      old.forEach((a,i)=>{
        const b = next[i]
        const outcome = r => r.winner===null?'Unclaimed':`${r.winner===r.leg?'Taktik'+(r===a?'':'-2'):opponent} +${r.profit}`
        if (a.winner!==b.winner || a.profit!==b.profit)
          changes.push(`<tr><td>${opponent}</td><td>${escape(seed)}</td><td>${a.leg+1}</td><td>${pad(a.index+1)}</td><td>${outcome(a)}</td><td>${outcome(b)}</td></tr>`)
      })
    }
    const delta = totals[1]-totals[0]
    return `<article>${badge(opponent)}<div class="row">Taktik <b>${totals[0]}</b></div><div class="row">Taktik-2 <b>${totals[1]}</b></div><div class="row bid">Score change <b class="side${delta<0?1:0}">${delta>0?'+':''}${delta}</b></div></article>`
  })
  return `<p>Taktik vs Taktik-2 · Total scores across both seats on seeds ${seeds.map(escape).join(', ')}</p><div class="comparison">${cards.join('')}</div>
    <h2>Changed orders (${changes.length})</h2><section><table><thead><tr><th>Opponent</th><th>Seed</th><th>Playing</th><th>Order</th><th>Original winner</th><th>New winner</th></tr></thead><tbody>${changes.join('')}</tbody></table></section>`
}

function developer() {
  return `<section class="docs"><h2>Duel log</h2><p>${log.players.join(' vs ')} · Seed ${escape(log.seed)} · ${digest}</p>
  <button id="export" class="primary">Export JSON</button> <button id="import">Import JSON</button><input type="file" hidden accept=".json" id="file"><p id="error"></p>
  <h2>Bot interface</h2><p>Return an integer bid or null to pass. Both bids stay sealed until both bots respond. Use random() for seeded draws in [0, 1).</p>
  <pre>function steady({ size, ceiling, capacity, index, ordersLeft, score }, random) {
  const bid = 3 * size + 2
  return capacity >= size && bid <= ceiling ? bid : null
}</pre>
  <p>size (1–5) and ceiling (8–28) describe the order. capacity starts at 24 and score at 0 for each playing. index starts at 0 and ordersLeft includes the current order.</p>
  <p>A valid bid exceeds 3 × size, stays at or below the ceiling and requires enough capacity. The lowest valid bid wins, with ties going to A. Two passes leave the order unclaimed.</p>
  <p>For size 2, ceiling 12 and capacity 10, steady bids 8. Against 9 it wins 2 points and has 8 units left. After 30 orders the seats swap. Combined scores decide the duel, with equal totals a draw.</p></section>`
}

function pause() {
  clearInterval(timer)
  timer = null
}

function update() {
  if (cursor===59) pause()
  document.querySelector('#stage').innerHTML = stage()
  if (page==='replay') {
    document.querySelector('tr.active')?.classList.remove('active')
    const row = document.querySelector('#r'+cursor)
    row.classList.add('active')
    document.querySelector('.scroll').scrollTop = row.offsetTop - 45
  }
}

function render() {
  pause()
  const route = location.hash.slice(2) || query.get('shot')
  page = Object.hasOwn(routes,route) ? route : 'arena'
  document.querySelector('nav').innerHTML = Object.entries(routes).map(([id,title])=>
    `<a href="#/${id}" class="${id===page?'active':''}">${icon(id)}${title}</a>`).join('')
  const playing = ['arena','replay'].includes(page)
  main.innerHTML = `<div class="row heading"><h1>${{arena:'Duel arena',versions:'Version comparison'}[page]||routes[page]}</h1>${playing?setup():''}</div>`+
    (playing ? `<div id="stage"></div>${identity()}${page==='replay'?replay():''}` : {board,versions,dev:developer}[page]())
  if (playing) update()
}

function openLog(data, route) {
  log = data
  digest = hash(log)
  cursor = 0
  if (location.hash==='#/'+route) render()
  else location.hash = '/'+route
}

main.onsubmit = e=>{
  e.preventDefault()
  const fields = new FormData(e.target)
  openLog(duel(fields.get('seed'),...fields.getAll('bot')),page)
}
main.onclick = e=>{
  const el = e.target.closest('button,[data-step]')
  if (!el) return
  if (el.dataset.pair) openLog(duel(log.seed,...el.dataset.pair.split(',')),'replay')
  if (el.dataset.step!==undefined) {
    pause()
    cursor = Number(el.dataset.step)
    update()
  }
  if (el.id==='play') {
    if (timer) pause()
    else {
      if (cursor===59) cursor=0
      timer=setInterval(()=>{ cursor++; update() },900)
    }
    update()
  }
  if (el.id==='export') {
    const link = document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(log)],{type:'application/json'}))
    link.download='duel-'+digest+'.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  if (el.id==='import') document.querySelector('#file').click()
}
main.onchange = async e=>{
  if (e.target.id!=='file') return
  try {
    const data = JSON.parse(await e.target.files[0].text())
    if (typeof data.seed!=='string' || data.players.length!==2 || !data.players.every(n=>names.includes(n))
        || JSON.stringify(data)!==JSON.stringify(duel(data.seed,...data.players))) throw Error()
    openLog(data,'replay')
  } catch {
    e.target.value=''
    document.querySelector('#error').textContent='Choose an unmodified BotArena JSON export for these bot versions.'
  }
}
window.onhashchange=render
render()
