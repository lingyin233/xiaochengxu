// 设备类型数据配置
const deviceTypes = [
  {
    id: 'obexx',
    name: 'AIBOX智能设备',
    category: 'obexx',
    netType: '1', // 1=蓝牙连接, 2=WiFi直连, 3=蓝牙+扫码
    icon: '/images/device-speaker.png',
    optUrl: 'https://example.com/device-obexx.png',
    optGif: '',
    description: '支持蓝牙和扫码连接'
  },
  {
    id: 'light',
    name: '智能灯',
    category: 'light',
    netType: '2',
    icon: '/images/device-light.png',
    optUrl: 'https://example.com/device-light.png',
    optGif: '',
    description: '支持WiFi直连'
  },
  {
    id: 'doll',
    name: '智能娃娃',
    category: 'doll',
    netType: '3',
    icon: '/images/device-doll.png',
    optUrl: 'https://example.com/device-doll.png',
    optGif: '',
    description: '支持蓝牙扫码连接'
  },
  {
    id: 'bot_bionic',
    name: '仿生机器人',
    category: 'bot_bionic',
    netType: '4',
    icon: '/images/device-robot.png',
    optUrl: 'https://example.com/device-robot.png',
    optGif: '',
    description: '需要WiFi配网'
  }
]

module.exports = {
  deviceTypes,
  getDeviceTypeById(id) {
    return deviceTypes.find(type => type.id === id)
  }
}
