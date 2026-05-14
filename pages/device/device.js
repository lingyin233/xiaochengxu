// pages/device/device.js
const Storage = require('../../utils/storage.js')
const { request, UserApi, DeviceApi } = require('../../utils/api.js')  // [改动] 引入 UserApi

Page({
  data: {
    userName: '',
    boundDevices: [],
    currentCharacter: null,
    characterList: [      
    ],
    showPopup: false,
    hasConnectedDevice: false
  },

  onLoad() {
    this.loadUserInfo()
    this.loadDevices()
    this.loadCurrentCharacter()
  },

  onShow() {
    this.loadUserInfo()
    this.loadDevices()
    this.loadCurrentCharacter()
  },

  // 检查是否登录
  checkLogin() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showModal({
        title: '提示',
        content: '需要登录才能进行此操作',
        showCancel: true,
        cancelText: '取消',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            wx.reLaunch({
              url: '/pages/login/login'
            })
          }
        }
      })
      return false
    }
    return true
  },

  // 加载用户信息 — [改动] 改用 UserApi.getUserInfo()，与后端 header 格式一致
  loadUserInfo() {
    const token = wx.getStorageSync('token')
    if (!token) {
      this.setData({ userName: '用户' })
      return
    }

    UserApi.getUserInfo().then(data => {
      const name = data.nickname || data.username || data.name || '用户'
      const cached = wx.getStorageSync('userInfo') || {}
      wx.setStorageSync('userInfo', Object.assign(cached, data))
      this.setData({ userName: name })
    }).catch(() => {
      const userInfo = wx.getStorageSync('userInfo') || {}
      this.setData({ userName: userInfo.nickname || '用户' })
    })
  },

  // 加载设备列表 — [改动] 调用 /user/device/list 接口获取已绑定设备，本地缓存作降级
  loadDevices() {
    const token = wx.getStorageSync('token')

    // 先用本地缓存快速渲染，避免白屏
    const storedDevices = Storage.get('boundDevices', [])
    this.setData({
      boundDevices: storedDevices,
      hasConnectedDevice: storedDevices.some(d => d.online)
    })

    // 未登录不请求接口
    if (!token) return

    // 请求接口刷新最新设备列表
    request('/user/device/list', 'GET').then(data => {
      const devices = Array.isArray(data) ? data : (data.list || data.records || [])
      const hasConnected = devices.some(d => d.online)
      Storage.set('boundDevices', devices)
      this.setData({
        boundDevices: devices,
        hasConnectedDevice: hasConnected
      })
    }).catch((err) => {
      // [改动] 5033 = 无绑定设备，静默处理不弹提示，清空列表即可
      if (err.message === 'unbind device') {
        Storage.set('boundDevices', [])
        this.setData({ boundDevices: [], hasConnectedDevice: false })
      }
    })
  },

  // 加载当前角色
  loadCurrentCharacter() {
    const storedCharacter = Storage.get('currentCharacter')
    if (storedCharacter) {
      this.setData({ currentCharacter: storedCharacter })
    } else {
      this.setData({ currentCharacter: this.data.characterList[0] })
    }
  },

  // 选择设备
  selectDevice(e) {
    if (!this.checkLogin()) return
    const device = e.currentTarget.dataset.device
    wx.showActionSheet({
      itemList: ['查看详情', '解绑设备'],
      success: (res) => {
        if (res.tapIndex === 0) {
          wx.showToast({
            title: `设备: ${device.name}`,
            icon: 'none'
          })
        } else if (res.tapIndex === 1) {
          this.unbindDevice(device.id)
        }
      }
    })
  },

  // 解绑设备 — [改动] 改用 request 调用解绑接口，成功后再更新本地状态
  unbindDevice(deviceId) {
    wx.showModal({
      title: '确认解绑',
      content: '确定要解绑此设备吗？',
      success: (res) => {
        if (res.confirm) {
          request(`/device/unbind`, 'POST', { deviceId }).then(() => {
            const boundDevices = this.data.boundDevices.filter(d => d.id !== deviceId)
            const hasConnected = boundDevices.some(d => d.online)
            this.setData({ boundDevices, hasConnectedDevice: hasConnected })
            Storage.set('boundDevices', boundDevices)
            wx.showToast({ title: '解绑成功', icon: 'success' })
          }).catch(() => {
            // request 内部已有 showToast 提示，此处无需重复
          })
        }
      }
    })
  },

  // 显示角色选择器
  showCharacterSelector() {
    if (!this.checkLogin()) return
    this.setData({ showPopup: true })
  },

  // 关闭角色选择器
  closeCharacterSelector() {
    this.setData({ showPopup: false })
  },

  // 阻止事件冒泡
  stopPropagation() {
    return false
  },

  // 选择角色 — [改动] 改用 request 调用角色切换接口，成功后再更新本地状态
  selectCharacter(e) {
    if (!this.checkLogin()) return
    const character = e.currentTarget.dataset.character

    request('/user/character', 'POST', { characterId: character.id }).then(() => {
      this.setData({ currentCharacter: character })
      Storage.set('currentCharacter', character)
      wx.showToast({ title: `已切换到${character.name}`, icon: 'success' })
      setTimeout(() => { this.closeCharacterSelector() }, 500)
      wx.$emit('characterChanged', character)
    }).catch(() => {
      // request 内部已有错误提示
    })
  },

  // 显示添加设备区域
  showAddDevice() {
    if (!this.checkLogin()) return
    wx.navigateTo({  // [改动] 原为 reLaunch（会销毁所有页面），改为 navigateTo 保留返回栈
      url: '/pages/connect/connect?deviceType=obexx',
      fail: (err) => {
        console.error('跳转失败:', err)
        wx.showToast({ title: '页面跳转失败', icon: 'none' })
      }
    })
  },

  // 扫码添加
  scanQRCode() {
    if (!this.checkLogin()) return
    wx.scanCode({
      success: (res) => {
        console.log('扫码结果:', res.result)
        wx.showToast({ title: '扫描成功', icon: 'success' })
      },
      fail: () => {
        wx.showToast({ title: '扫码失败', icon: 'none' })
      }
    })
  },

  // 蓝牙搜索
  bluetoothSearch() {
    if (!this.checkLogin()) return
    wx.showLoading({ title: '搜索中...' })
    // TODO: 实现蓝牙搜索逻辑
    setTimeout(() => {
      wx.hideLoading()
      wx.showToast({ title: '发现设备', icon: 'success' })
    }, 2000)
  },

  // WiFi连接
  wifiConnect() {
    if (!this.checkLogin()) return
    wx.showToast({ title: '功能开发中', icon: 'none' })
  },

  // 手动添加
  manualAdd() {
    if (!this.checkLogin()) return
    wx.showModal({
      title: '手动添加设备',
      editable: true,
      placeholderText: '请输入设备编号',
      success: (res) => {
        if (res.confirm && res.content) {
          wx.showToast({ title: '添加成功', icon: 'success' })
        }
      }
    })
  },

  // 测试绑定设备
  bindTestDevice() {
    const testDevice = {
      id: 'test001',
      name: 'AIBOX智能音箱',
      type: '音箱',
      icon: '/images/device-speaker.png',
      online: true
    }
    const newBoundDevices = [testDevice]
    this.setData({ boundDevices: newBoundDevices, hasConnectedDevice: true })
    Storage.set('boundDevices', newBoundDevices)
    wx.showToast({ title: '测试设备绑定成功', icon: 'success' })
  },

  // 清除登录状态（测试用）
  clearToken() {
    wx.showModal({
      title: '确认清除',
      content: '确定要清除登录状态吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('token')
          wx.removeStorageSync('userInfo')
          wx.showToast({ title: '已清除登录状态', icon: 'success' })
        }
      }
    })
  }
})