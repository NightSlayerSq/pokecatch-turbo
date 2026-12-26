// 后台计算页：给每个游戏页面开两组线程，一组给手动计算，一组给提前计算
const engineReady = Promise.all([
  fetch("engine-id.json").then(r => r.json()),
  fetch("pack.json").then(r => r.text()),
  fetch("manifest.json").then(r => r.json())
]).then(([meta, pack, manifest]) => ({ id: meta.id, pack, version: manifest.version }))

const cores = Math.max(1, Math.floor(navigator.hardwareConcurrency || 2))
const HELPERS = { fg: Math.min(12, Math.max(0, cores - 1)), bg: Math.min(6, Math.max(0, Math.floor(cores / 2) - 1)) }
const IDLE_MS = { fg: 180000, bg: 45000 }

// 类型数组经过扩展通道会变成普通对象，先转成数组
const pack2 = value => JSON.stringify(value, (k, v) => (ArrayBuffer.isView(v) ? Array.from(v) : v))

class Lane {
  constructor(kind, session, pack) {
    this.kind = kind
    this.session = session
    this.pack = pack
    this.jobs = new Map()
    this.primary = null
    this.helpers = []
    this.idle = 0
  }

  start() {
    if (this.primary) return
    const primary = (this.primary = new Worker("engine.js"))
    this.fresh = true
    primary.onmessage = ev => {
      const d = ev.data || {}
      if (!this.jobs.has(d.reqId)) return
      if (d.type !== "progress") this.jobs.delete(d.reqId)
      this.session.send({ t: "msg", data: d })
      if (!this.jobs.size) this.rest()
    }
    primary.onerror = err => {
      const ids = [...this.jobs.keys()]
      this.stop()
      this.jobs.clear()
      for (const id of ids) this.session.send({ t: "crash", id, error: String(err?.message || "线程出错") })
    }
    for (let i = 0; i < HELPERS[this.kind]; i++) {
      const helper = new Worker("engine.js")
      const link = new MessageChannel()
      helper.postMessage({ action: "help", port: link.port1, packJson: this.pack }, [link.port1])
      primary.postMessage({ action: "attach", port: link.port2 }, [link.port2])
      this.helpers.push(helper)
    }
  }

  run(msg) {
    clearTimeout(this.idle)
    this.start()
    this.jobs.set(msg.reqId, msg)
    this.post(msg)
  }

  post(msg) {
    const extra = this.fresh ? { packJson: this.pack } : {}
    this.fresh = false
    this.primary.postMessage({ ...msg, ...extra, pokemonNamesZh: this.session.names || null })
  }

  cancel(id) {
    if (!this.jobs.delete(id)) return
    // 线程正忙着算不要的东西，直接换一组新的，剩下的任务重发
    this.stop()
    this.start()
    for (const msg of this.jobs.values()) this.post(msg)
    if (!this.jobs.size) this.rest()
  }

  rest() {
    clearTimeout(this.idle)
    this.idle = setTimeout(() => { if (!this.jobs.size) this.stop() }, IDLE_MS[this.kind])
  }

  stop() {
    clearTimeout(this.idle)
    this.primary?.terminate()
    for (const h of this.helpers) h.terminate()
    this.primary = null
    this.helpers = []
  }
}

chrome.runtime.onConnect.addListener(async port => {
  if (port.name !== "turbo") return
  const early = []
  let handle = msg => early.push(msg)
  let open = true
  let lanes = null
  port.onMessage.addListener(msg => handle(msg))
  port.onDisconnect.addListener(() => {
    open = false
    if (lanes) for (const lane of Object.values(lanes)) lane.stop()
  })
  const { id, pack, version } = await engineReady
  if (!open) return
  const session = {
    names: null,
    send(msg) { if (open) port.postMessage(pack2(msg)) }
  }
  lanes = { fg: new Lane("fg", session, pack), bg: new Lane("bg", session, pack) }
  handle = raw => {
    const msg = JSON.parse(raw)
    if (msg.t === "names") session.names = msg.names
    else if (msg.t === "run") lanes[msg.lane === "bg" ? "bg" : "fg"].run(msg.data)
    else if (msg.t === "cancel") for (const lane of Object.values(lanes)) lane.cancel(msg.id)
    else if (msg.t === "warm") {
      lanes.fg.start()
      if (!lanes.fg.jobs.size) lanes.fg.rest()
    }
  }
  session.send({ t: "ready", engine: id, threads: HELPERS.fg + 1, version })
  for (const msg of early) handle(msg)
  const beat = setInterval(() => {
    if (!open) clearInterval(beat)
    else if (lanes.fg.jobs.size || lanes.bg.jobs.size) session.send({ t: "alive" })
  }, 2000)
})
