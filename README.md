# 麦秆画 · 跨境定制（多页站点）

在线预览：**https://lizi-18.github.io/strawart-platform/**
仓库：https://github.com/lizi-18/strawart-platform

## 页面

| 页面 | 文件 | 独立背景 | 主要内容 |
| --- | --- | --- | --- |
| 首页 | `index.html` | 双鹤朝阳 | 品牌三行介绍、精选三款、工艺价值速览 |
| 品牌 | `story.html` | 公开实拍 | 起源、工坊、十年时间线、主理人引语 |
| 工艺 | `craft.html` | 工序实拍 | 六阶段步骤器、工艺图集、材料对比表 |
| 作品 | `gallery.html` | 书法题材 | 14 幅实拍 + 题材筛选，点图带参数进定制 |
| 价值 | `value.html` | 拼贴实拍 | 四笔账、横向对比表、工坊现场、收藏建议 |
| 定制 | `custom.html` | 金牡丹 | 实时报价器（尺寸/装裱/数量/礼盒/DDP） |
| 服务 | `support.html` | 麦秆实拍 | 订单物流查询、FAQ、三种联系方式 |

## 交互

- 导航 7 个页面互相跳转，当前页高亮；切页有淡出过渡
- 作品墙按题材筛选；点任意作品 → `custom.html?theme=xxx`，定制页自动选中题材并显示「定制：锦鲤静水」
- 报价器实时联动；物流查询 8 节点三态；FAQ 手风琴互斥
- 卡片光标高光、图片悬停放大、顶部滚动进度条、移动端抽屉菜单
- 语言面板 69 种语言，整页按需机器翻译并缓存

## 重新生成

页面由 `build.mjs` 生成（7 个页面共用同一套 header/footer/hero 组件）：

```
node build.mjs
```

改文案或加页面只需要改 `build.mjs` 里的页面数据，再执行一次。

---

# 麦秆画 · 跨境定制平台（单文件演示站）

在线预览：**https://lizi-18.github.io/strawart-platform/**

仓库：https://github.com/lizi-18/strawart-platform


非遗麦秆画的品牌背景、工艺价值、实拍精选、定制设计流程、实时报价、订单物流追踪与双语客服。
零依赖单文件，双击 `index.html` 即可运行（无需服务器、无需联网）。
