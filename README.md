# cogym

<p align="center">
  <img src="./public/icon.svg" width="200" height="200" alt="cogym logo" />
</p>

本地优先的健身训练记录 App，基于 React + Vite + TypeScript，并通过 Capacitor 打包为 Android 应用。数据全部保存在本机 `localStorage`，无需登录、无服务器、无埋点。

## 功能

- **今日训练**：根据睡眠、HRV、静息心率生成状态分与恢复建议；支持降级 / 普通 / 升级三档调整，主观感受评分 1–5 分可自动联动档位；支持快速选择推 / 拉 / 腿计划模板。
- **训练计划**：增删改计划、按肌群生成动作、调整每个动作的组数 / 次数 / 重量 / RIR / 休息时间，支持临时计划（最多 4 个）与 AI 辅助生成计划（BYOK）。
- **动作库**：内置 120 个常用动作（12 个肌群 × 10 个），每个动作包含两帧示意图、中文动作步骤与提示；支持搜索、肌群筛选、动作详情、加入计划，以及自定义动作组（默认按肌群归类，最多再创建 4 个自定义组）。
- **训练执行**：逐组记录重量与次数、组间休息倒计时、单组参数调节、删除组、动作详情查看；完成后可查看训练容量总结。
- **健身房**：器材登记、使用状态与等待队列、拍照或从相册选择图片调用 AI 视觉模型识别器材（未配置 AI 时可手动选择）、消息提醒演示。
- **数据统计**：近 7 天训练容量、肌群训练分布、体重 / 体脂 / 腰围等身体指标记录。
- **设置**：个人档案、AI 配置（baseUrl / model / API Key 仅存本地）、数据导出导入、重置本地数据。

## 技术栈

- React 18 + TypeScript 5 + Vite 5
- React Router 6（移动端页面路由）
- Capacitor 9（Android 打包）
- 纯 CSS 变量与自定义组件，无 UI 框架依赖

## 本地开发

```bash
npm install
npm run dev
```

构建与预览：

```bash
npm run build
npm run preview
```

## 目录结构

```
src/
├── App.tsx                 # 路由与页面布局
├── main.tsx                # 入口
├── components/             # 通用组件（动作图、详情弹层、计划列表、组调节器等）
├── lib/
│   ├── types.ts            # 数据类型
│   ├── domain.ts           # 肌群、状态分、三档规则、容量计算等领域逻辑
│   ├── exerciseData.ts     # 内置 120 个动作数据（硬编码）
│   ├── seed.ts             # 初始计划、器材、默认动作组
│   ├── store.ts            # 本地状态管理、localStorage 持久化与旧数据迁移
│   └── planner.ts          # 计划生成与 AI 请求
├── pages/                  # 今日、训练执行、动作库、健身房、数据、设置等页面
└── styles/                 # 全局样式与主题变量
public/
├── icon.svg                # 应用图标
└── media/exercises/        # 动作示意图（每个动作目录下 0.jpg / 1.jpg）
android/                    # Capacitor 生成的 Android 工程
scripts/fetch-media.mjs     # 按动作库 id 同步动作示意图
```

## 动作库扩展

动作数据位于 `src/lib/exerciseData.ts`，`id` 直接使用 [free-exercise-db](https://github.com/yuhonas/free-exercise-db) 的目录名。

新增动作时：

1. 在 `src/lib/exerciseData.ts` 增加一条动作定义，`id` 使用英文目录名（如 `Barbell_Squat`）。
2. 将两帧示意图放到 `public/media/exercises/<id>/0.jpg` 与 `1.jpg`。
3. 运行 `node scripts/fetch-media.mjs` 可按 `exerciseData.ts` 中的 id 从 free-exercise-db 自动补齐缺失图片。

动作示意图来自 free-exercise-db（Unlicense / 公有领域）。

## Android 打包

完整步骤见 [.agents/skill/pkg-android/SKILL.md](.agents/skill/pkg-android/SKILL.md)。简短流程：

```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
```

安装包输出在 `android/app/build/outputs/apk/debug/app-debug.apk`。

Android 环境需要 JDK 21 与 Android SDK（`platforms/android-37.0`、`build-tools/37.0.0`）。当前仓库根目录的 `cogym.apk` 为 debug 签名安装包，可直接安装测试；正式发布需配置 release keystore 后执行 `./gradlew assembleRelease`。

## 本地数据与隐私

- 全部业务数据保存在浏览器 / WebView 的 `localStorage`，主键为 `cogym:v1`（兼容读取旧键 `liftlink:v1`）。
- AI API Key 仅保存在本机独立键中，不随数据导出，也不会发送到除 AI 服务商以外的任何服务器。
- 应用不包含用户账号、云端同步、统计或行为埋点。

## 说明

- 健身房器材状态、等待队列、BLE 心率等为本地演示实现，不连接真实硬件或云端。
- 器材拍照识别需要用户在设置中自行配置兼容 OpenAI 接口的服务地址、API Key 与支持图片输入的视觉模型；未配置或识别失败时可手动选择器材。
- AI 计划生成与识图均直连用户配置的服务地址，应用自身不中转、不收集数据。
