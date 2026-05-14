// app.js
App({
  globalData: {
    baseUrl: 'https://a.test.obexx.com:20001/obexxapp'
  },

  onLaunch() {
    console.log('App Launch')
    // 检查登录状态
    this.checkLoginStatus()
  },

  onShow() {
    console.log('App Show')
  },

  onHide() {
    console.log('App Hide')
  },

  // 设置token
  setToken(token) {
    wx.setStorageSync('token', token)
  },

  // 获取token
  getToken() {
    return wx.getStorageSync('token') || ''
  },

  // 检查登录状态
  checkLoginStatus() {
    const token = this.getToken()
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    const currentRoute = currentPage ? currentPage.route : ''

    // 小程序打开时直接跳转到设备页，不管是否登录
    if (!currentRoute) {
      wx.switchTab({
        url: '/pages/device/device'
      })
    }
    // 如果没有token且不在登录页，不做强制跳转，让用户在需要登录时再跳转
  },

  // 退出登录
  logout() {
    wx.removeStorageSync('token')
    wx.removeStorageSync('userInfo')
    wx.removeStorageSync('currentCharacter')
    wx.reLaunch({
      url: '/pages/login/login'
    })
  }
})
