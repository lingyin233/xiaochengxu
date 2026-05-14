// pages/mine/account-security.js
const Storage = require('../../utils/storage.js')
const { request, LoginApi } = require('../../utils/api.js')

Page({
  data: {
    phone: '',          // 当前账号手机号
    countdown: 0,       // 重置密码验证码倒计时
    timer: null,
    // 重置密码弹窗
    showResetPopup: false,
    smsCode: '',
    newPassword: '',
    confirmPassword: ''
  },

  onLoad() {
    this.loadPhone()
  },

  onUnload() {
    if (this.data.timer) clearInterval(this.data.timer)
  },

  // 加载手机号
  loadPhone() {
    const userInfo = Storage.get('userInfo', {})
    this.setData({ phone: userInfo.phone || '' })
  },

  // 跳转重置密码页
  goResetPassword() {
    this.setData({ showResetPopup: true, smsCode: '', newPassword: '', confirmPassword: '' })
  },

  // 关闭重置密码弹窗
  closeResetPopup() {
    if (this.data.timer) clearInterval(this.data.timer)
    this.setData({ showResetPopup: false, countdown: 0, smsCode: '', newPassword: '', confirmPassword: '' })
  },

  // 阻止事件冒泡
  stopPropagation() {},

  // 验证码输入
  onSmsCodeInput(e) {
    this.setData({ smsCode: e.detail.value })
  },

  // 新密码输入
  onNewPasswordInput(e) {
    this.setData({ newPassword: e.detail.value })
  },

  // 确认密码输入
  onConfirmPasswordInput(e) {
    this.setData({ confirmPassword: e.detail.value })
  },

  // 发送重置密码验证码
  sendResetCode() {
    if (!this.data.phone) {
      wx.showToast({ title: '账号信息异常', icon: 'none' })
      return
    }
    if (this.data.countdown > 0) return

    wx.showLoading({ title: '发送中...' })

    LoginApi.sendSmsCode(this.data.phone, '1234', 'RESET_PWD')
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
      .catch(() => {
        wx.hideLoading()
      })
  },

  // 提交重置密码
  submitResetPassword() {
    const { smsCode, newPassword, confirmPassword } = this.data

    if (!smsCode) {
      wx.showToast({ title: '请输入验证码', icon: 'none' })
      return
    }
    if (!newPassword) {
      wx.showToast({ title: '请输入新密码', icon: 'none' })
      return
    }
    if (newPassword !== confirmPassword) {
      wx.showToast({ title: '两次密码输入不一致', icon: 'none' })
      return
    }

    wx.showLoading({ title: '提交中...' })

    request('/user/resetpwd', 'POST', {  // [改动] 接口路径修正为 /user/resetpwd，需携带 token
      username: this.data.phone,  // [改动] mobile → username
      code: smsCode,
      password: newPassword       // [改动] newPasswd → password
    }).then(() => {
      wx.hideLoading()
      wx.showToast({ title: '密码重置成功', icon: 'success' })
      this.closeResetPopup()
    }).catch(() => {
      wx.hideLoading()
    })
  }
})