// utils/api.js
// 统一接口管理，所有接口调用都在此文件中定义

// ─────────────────────────────────────────
// 基础配置
// ─────────────────────────────────────────
const BASE_URL = 'https://a.test.obexx.com:20001/obexxapp'

/**
 * 底层请求封装
 * @param {string}  url     接口路径（不含 BASE_URL）
 * @param {string}  method  请求方法，默认 GET
 * @param {object}  data    请求体 / query 参数
 * @param {boolean} noAuth  true = 不携带 token（登录/注册等公开接口）
 */
function request(url, method = 'GET', data = {}, noAuth = false) {
  return new Promise((resolve, reject) => {
    const token = noAuth ? '' : wx.getStorageSync('token')

    const header = {
      'content-type': 'application/json',
      'appid': 'p72f892q1lv',
      'os': 'weixin',
      'vc': '1'
    }
    if (token) header['token'] = token

    console.log('API请求:', { url: `${BASE_URL}${url}`, method, data, header })

    wx.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      header,
      success: (res) => {
        console.log('API响应:', res)

        if (res.statusCode === 200) {
          const result = res.data

          // { code: 200/0, data: {} }
          if (result.code === 200 || result.code === 0) {
            resolve(result.data || result)
            return
          }

          // 直接返回数据（无 code 字段）
          if (!result.code && !result.message) {
            resolve(result)
            return
          }

          // 业务错误
          const errorMsg = result.message || result.msg || result.error || '服务器内部错误'
          // [新增] 以下错误码由各页面自行处理，不在此统一弹 Toast
          const silentCodes = [5033]
          if (!silentCodes.includes(result.code)) {
            wx.showToast({ title: errorMsg, icon: 'none', duration: 2000 })
          }
          reject(new Error(errorMsg))

        } else if (res.statusCode === 401) {
          wx.showToast({ title: '登录已过期，请重新登录', icon: 'none' })
          setTimeout(() => { wx.reLaunch({ url: '/pages/login/login' }) }, 1500)
          reject(new Error('登录过期'))

        } else {
          const errorMsg = '服务器错误: ' + res.statusCode
          wx.showToast({ title: errorMsg, icon: 'none' })
          reject(new Error(errorMsg))
        }
      },
      fail: (err) => {
        console.error('API请求失败:', err)
        wx.showToast({ title: '网络请求失败，请检查网络', icon: 'none' })
        reject(err)
      }
    })
  })
}

// ─────────────────────────────────────────
// 登录 / 注册
// ─────────────────────────────────────────
const LoginApi = {
  // 发送短信验证码（无需登录）
  sendSmsCode(mobile, imgCode = '1234', codeType = 'LOGIN') {
    return request('/sms/code', 'POST', { mobile, imgCode, codeType }, true)
  },

  // 手机号 + 验证码登录（无需登录）
  smsLogin(mobile, code) {
    return request('/login/sms', 'POST', { mobile, code }, true)
  },

  // 手机号 + 密码登录（无需登录）
  passwordLogin(mobile, password) {
    return request('/login/mobile/passwd', 'POST', { mobile, password }, true)
  },

  // 绑定手机号（无需登录）
  bindPhone(mobile, code, openid) {
    return request('/login/bindphone', 'POST', { mobile, code, openid }, true)
  }
}

// ─────────────────────────────────────────
// 用户
// ─────────────────────────────────────────
const UserApi = {
  // 获取用户信息
  getUserInfo() {
    return request('/user/info', 'GET')
  },

  // 重置密码（需要登录）
  resetPassword(username, code, password) {
    return request('/user/resetpwd', 'POST', { username, code, password })
  },

  // 切换 AI 角色（需要登录）
  switchCharacter(characterId) {
    return request('/user/character', 'POST', { characterId })
  }
}

// ─────────────────────────────────────────
// 设备
// ─────────────────────────────────────────
const DeviceApi = {
  // 获取设备分类列表（需要登录）
  getDeviceCategoryList() {
    return request('/device/category/list', 'GET')
  },

  // 获取已绑定设备列表（需要登录）
  getDeviceList() {
    return request('/user/device/list', 'GET')
  },

  // 解绑设备（需要登录）
  unbindDevice(deviceId) {
    return request('/device/unbind', 'POST', { deviceId })
  }
}

// ─────────────────────────────────────────
// 导出
// ─────────────────────────────────────────
module.exports = {
  request,
  LoginApi,
  UserApi,
  DeviceApi
}