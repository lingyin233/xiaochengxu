// pages/mine/mine.js
const Storage = require('../../utils/storage.js')
const { UserApi } = require('../../utils/api.js')  // [改动] 统一用 api.js

Page({
  data: {
    userInfo: {},
    isLoggedIn: false,
    nickname: '',
    avatarLetter: '1',
    headerPaddingTop: 0
  },

  onLoad() {
    const { statusBarHeight } = wx.getSystemInfoSync()
    this.setData({ headerPaddingTop: statusBarHeight })
    this.loadUserInfo()
  },

  onShow() {
    this.loadUserInfo()
  },

  loadUserInfo() {
    const userInfo = Storage.get('userInfo', {})
    const token = Storage.get('token', '')
    const isLoggedIn = !!token
    const phone = userInfo.phone || ''
    const avatarLetter = phone ? phone.charAt(0) : '?'

    this.setData({ userInfo, isLoggedIn, avatarLetter, nickname: isLoggedIn ? (userInfo.nickname || '') : '' })

    if (isLoggedIn) this.fetchUserInfo()
  },

  // [改动] 改用 UserApi.getUserInfo()，header 格式与后端一致（token 字段）
  fetchUserInfo() {
    UserApi.getUserInfo().then(data => {
      const nickname = data.nickname || data.username || data.name || ''
      const phone = data.phone || this.data.userInfo.phone || ''
      const avatarLetter = phone ? phone.charAt(0) : '?'
      const updatedUserInfo = Object.assign({}, this.data.userInfo, data)
      Storage.set('userInfo', updatedUserInfo)
      this.setData({ userInfo: updatedUserInfo, nickname, avatarLetter })
    }).catch(() => {
      const cached = this.data.userInfo
      this.setData({ nickname: cached.nickname || cached.username || '' })
    })
  },

  clearLoginState() {
    Storage.remove('token')
    Storage.remove('userInfo')
    Storage.remove('currentCharacter')
    this.setData({ userInfo: {}, isLoggedIn: false, nickname: '', avatarLetter: '?' })
  },

  handleNicknameArea() {
    if (this.data.isLoggedIn) {
      this.editUserInfo()
    } else {
      this.goLogin()
    }
  },

  goLogin() {
    wx.navigateTo({ url: '/pages/login/login' })
  },

  editUserInfo() {
    wx.navigateTo({ url: '/pages/mine/user-info' })
  },

  navigateTo(e) {
    const url = e.currentTarget.dataset.url
    wx.navigateTo({ url })
  },

  handleLogout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          this.clearLoginState()
          wx.reLaunch({ url: '/pages/login/login' })
        }
      }
    })
  }
})