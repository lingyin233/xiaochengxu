// pages/mine/settings.js
const Storage = require('../../utils/storage.js')

Page({
  data: {
    settings: {
      notification: true
    },
    currentLanguage: '简体中文',
    cacheSize: '0MB'
  },

  onLoad() {
    this.loadSettings()
    this.calculateCacheSize()
  },

  // 加载设置
  loadSettings() {
    const savedSettings = Storage.get('settings', {})
    this.setData({
      settings: {
        notification: true,
        ...savedSettings
      }
    })
  },

  // 通知开关
  onNotificationChange(e) {
    this.setData({
      'settings.notification': e.detail.value
    })
    this.saveSettings()
  },

  // 保存设置
  saveSettings() {
    Storage.set('settings', this.data.settings)
  },

  // 计算缓存大小
  calculateCacheSize() {
    try {
      const storageInfo = wx.getStorageInfoSync()
      const sizeMB = (storageInfo.currentSize / 1024).toFixed(2)
      this.setData({ cacheSize: `${sizeMB}MB` })
    } catch (e) {
      this.setData({ cacheSize: '0MB' })
    }
  },

  // 清除缓存
  clearCache() {
    wx.showModal({
      title: '清除缓存',
      content: `确定要清除${this.data.cacheSize}缓存吗？`,
      success: (res) => {
        if (res.confirm) {
          try {
            wx.clearStorageSync()
            wx.showToast({
              title: '清除成功',
              icon: 'success'
            })
            this.calculateCacheSize()
          } catch (e) {
            wx.showToast({
              title: '清除失败',
              icon: 'none'
            })
          }
        }
      }
    })
  },

  // 跳转页面
  navigateTo(e) {
    const url = e.currentTarget.dataset.url
    // [新增] 跳转账号与安全前检查登录状态
    if (url === '/pages/mine/account-security') {
      const token = Storage.get('token', '')
      if (!token) {
        wx.showModal({
          title: '提示',
          content: '请先登录',
          showCancel: false,
          confirmText: '去登录',
          success: () => {
            wx.reLaunch({ url: '/pages/login/login' })
          }
        })
        return
      }
    }
    wx.navigateTo({ url })
  }
})