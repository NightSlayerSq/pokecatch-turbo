// 只负责一件事：需要时打开后台计算页
let opening = null

async function ensureHost() {
  if (await chrome.offscreen.hasDocument()) return
  if (!opening) {
    opening = chrome.offscreen
      .createDocument({ url: "host.html", reasons: ["WORKERS"], justification: "在后台线程里计算配队" })
      .finally(() => { opening = null })
  }
  await opening
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg?.t !== "open-host") return
  ensureHost().then(() => reply({ ok: true }), err => reply({ ok: false, error: String(err) }))
  return true
})
