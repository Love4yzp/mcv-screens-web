# services/screens/web/CLAUDE.md

基地车"大屏幕"的 Vite + React + TypeScript 前端。

## 边界声明（重要）

- 本目录是独立的前端子项目。改本目录代码时，**不要**参考：
  - `services/` 下其他兄弟目录（chirpstack/xiaozhi/reachy/openclaw）——后端服务，无关
  - `services/screens/indicator/`（ESP-IDF C/C++ 固件）——技术栈完全不同
  - `services/screens/design/`（设计源 + ESPHome YAML + Python 发布工具）——只通过 MQTT 主题契约耦合，不要 import 其代码
- 唯一的跨子目录共享：MQTT 主题字段定义来自 `services/screens/design/epaper/e1101-mcv.src.yaml`（**只读**参考，不要修改也不要从这里 import）

## 本应用范围

- **技术栈**：Vite 7 + React 19 + TypeScript + TailwindCSS v4 + react-router-dom v7
- **关键依赖**：`mqtt`（订阅基地车 MQTT broker）、`d3-geo`（地理可视化）、`motion`（动画）
- **入口**：`index.html` + `src/`
- **package.json `name`**：`display`（不是 `web`，历史遗留）

## 常用命令

```bash
cd services/screens/web
pnpm dev          # 本地开发
pnpm build        # tsc -b && vite build
pnpm lint         # eslint
pnpm preview      # 预览构建产物
```

## 部署目标

待定（暂未接入 `./car`）。

## 关键约束

- MQTT broker 地址硬编码会让继任者抓瞎——要在配置文件或 env 里读（参考 `vite.config.ts` 的 env 处理）
- 三块屏共享一个 MQTT 主题命名空间，订阅前先查 `services/screens/design/epaper/e1101-mcv.src.yaml` 里的字段清单
