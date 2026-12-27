// 沙盒页：没有扩展权限，也不能联网。收到油猴脚本传来的计算代码后运行它
window.addEventListener("message", first => {
  const port = first.ports[0]
  const { version } = first.data
  const send = text => port.postMessage(text)
  let handle = null
  port.onmessage = ev => {
    if (handle) return handle(ev.data)
    const msg = JSON.parse(ev.data)
    if (msg.t !== "boot") return
    try {
      handle = new Function("boot", "send", `return (${msg.host})(boot, send)`)({ ...msg, version }, send)
    } catch {
      send(JSON.stringify({ t: "down" }))
    }
  }
  send(JSON.stringify({ t: "shell", proto: 2, version }))
}, { once: true })
