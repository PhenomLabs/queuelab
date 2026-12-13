import {createQueue,tick} from './engine.js'

const el = id => document.getElementById(id)
const controls = [...document.querySelectorAll('input')]
const options = {}
let q = createQueue()
let timer
function configure() {
  controls.forEach((input,i) => {
    options[input.id] = Number(input.value)
    input.previousElementSibling.querySelector('output').value = input.value + [' jobs/s','','%',''][i]
  })
}
function render() {
  for (const key of ['ready','delayed','done','dead']) {
    el(key).textContent = (q[key].length ?? q[key]).toLocaleString()
  }
  el('sent').textContent = q.sent + ' submitted'
  el('retries').textContent = q.retries + ' retries scheduled'
  el('clock').textContent = 'T + ' + q.time + 's'
  const peak = Math.max(0,...q.history)
  el('peak').textContent = 'Peak ' + peak
  const points = q.history.map((n,i) => (i+60-q.history.length)*10 + ',' + (188-182*n/(peak||1)))
  if (points.length<60) points.unshift('0,188')
  el('line').setAttribute('points',points.join(' '))
  el('area').setAttribute('d','M'+points.join(' L')+' L590,190 L0,190 Z')
  el('status').textContent = full() ? '100k backlog limit reached. Reset or drain the queue.' : timer ? 'Running' : 'Paused'
  el('play').textContent = timer ? 'Pause' : 'Start'
}
function full() {
  return q.ready.length+q.delayed.length>=100000 && options.rate>0
}
function pause() {
  clearInterval(timer)
  timer = undefined
}
function advance() {
  if (!full()) tick(q,options)
  if (full()) pause()
  render()
}
function start() {
  pause()
  timer = setInterval(advance,1000)
  advance()
}
el('play').onclick = () => {if(timer){pause(); render()} else start()}
el('step').onclick = () => {pause(); advance()}
el('reset').onclick = () => {pause(); q=createQueue(); render()}
for (const input of controls) input.oninput = () => {configure(); render()}
for (const button of document.querySelectorAll('[data-values]')) {
  button.onclick = () => {
    button.dataset.values.split(',').forEach((v,i) => controls[i].value=v)
    configure()
    start()
  }
}
configure()
render()
