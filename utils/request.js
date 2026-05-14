// 请求封装
const BASE_URL = 'https://api.example.com' // 替换为实际API地址

class Request {
  constructor() {
    this.baseURL = BASE_URL
    this.timeout = 10000
  }

  // 获取token
  getToken() {
    return wx.getStorageSync('token') || ''
  }

  // 请求拦截器
  request(options) {
    // 合并配置
    options = {
      url: this.baseURL + options.url,
      timeout: this.timeout,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        'Authorization': this.getToken(),
        ...options.header
      },
      ...options
    }

    return new Promise((resolve, reject) => {
      wx.request({
        ...options,
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data)
          } else if (res.statusCode === 401) {
            // 未授权，跳转登录
            wx.removeStorageSync('token')
            wx.reLaunch({
              url: '/pages/login/login'
            })
            reject(new Error('未授权，请重新登录'))
          } else {
            reject(new Error(res.data.message || '请求失败'))
          }
        },
        fail: (err) => {
          wx.showToast({
            title: '网络错误',
            icon: 'none'
          })
          reject(err)
        }
      })
    })
  }

  get(url, data = {}) {
    return this.request({
      url,
      method: 'GET',
      data
    })
  }

  post(url, data = {}) {
    return this.request({
      url,
      method: 'POST',
      data
    })
  }
}

const request = new Request()
module.exports = request
