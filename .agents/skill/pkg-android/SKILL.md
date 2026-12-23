---
name: pkg-android
description: 将 cogym 的 Vite + React Web 应用同步到 Capacitor 并构建可安装的 Android APK。
---

# cogym 安卓 APK 打包

## 适用场景

- Web 代码改动后，需要重新生成 `cogym.apk` 安装到安卓设备
- 新增 Capacitor 插件或修改应用名、包名、图标、启动图后，需要重新同步并构建

## 工程配置

- Web 构建输出：`dist/`
- Capacitor 配置：[capacitor.config.ts](../../../capacitor.config.ts)
  - `appId`: `com.cogym.app`
  - `appName`: `cogym`
  - `webDir`: `dist`
- Android 工程：`android/`
- 最终产物：仓库根目录 `cogym.apk`（安装包副本）

## 前置环境（当前机器已安装）

```bash
export JAVA_HOME=/opt/homebrew/opt/openjdk@21
export PATH="$JAVA_HOME/bin:$PATH"
export ANDROID_HOME=/opt/homebrew/share/android-commandlinetools
export ANDROID_SDK_ROOT="$ANDROID_HOME"
```

依赖版本：Capacitor 9（Android 工程 `compileSdk = 37`、`minSdk = 26`），需要 JDK 21。
SDK 需包含 `platform-tools`、`platforms/android-37.0`、`build-tools/37.0.0`。

检查环境：

```bash
java -version
ls "$ANDROID_HOME/platforms" "$ANDROID_HOME/build-tools"
```

## 打包步骤

### 1. 构建 Web 并同步 Capacitor

```bash
export JAVA_HOME=/opt/homebrew/opt/openjdk@21
export PATH="$JAVA_HOME/bin:$PATH"
export ANDROID_HOME=/opt/homebrew/share/android-commandlinetools
export ANDROID_SDK_ROOT="$ANDROID_HOME"

npm install
npm run build
npx cap sync android
```

说明：

- `npm run build` 会执行 `tsc -b && vite build`，类型错误或构建错误会直接中断，需先修复。
- `npx cap sync android` 会把 `dist/` 复制到 `android/app/src/main/assets/public/` 并更新插件。
- `cap sync` 末尾可能打印 `EACCES: mkdir ~/Library/Preferences/capacitor`，不影响同步结果，可忽略。

### 2. 构建 Debug APK

```bash
cd android
./gradlew assembleDebug --no-daemon
cd ..
```

首次构建会下载 Gradle 依赖，耗时较长；后续增量构建通常几秒到几十秒。

### 3. 复制最终安装包

```bash
cp android/app/build/outputs/apk/debug/app-debug.apk ./cogym.apk
ls -lh cogym.apk
```

### 4. 验证（可选）

```bash
export ANDROID_HOME=/opt/homebrew/share/android-commandlinetools
"$ANDROID_HOME/build-tools/37.0.0/aapt2" dump badging cogym.apk | head -12
"$ANDROID_HOME/build-tools/37.0.0/apksigner" verify --verbose cogym.apk
```

预期看到：

- `package: name='com.cogym.app'`
- `application-label:'cogym'`
- `minSdkVersion:'26'`
- `targetSdkVersion:'37'`
- 签名校验通过

## 应用图标与启动图

- Web 图标源文件：`public/icon.svg`（主题色 `#b8e986`）
- Android 图标位置：`android/app/src/main/res/mipmap-*/ic_launcher*.png`
- Android 自适应图标背景：`android/app/src/main/res/values/ic_launcher_background.xml`（`#0c0f11`）
- 启动图位置：`android/app/src/main/res/drawable*/splash.png`
- 主题色定义：`android/app/src/main/res/values/colors.xml`

若修改了图标，需要同时更新各密度 `mipmap-*` 下的：

- `ic_launcher.png`（48 / 72 / 96 / 144 / 192）
- `ic_launcher_round.png`（同上）
- `ic_launcher_foreground.png`（108 / 162 / 216 / 324 / 432，透明背景，图标位于安全区内）

## 常见问题

### 构建报找不到 Java 或版本错误

确认已导出 `JAVA_HOME=/opt/homebrew/opt/openjdk@21`，不要使用系统默认 JDK。

### 构建报 Android SDK 找不到

确认已导出 `ANDROID_HOME` 和 `ANDROID_SDK_ROOT`，且 `platforms/android-37.0` 存在。缺少 SDK 包时可安装：

```bash
export ANDROID_HOME=/opt/homebrew/share/android-commandlinetools
yes | "$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" \
  "platform-tools" "platforms/android-37.0" "build-tools/37.0.0"
```

### APK 在设备上未更新

- 确认已执行 `npx cap sync android` 后再重新运行 `./gradlew assembleDebug`。
- 确认复制的是最新生成的 `android/app/build/outputs/apk/debug/app-debug.apk`。

### 需要正式发布包

当前 `cogym.apk` 为 debug 签名包，可直接安装测试。正式发布需在 `android/app/build.gradle` 配置 release 签名（keystore）后执行：

```bash
cd android
./gradlew assembleRelease
```
