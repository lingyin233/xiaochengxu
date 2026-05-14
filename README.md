# AIBOX 微信小程序

AIBOX 智能设备控制应用 - 微信小程序版本

## 项目结构

```
miniprogram/
├── pages/              # 页面目录
│   ├── login/         # 登录页
│   ├── device/        # 设备管理页（包含角色设置）
│   ├── discover/      # 发现页
│   └── mine/          # 我的页面
│       ├── user-info  # 个人信息
│       ├── settings    # 设置
│       └── feedback   # 反馈
├── utils/             # 工具类
│   ├── request.js    # 请求封装
│   └── storage.js    # 存储封装
├── images/            # 图片资源
├── app.js            # 应用入口
├── app.json          # 应用配置
├── app.wxss          # 全局样式
├── project.config.json # 项目配置
└── sitemap.json       # 站点地图
```

## 功能特性

### 已实现功能

- ✅ 用户登录（手机号+验证码，测试码：123456）
- ✅ 设备管理（设备列表、添加设备、设备解绑）
- ✅ 角色设定（仅在设备在线时可用）
- ✅ 个人中心（个人信息、设置、反馈）
- ✅ 底部导航栏（3个标签：设备、发现、我的）

### 核心功能

#### 设备管理
- 已绑定设备列表展示
- 设备在线状态显示
- 设备添加方式：扫码、蓝牙、WiFi、手动输入
- 设备解绑功能

#### 角色设置
- 仅在有在线设备时显示角色设置
- 4个AI角色可选：小助手、学习伴侣、商务助理、翻译官
- 角色切换即时生效
- 角色信息本地存储

## 快速开始

### 开发工具
- 微信开发者工具

### 安装依赖
本项目不依赖 npm 包，可直接在微信开发者工具中打开

### 配置

1. 修改 `app.json` 中的 `appid`
2. 修改 `utils/request.js` 中的 `BASE_URL` 为实际 API 地址

### 运行

1. 打开微信开发者工具
2. 导入项目，选择 `miniprogram` 目录
3. 配置 AppID
4. 点击"编译"即可预览

## 开发说明

### 页面开发
所有页面遵循微信小程序开发规范，使用 `.wxml`、`.wxss`、`.js`、`.json` 四个文件

### 工具类使用

#### Storage（存储）
```javascript
const Storage = require('../../utils/storage.js')

// 存储
Storage.set('key', value)

// 获取
const value = Storage.get('key')

// 删除
Storage.remove('key')
```

#### Request（请求）
```javascript
const request = require('../../utils/request.js')

// GET 请求
request.get('/api/endpoint')

// POST 请求
request.post('/api/endpoint', { data })
```

## 测试账号

- 手机号：任意11位手机号
- 验证码：123456

## 注意事项

1. **AppID配置**：记得在 `project.config.json` 中配置正确的 AppID
2. **API地址**：修改 `utils/request.js` 中的 API 地址
3. **图片资源**：需要准备相应的图片资源（tabBar图标、设备图标等）
4. **权限配置**：在 `project.config.json` 中配置必要的权限

## 页面说明

### 登录页（pages/login）
- 手机号输入
- 验证码输入（测试码123456）
- 倒计时功能

### 设备页（pages/device）
- 已绑定设备列表
- AI角色设置（仅在线时显示）
- 添加设备方式（扫码、蓝牙、WiFi、手动）
- 无设备时显示提示

### 发现页（pages/discover）
- 占位页面
- 可扩展功能

### 我的页（pages/mine）
- 用户信息展示
- 功能菜单（个人信息、设置、帮助与反馈）
- 退出登录

### 个人信息页（pages/mine/user-info）
- 头像上传
- 信息编辑
- 性别、生日选择

### 设置页（pages/mine/settings）
- 消息通知开关
- 语言设置
- 清除缓存

### 反馈页（pages/mine/feedback）
- 反馈类型选择
- 问题描述
- 图片上传（最多3张）
- 联系方式

## 后续开发

1. 集成实际 API
2. 完善蓝牙、WiFi 连接功能
3. 添加更多设备类型
4. 实现聊天功能
5. 添加技能模块

## 许可证

MIT License

## 联系方式

- Email: dev@aibox.com
