# API 接口说明

本站是 GitHub Pages **静态托管**，所以：

- ✅ **GET 接口**：直接以 `.json` 文件提供，线上可用
- ❌ **POST 接口**（询价、下单、物流写入）：静态托管做不了，需要 Serverless 或自建服务
- 🧪 本地预览服务 `http://127.0.0.1:8080` 已内置两个可用的 **POST 接口**，用于演示与联调

线上根地址：`https://lizi-18.github.io/strawart-platform`

---

## 一、GET 接口（线上可用）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/index.json` | 接口目录 |
| GET | `/api/works.json` | 作品列表（含传承人、尺寸、价格、图片路径） |
| GET | `/api/products.json` | 规格 / 装裱 / 折扣 / MOQ |
| GET | `/api/quote.json` | 报价规则与交期 |
| GET | `/api/regions.json` | 全球 10 个市场与时效、可做条款 |
| GET | `/api/faq.json` | 常见问题 |
| GET | `/api/order/MG240612.json` | 订单物流（另有 MG240588、MG240731） |

示例：

```bash
curl https://lizi-18.github.io/strawart-platform/api/works.json
```

```js
const res = await fetch('/api/works.json');
const { data } = await res.json();
console.log(data[0].title, data[0].artisan);
```

响应格式统一：

```json
{ "version": 1, "count": 7, "currency": "USD", "data": [ ... ] }
```

---

## 二、POST 接口（本地服务 / 需 Serverless 才可上线）

本地：`http://127.0.0.1:8080`

### 1. 实时报价

```
POST /api/quote
Content-Type: application/json

{ "size": "l", "frame": "wood", "qty": 60, "gift": true }
```

`size`: `s` 30×40 / `m` 40×60 / `l` 60×90 / `xl` 90×120  
`frame`: `none` / `wood` / `float`

返回：

```json
{
  "currency": "USD", "unit": 336, "gross": 20160,
  "rate": 0.15, "discount": 3024, "subtotal": 17136,
  "ddp": 2056.32, "total": 19192.32, "perUnit": 319.872,
  "leadTime": "7-15 days"
}
```

规则：1 件起订；≥10 件 8% off，≥50 件 15% off；礼盒 +$12/件；DDP 按小计 12% 估算。

### 2. 询价单

```
POST /api/inquiry
Content-Type: application/json

{ "name": "Wang", "email": "hi@studio.com", "qty": 50, "note": "企业年礼，美国，要 DDP" }
```

成功 `201`：

```json
{ "ok": true, "ticket": "INQ-MXEHPD1Z", "replyWithin": "24h" }
```

校验失败 `422`：`missing_fields` / `bad_email`。

```bash
curl -X POST http://127.0.0.1:8080/api/quote \
  -H "Content-Type: application/json" \
  -d '{"size":"l","frame":"wood","qty":60,"gift":true}'
```

---

## 三、要上线真接口，三条路

1. **Cloudflare Workers / Pages Functions**：免费额度足够，`/functions/api/quote.js` 即可接管同路径，前端代码不用改
2. **Vercel / Netlify Functions**：同上，`/api/quote.js`
3. **自建 Node 服务**：直接复用本仓库 `_serve.js` 里的两个 handler

前端已按 REST 形态设计，切换后端只需改 `fetch` 的 base URL。

---

## 四、CORS

本地服务已返回 `Access-Control-Allow-Origin: *`，可直接跨域联调；线上静态 JSON 同源访问无需 CORS。