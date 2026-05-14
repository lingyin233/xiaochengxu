// pages/mine/user-info.js
const Storage = require('../../../utils/storage.js')

Page({
  data: {
    userInfo: {},
    genderOptions: ['男', '女']
  },

  onLoad() {
    this.loadUserInfo()
  },

  // 加载用户信息
  loadUserInfo() {
    this.setData({ userInfo: Storage.get('userInfo', {}) })
  },

  // 昵称输入
  onNicknameInput(e) {
    this.setData({
      'userInfo.nickname': e.detail.value
    })
  },

  // 选择头像
  chooseAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          'userInfo.avatar': res.tempFilePaths[0]
        })
      }
    })
  },

  // 性别选择
  onGenderChange(e) {
    this.setData({
      'userInfo.gender': this.data.genderOptions[e.detail.value]
    })
  },

  // 生日选择
  onBirthdayChange(e) {
    this.setData({
      'userInfo.birthday': e.detail.value
    })
  },

  // 保存用户信息
  saveUserInfo() {
    if (!this.data.userInfo.nickname) {
      wx.showToast({
        title: '请输入昵称',
        icon: 'none'
      })
      return
    }

    // 保存到存储
    Storage.set('userInfo', this.data.userInfo)

    wx.showToast({
      title: '保存成功',
      icon: 'success'
    })

    setTimeout(() => {
      wx.navigateBack()
    }, 1000)
  }
})
