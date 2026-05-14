// pages/login/login.js
const app = getApp()
const Storage = require('../../utils/storage.js')
const { LoginApi } = require('../../utils/api.js')

Page({
  data: {
    phone: '',
    code: '',
    countdown: 0,
    timer: null
  },

  onLoad() {
    // 登录页不需要检查登录状态，直接显示
  },

  onUnload() {
    if (this.data.timer) {
      clearInterval(this.data.timer)
    }
  },

  // 手机号输入
  onPhoneInput(e) {
    this.setData({ phone: e.detail.value })
  },

  // 验证码输入
  onCodeInput(e) {
    this.setData({ code: e.detail.value })
  },

  // 发送验证码
  sendCode() {
    if (!this.data.phone || this.data.phone.length !== 11) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (this.data.countdown > 0) return

    wx.showLoading({ title: '发送中...' })

    LoginApi.sendSmsCode(this.data.phone)
      .then(() => {
        wx.hideLoading()
        wx.showToast({ title: '验证码已发送', icon: 'success' })
        this.setData({ countdown: 60 })
        const timer = setInterval(() => {
          const newCountdown = this.data.countdown - 1
          this.setData({ countdown: newCountdown })
          if (newCountdown <= 0) clearInterval(timer)
        }, 1000)
        this.setData({ timer })
      })
      .catch((err) => {
        wx.hideLoading()
        console.error('发送验证码失败:', err)
      })
  },

  // 手机号验证码登录
  phoneLogin() {
    if (!this.data.phone || this.data.phone.length !== 11) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (!this.data.code) {
      wx.showToast({ title: '请输入验证码', icon: 'none' })
      return
    }

    wx.showLoading({ title: '登录中...' })

    LoginApi.smsLogin(this.data.phone, this.data.code)
      .then((res) => {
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
      })
      .catch((err) => {
        wx.hideLoading()
        console.error('登录失败:', err)
      })
  },

  // [新增] 跳转到手机号密码登录页，携带已填写的手机号
  goPasswordLogin() {
    const phone = this.data.phone || ''
    wx.navigateTo({
      url: `/pages/login/login_password?phone=${phone}`
    })
  }
})