// pages/mine/feedback.js
const request = require('../../../utils/request.js')

Page({
  data: {
    feedbackTypes: ['功能建议', '程序错误', '体验问题', '其他'],
    feedbackType: '',
    content: '',
    images: [],
    contact: ''
  },

  // 选择反馈类型
  onTypeChange(e) {
    this.setData({
      feedbackType: this.data.feedbackTypes[e.detail.value]
    })
  },

  // 内容输入
  onContentInput(e) {
    this.setData({ content: e.detail.value })
  },

  // 联系方式输入
  onContactInput(e) {
    this.setData({ contact: e.detail.value })
  },

  // 选择图片
  chooseImage() {
    wx.chooseImage({
      count: 3 - this.data.images.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          images: this.data.images.concat(res.tempFilePaths)
        })
      }
    })
  },

  // 删除图片
  deleteImage(e) {
    const index = e.currentTarget.dataset.index
    const images = this.data.images
    images.splice(index, 1)
    this.setData({ images })
  },

  // 预览图片
  previewImage(e) {
    const index = e.currentTarget.dataset.index
    wx.previewImage({
      urls: this.data.images,
      current: index
    })
  },

  // 提交反馈
  submitFeedback() {
    if (!this.data.feedbackType) {
      wx.showToast({
        title: '请选择反馈类型',
        icon: 'none'
      })
      return
    }

    if (!this.data.content) {
      wx.showToast({
        title: '请填写问题描述',
        icon: 'none'
      })
      return
    }

    wx.showLoading({ title: '提交中...' })

    // TODO: 调用实际API提交反馈
    setTimeout(() => {
      wx.hideLoading()
      wx.showToast({
        title: '提交成功',
        icon: 'success'
      })

      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }, 1000)
  }
})
