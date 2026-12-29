# 菜单二维码试印单

[在线打开中文版](https://kanokeine.github.io/menu-qr-print-test/#zh) · [下载离线 HTML](https://github.com/KanoKeine/menu-qr-print-test/releases/download/v1.0.0/Menu-Scan-Proof-1.0.html) · [英文说明](README.md)

![菜单码六格试印单样张](art/menu-proof-zh.jpg)

把门店公开菜单链接做成六个印刷样本。每张纸上有三个尺寸、两种纠错等级和一条 50 毫米标尺。适合在印一整套桌牌前，先用实际纸张和手机复核。

## 用一张纸决定下一步

1. 将示例换成真实菜单网址，确认客人无需登录即可打开。只用可公开分享、长期有效的 HTTPS 网址。中英文切换会保留当前记录。
2. 选择 A4 或美式 Letter 纸，填写打印机分辨率，再点“更新试印单”。默认 24、34、46 毫米已经包含四边留白。尺寸可以在 12 至 50 毫米之间调整，按从小到大填写。
3. 下载空白 PDF，打印选择“实际大小”或 100%，关闭适应页面。量标尺两端刻线的距离，填入下方记录表。如果量得 49 毫米，说明被缩到 98%，先调整打印再测。
4. 用纸遮住其他五个码。先近距离扫，再坐到餐桌旁扫，最后在灯光下斜着扫。打开了正确菜单才算通过。点一次通过，点两次失败，第三次清空。若打印后要覆膜，记得在覆膜后重测。
5. 下载带标记的 PDF 或 CSV。选中一个码可导出 SVG。不要裁掉白边。正式制作前换另一部手机再扫一次。

## 怎样读结果

左列 A 是 M 级，右列 B 是 Q 级。级别越高，冗余通常越多，同样大小下单个方格可能变得更小。试印时记得对照单张编号、尺寸和等级。

假设码本身一边有 n 个模块，则每格边长为外宽除以（n + 8），四边各留 4 格。每格预计打印点数由边长乘打印 DPI 再除以 25.4 得出。软件按标尺实测比例折算，以每格至少四个打印点为参考。只有换成真实链接、标尺偏差在 1% 内且同一个码三项通过时，才会列出满足参考值的最小尺寸。尺寸相同时优先显示 M。灯光、镜头、印刷质量和实际扫码距离都可能改变结果。

有关打印点数和留白，可查阅 [DENSO WAVE 的模块尺寸说明](https://www.qrcode.com/en/howto/cell.html)和[留白要求](https://www.qrcode.com/en/howto/code.html/index.html)。

## 链接和数据

- 只接收标准 HTTPS 端口和域名，转换后网址最多 420 字节。工具不访问输入网址，也无法判断站点是否安全或在线。确认编码后的目标再印刷。
- PDF 和 SVG 中可以扫出完整链接，请勿输入私密令牌或一次性网址。CSV 不含网址和主机名，含纸张、测量值、试扫结果等。六位编号只供配对。
- 页面关闭后记录不保留，请先导出。想断网使用，下载独立 HTML 即可。完整压缩包解压后打开 `index.html`，`examples` 内有四份示例。示例域名不能用于实际点餐。
- 如需制作编号桌牌，可[先免费排两桌](https://kanokeine-workshop.pages.dev/qr-menu-table-tent-maker)。另售的 [Table Tent Studio](https://kanokeine-tools-shop.fourthwall.com/products/qr-menu-table-tents-bulk-table-links-table-tent-studio?utm_source=menu_scan_proof&utm_medium=free_tool&utm_campaign=table_tent_studio) 支持最多 200 桌、重复检查及单桌补印。它按 46 毫米 M 级输出，网址最多 106 字节，主机名最多 64 字符。请用免费版检查相容性。

源码和原始版式使用 [MIT 许可](LICENSE)。二维码编码库和 PDF 字体子集的许可见 [QR-LICENSE](vendor/QR-LICENSE.txt) 与 [OFL](vendor/OFL.txt)。
