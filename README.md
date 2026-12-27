# Poke'Catch Assistant（泥潭极速版）

基于原作者的 [Poke'Catch辅助工具](https://greasyfork.org/scripts/609205) 2.36.3（MIT 许可）修改。战斗模拟、游戏数据和大部分界面都来自原作者，这里不是官方版本。

## 安装（电脑版 Chrome / Edge）

1. 下载 [pokecatch-turbo-extension.zip](https://github.com/NightSlayerSq/pokecatch-turbo/raw/main/pokecatch-turbo-extension.zip)，解压到一个以后不会删的文件夹。
2. 打开 `chrome://extensions`（Edge 是 `edge://extensions`），打开右上角的「开发者模式」。
3. 点「加载已解压的扩展程序」，选解压出来的 `pokecatch-turbo-extension` 文件夹。
4. 在油猴里**关掉或删掉其他版本**（原版、泥潭版、多线程版），只留这一个。
5. 安装脚本：[pokecatch-turbo.user.js](https://github.com/NightSlayerSq/pokecatch-turbo/raw/main/pokecatch-turbo.user.js)
6. 刷新游戏。面板标题旁显示「多线程 ×N」就成功了。

不装扩展也能用，会显示「单线程」。手机上只能用单线程，建议装[泥潭版](https://github.com/NightSlayerSq/pokecatch-helper)。

## 更新

- 脚本：油猴自动更新，或再点一次上面的脚本链接。
- 扩展：2.0 起装一次就行，计算代码由脚本带过去，跟着脚本一起更新。
- 还在用 1.x 扩展的：下载新的 zip，清空原文件夹后解压进去，到扩展页面点一下刷新图标，再刷新游戏。以后不用再换。

## 和原版的区别

- 配套扩展用多线程计算，不占用游戏页面
- 打开配队、对战塔、地下规划页面就自动算，改设置自动重算，没有开始按钮
- 好友借出的宝可梦参与配队（每队最多 1 只），并修复游戏更新后读不到好友的问题
- 养成建议按现有资源计算
- 顶栏显示周二超级团体战的推荐阵容
- 常用关卡提前算好
- 地下规划多了几轮换人，去掉了用未拥有宝可梦配的「全局参考阵容」

## 说明

扩展只在 pokecatch-online.app 上运行。计算代码由脚本提供，在扩展的沙盒里执行，不能联网，也没有扩展权限。
使用辅助工具有被游戏处罚的风险，请自行决定。
