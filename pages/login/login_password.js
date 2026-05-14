// pages/login/login-password.js
const Storage = require('../../utils/storage.js')
const { request } = require('../../utils/api.js')

Page({
  data: {
    phone: '',
    password: ''
  },

  onLoad(options) {
    // 从验证码登录页跳转时携带已填写的手机号
    if (options.phone) {
      this.setData({ phone: options.phone })
    }
  },

  // 手机号输入
  onPhoneInput(e) {
    this.setData({ phone: e.detail.value })
  },

  // 密码输入
  onPasswordInput(e) {
    this.setData({ password: e.detail.value })
  },

  // 手机号密码登录
  passwordLogin() {
    if (!this.data.phone || this.data.phone.length !== 11) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (!this.data.password) {
      wx.showToast({ title: '请输入密码', icon: 'none' })
      return
    }

    wx.showLoading({ title: '登录中...' })

    request('/login/mobile/passwd', 'POST', {
      mobile: this.data.phone,
      password: this.data.password  // [改动] passwd → password，与后端字段名一致
    }, true).then((res) => {  // [改动] noAuth=true，登录接口不需要携带 token
      wx.hideLoading()
      const responseData = res.data || res
      const access_token = responseData.access_token
      const userId = responseData.userId

      if (access_token) Storage.set('token', access_token)
      Storage.set('userInfo', {
        phone: this.data.phone,
        userId,
        hasPassword: responseData.hasPassword,
        timestamp: responseData.timestamp,
        token: access_token
      })

      wx.showToast({ title: '登录成功', icon: 'success' })
      setTimeout(() => { wx.switchTab({ url: '/pages/device/device' }) }, 500)
    }).catch((err) => {
      wx.hideLoading()
      console.error('密码登录失败:', err)
    })
  },

  // 切换回验证码登录
  goSmsLogin() {
    wx.navigateBack()
  }
})