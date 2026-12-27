// 每个游戏页面对应一个沙盒页，这里只负责传话；游戏页面关掉就删掉沙盒，里面的线程一起结束
const version = chrome.runtime.getManifest?.().version || ""

chrome.runtime.onConnect.addListener(port => {
  if (port.name !== "turbo") return
  const link = new MessageChannel()
  const box = document.createElement("iframe")
  box.src = "box.html"
  box.onload = () => box.contentWindow.postMessage({ version }, "*", [link.port2])
  link.port1.onmessage = ev => port.postMessage(ev.data)
  port.onMessage.addListener(raw => link.port1.postMessage(raw))
  port.onDisconnect.addListener(() => {
    link.port1.close()
    box.remove()
  })
  document.body.append(box)
})
