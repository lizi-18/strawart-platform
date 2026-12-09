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
| 定制 | `custom.html` | 金牡丹 | 随心定制工作台：任意题材/尺寸、参考图、构图草案、参考价、客服需求单 |
| 服务 | `support.html` | 麦秆实拍 | 订单物流查询、FAQ、三种联系方式 |

## 交互

- 导航 7 个页面互相跳转，当前页高亮；切页有淡出过渡
- 作品墙按题材筛选；点任意作品 → `custom.html?theme=xxx`，定制页自动带入题材并显示提示
- 随心定制：自由描述 + 参考图 + 任意尺寸，实时参考价与构图草案，一键生成客服需求单
- 报价器实时联动；物流查询 8 节点三态；FAQ 手风琴互斥
- 卡片光标高光、图片悬停放大、顶部滚动进度条、移动端抽屉菜单
- 语言面板 69 种语言，整页秒切，见下文「多语言」

## 随心定制（客服代画）

`custom.html` 不再限制在预设款式内，任何网页上没有的题材都可以先问客服：

- **任意题材**：自由描述（宠物、婚纱照、全家福、公司 LOGO、城市天际线、家族图腾…），
  参考图最多 5 张，没有图也可以只写描述。
- **任意尺寸**：10–300cm 按厘米填，常用尺寸只作快捷按钮；装裱、风格、数量、预算、
  期望到手时间、用途与目的地都可填，另有「其他要求」。
- **构图草案**：按描述在本地生成 SVG 草案（`assets/genart.js`），可「换一版」，
  不改描述也会出不同构图。
- **参考价**：按面积 + 装裱 + 题字估算，含 12% DDP 估算；10 / 50 件有批量折扣；
  尺寸超范围或异形显示「待核价」。
- **客服需求单**：一键生成结构化需求单，可复制、下载 `.txt`、发邮件、WhatsApp，
  或直接发进右下角在线客服对话；机器人会识别需求单并回复跟进承诺。
- **草稿与历史**：「草稿自动保存」与「我的定制单」存在浏览器 `localStorage`
  （`sa-bespoke-draft-v1` / `sa-bespoke-list-v1`），不上传服务器；参考图仅本页预览，不落库。
- 逻辑在 `assets/custom.js`，样式在 `assets/site.css` 的「随心定制 / BESPOKE」段。
- `?theme=peony|crane|koi|moon|portrait|calligraphy|city|pet` 仍可从作品墙带入题材；
  显式带参数时优先于本地草稿。

## 背景轮播

全站固定背景与首页首屏各有一组 5 张实拍交叉淡入轮播（首页额外带缓慢推近），
统一使用 `assets/bg/` 下的 5 张图，节奏 40 秒一轮、每张约 8 秒：

| 文件 | 出处（原图页面） |
| --- | --- |
| `bg-01-puyang-wangshi.jpg` | 搜狐《全省50个！濮阳王氏麦秆画成功入选》<br>https://www.sohu.com/a/894417150_121106991 |
| `bg-02-meitian.jpg` | 新浪《中国一绝 麦田里长出的最美民俗画》<br>https://k.sina.com.cn/article_2516798477_p96034c0d001004esh.html |
| `bg-03-pusu-fanhua.jpg` | B 站《在朴素中寻找繁华的民间瑰宝——麦秆画》<br>https://www.bilibili.com/read/cv12093373 |
| `bg-04-sina-miaojue.jpg` | 新浪《中国民间手工艺术巅峰之作——麦秆画 美妙绝伦》<br>https://k.sina.com.cn/article_6495094228_1832345d400100c2na.html |
| `bg-05-custom.jpg` | 用户提供图（多彩非遗 · 麦秆画） |

换图只需替换 `assets/bg/` 里的文件，或改 `build.mjs` 中首页 `hero({ slides: [...] })`
与 `assets/site-extra.js` 里的 `SLIDES` 数组，然后 `node build.mjs` 重新生成。

## 多语言

- **预生成语言包**：`assets/i18n/<语言代码>.json`，每种语言约 660 条页面文案
  （正文、导航、页脚、按钮、表单 placeholder、图片 alt、客服话术等），
  当前已生成 38 种（`assets/i18n/index.json` 为清单）；运行 `node tools/gen-i18n.mjs`
  可补齐其余语言，未生成的语言自动走下面的机器翻译。
- **切换流程**：选中语言 → 立刻铺上本地缓存/预生成包（毫秒级）→ 仅对运行时才出现的
  新文案（如报价结果、地图标签、聊天气泡）调用 MyMemory 机器翻译补齐。
- **全量覆盖**：用 TreeWalker 扫整页文本节点 + `placeholder/title/aria-label/alt`，
  并监听 `MutationObserver`，动态渲染的内容也会自动翻译；切回中文一键还原。
- **速度**：语言包按需 `fetch` 并缓存在 `localStorage`（`pack.v1.<lang>`），
  首次切换约 100–300ms，之后 0 请求；机器翻译结果同样按语言缓存。
- 重新生成语言包：`node tools/gen-i18n.mjs`（需要联网调用 Google 翻译端点，
  源文案在 `tools/strings-zh.json`）。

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
