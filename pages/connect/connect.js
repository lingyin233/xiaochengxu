// pages/connect/connect.js
const Storage = require('../../utils/storage.js')
const { DeviceApi } = require('../../utils/api.js')

Page({
  data: {
    deviceTypeList: [],
    selectedDeviceType: null,
    currentStep: 0,
    qrCodeData: null,
    wifiConfig: { ssid: '', password: '' },
    isConnecting: false,
    bleDevices: [],
    bindResult: null,
    currentDevice: null,
    isLoading: false,
    statusBarHeight: 0,
    navTitles: ['添加设备', '扫码连接', '蓝牙搜索', 'WiFi 配置', '连接中', '连接结果']
  },

  onLoad(options) {
    const { statusBarHeight } = wx.getSystemInfoSync()
    this.setData({ statusBarHeight })
    if (!this.checkLogin()) return
    this.loadDeviceTypes()
  },

  // 加载设备类型列表
  loadDeviceTypes() {
    this.setData({ isLoading: true })

    DeviceApi.getDeviceCategoryList()
      .then(res => {
        console.log('设备分类数据:', res)
        this.setData({
          deviceTypeList: res.list || res || [],
          isLoading: false
        })
      })
      .catch(err => {
        console.error('获取设备分类失败:', err)
        this.setData({ isLoading: false })
        wx.showToast({
          title: '获取设备分类失败',
          icon: 'none'
        })
      })
  },

  // 选择设备类型
  selectDeviceType(e) {
    const deviceType = e.currentTarget.dataset.device
    if (!deviceType) return

    this.setData({
      selectedDeviceType: deviceType,
      currentDevice: deviceType
    })

    // 根据netType决定下一步
    const netType = deviceType.netType

    if (netType === '2') {
      // WiFi直连
      this.goToWifiConfig()
    } else if (netType === '4') {
      // bot_bionic类型，显示WiFi配置提示
      this.showWifiTip()
    } else {
      // 其他类型，显示选择方式
      this.setData({ currentStep: 0 })
    }
  },

  // 显示连接方式选择
  showConnectMethod() {
    this.setData({ currentStep: 0 })
  },

  // 扫码连接
  goToQrCode() {
    if (!this.checkLogin()) return

    this.setData({ currentStep: 1 })

    // 生成二维码数据
    const qrCodeData = {
      ssid: '',
      pwd: '',
      userId: wx.getStorageSync('userId') || '',
      type: 0, // 0=配网, 1=切网, 2=重新绑定
      appid: 'p72f892q1lv',
      envir: 1 // 1=测试环境, 0=正式环境
    }

    this.setData({ qrCodeData })
    this.startBindCheck()
  },

  // 蓝牙连接
  goToBluetooth() {
    if (!this.checkLogin()) return
    this.setData({ currentStep: 2 })
    this.startBluetoothSearch()
  },

  // WiFi配置
  goToWifiConfig() {
    if (!this.checkLogin()) return
    this.setData({ currentStep: 3 })
  },

  // [新增] 跳转系统 WLAN 设置
  goConnectWifi() {
    wx.openSystemBluetoothSetting({
      // 部分安卓支持直接跳 WiFi 设置，iOS/微信用 openSetting 降级
      fail: () => {
        wx.showModal({
          title: '提示',
          content: '请手动前往手机设置 → WLAN，连接"KDPet-xxxx"热点',
          showCancel: false,
          confirmText: '知道了'
        })
      }
    })
  },

  // [新增] 已绑定设备，跳过 WiFi 步骤直接进入连接中
  goBindDevice() {
    this.setData({ currentStep: 4, isConnecting: true })
    setTimeout(() => { this.showBindResult(true) }, 3000)
  },

  // WiFi配置提示
  showWifiTip() {
    wx.showModal({
      title: '配置提示',
      content: '请确保设备已开机并处于配网模式',
      showCancel: false,
      success: () => {
        this.goToWifiConfig()
      }
    })
  },

  // 扫描二维码
  scanQRCode() {
    wx.scanCode({
      success: (res) => {
        console.log('扫码结果:', res.result)
        try {
          const data = JSON.parse(res.result)
          this.setData({ qrCodeData: data })
          this.bindDevice(data)
        } catch (e) {
          wx.showToast({
            title: '二维码格式错误',
            icon: 'none'
          })
        }
      },
      fail: (err) => {
        wx.showToast({
          title: '扫码失败',
          icon: 'none'
        })
      }
    })
  },

  // 开始蓝牙搜索
  startBluetoothSearch() {
    this.setData({ isConnecting: true })

    // 检查蓝牙权限
    wx.getSetting({
      success: (res) => {
        if (!res.authSetting['scope.bluetooth']) {
          wx.authorize({
            scope: 'scope.bluetooth',
            success: () => {
              this.openBluetoothAdapter()
            },
            fail: () => {
              wx.showToast({
                title: '需要蓝牙权限',
                icon: 'none'
              })
              this.setData({ isConnecting: false })
            }
          })
        } else {
          this.openBluetoothAdapter()
        }
      }
    })
  },

  // 打开蓝牙适配器
  openBluetoothAdapter() {
    wx.openBluetoothAdapter({
      success: () => {
        this.startDiscovery()
      },
      fail: (err) => {
        wx.showToast({
          title: '蓝牙开启失败',
          icon: 'none'
        })
        this.setData({ isConnecting: false })
      }
    })
  },

  // 开始搜索设备
  startDiscovery() {
    wx.startBluetoothDevicesDiscovery({
      allowDuplicatesKey: true,
      success: () => {
        this.onDeviceFound()
        // 10秒后停止搜索
        setTimeout(() => {
          this.stopDiscovery()
        }, 10000)
      },
      fail: (err) => {
        wx.showToast({
          title: '搜索失败',
          icon: 'none'
        })
        this.setData({ isConnecting: false })
      }
    })
  },

  // 监听设备发现
  onDeviceFound() {
    wx.onBluetoothDeviceFound((res) => {
      const devices = res.devices
      if (devices.length > 0) {
        const filteredDevices = devices.filter(device => {
          return device.name && (device.name.includes('AIBOX') || device.name.includes('Kugou'))
        })

        if (filteredDevices.length > 0) {
          const currentDevices = this.data.bleDevices
          const newDevices = filteredDevices.filter(device => {
            return !currentDevices.some(d => d.deviceId === device.deviceId)
          })

          this.setData({
            bleDevices: [...currentDevices, ...newDevices]
          })
        }
      }
    })
  },

  // 停止搜索
  stopDiscovery() {
    wx.stopBluetoothDevicesDiscovery({
      success: () => {
        this.setData({ isConnecting: false })
        if (this.data.bleDevices.length === 0) {
          wx.showToast({
            title: '未发现设备',
            icon: 'none'
          })
        }
      }
    })
  },

  // 连接蓝牙设备
  connectBleDevice(e) {
    const device = e.currentTarget.dataset.device
    this.setData({ isConnecting: true })

    wx.createBLEConnection({
      deviceId: device.deviceId,
      success: () => {
        wx.showToast({
          title: '连接成功',
          icon: 'success'
        })
        this.stopDiscovery()
        this.goToWifiConfig()
      },
      fail: (err) => {
        wx.showToast({
          title: '连接失败',
          icon: 'none'
        })
        this.setData({ isConnecting: false })
      }
    })
  },

  // WiFi输入处理
  onSsidInput(e) {
    this.setData({
      'wifiConfig.ssid': e.detail.value
    })
  },

  onPasswordInput(e) {
    this.setData({
      'wifiConfig.password': e.detail.value
    })
  },

  // 发送WiFi配置
  sendWifiConfig() {
    if (!this.data.wifiConfig.ssid) {
      wx.showToast({
        title: '请输入WiFi名称',
        icon: 'none'
      })
      return
    }

    this.setData({ currentStep: 4, isConnecting: true })

    const config = {
      ssid: this.data.wifiConfig.ssid,
      pwd: this.data.wifiConfig.password,
      userId: wx.getStorageSync('userId'),
      appid: 'p72f892q1lv',
      type: 0
    }

    console.log('发送WiFi配置:', config)

    // 模拟配置过程
    setTimeout(() => {
      this.bindDevice(config)
    }, 2000)
  },

  // 绑定设备
  bindDevice(data) {
    this.setData({ currentStep: 4, isConnecting: true })

    // 模拟绑定成功
    setTimeout(() => {
      this.showBindResult(true)
    }, 3000)
  },

  // 开始检查绑定状态
  startBindCheck() {
    // 轮询检查设备绑定状态
    const checkInterval = setInterval(() => {
      this.checkDeviceStatus()
    }, 3000)

    // 30秒后停止检查
    setTimeout(() => {
      clearInterval(checkInterval)
      if (!this.data.bindResult) {
        this.showBindResult(false)
      }
    }, 30000)
  },

  // 检查设备状态
  checkDeviceStatus() {
    // 模拟检查成功
    this.showBindResult(true)
  },

  // 显示绑定结果
  showBindResult(success) {
    this.setData({
      bindResult: { success },
      currentStep: 5,
      isConnecting: false
    })

    if (success) {
      this.saveDeviceInfo()
    }
  },

  // 保存设备信息
  saveDeviceInfo() {
    const storedDevices = Storage.get('boundDevices', [])
    const device = {
      id: this.data.selectedDeviceType.id + '_' + Date.now(),
      name: this.data.selectedDeviceType.name,
      type: this.data.selectedDeviceType.category,
      online: true,
      sn: this.data.selectedDeviceType.id + '_' + Date.now(),
      deviceType: this.data.selectedDeviceType
    }

    const exists = storedDevices.some(d => d.id === device.id)
    if (!exists) {
      storedDevices.push(device)
      Storage.set('boundDevices', storedDevices)
    }
  },

  // 完成绑定
  finishBind() {
    if (this.data.bindResult && this.data.bindResult.success) {
      wx.navigateBack()
    } else {
      this.setData({ currentStep: 0 })
    }
  },

  // 重新开始
  restart() {
    this.setData({
      currentStep: 0,
      bindResult: null,
      bleDevices: []
    })
  },

  // 检查登录状态
  checkLogin() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showModal({
        title: '提示',
        content: '需要登录才能进行此操作',
        showCancel: true,
        cancelText: '取消',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            wx.reLaunch({
              url: '/pages/login/login'
            })
          }
        }
      })
      return false
    }
    return true
  },

  // 取消操作
  cancel() {
    if (this.data.isConnecting) {
      wx.showModal({
        title: '提示',
        content: '确定要取消当前操作吗？',
        success: (res) => {
          if (res.confirm) {
            this.cleanup()
            wx.navigateBack()
          }
        }
      })
    } else {
      wx.navigateBack()
    }
  },

  // 清理资源
  cleanup() {
    wx.stopBluetoothDevicesDiscovery()
    wx.closeBluetoothAdapter()
    this.setData({
      isConnecting: false,
      bleDevices: []
    })
  },

  onUnload() {
    this.cleanup()
  }
})