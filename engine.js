// Each tick represents one second. Workers can attempt one job per tick.
export function createQueue() {
  return {time:0, ready:[], delayed:[], sent:0, done:0, dead:0, retries:0, history:[]}
}

export function tick(q, {rate, workers, failure, retryLimit}, random = Math.random) {
  q.time++
  const waiting = []
  for (const job of q.delayed) {
    if (job.due <= q.time) q.ready.push(job)
    else waiting.push(job)
  }
  q.delayed = waiting
  for (let i=0; i<rate; i++) q.ready.push({attempts:0})
  q.sent += rate
  for (const job of q.ready.splice(0,workers)) {
    if (random() >= failure/100) q.done++
    else if (job.attempts >= retryLimit) q.dead++
    else {
      job.due = q.time + 2 ** job.attempts
      job.attempts++
      q.retries++
      q.delayed.push(job)
    }
  }
  q.history.push(q.ready.length + q.delayed.length)
  if (q.history.length > 60) q.history.shift()
}
