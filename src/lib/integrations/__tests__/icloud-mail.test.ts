import { ICloudMailIntegration, getICloudMail } from '../icloud-mail'

describe('ICloudMailIntegration', () => {
  describe('constructor', () => {
    it('should create instance with valid credentials', () => {
      const integration = new ICloudMailIntegration('test@example.com', 'test-password')
      expect(integration).toBeInstanceOf(ICloudMailIntegration)
    })

    it('should accept different email formats', () => {
      const icloudEmail = new ICloudMailIntegration('user@icloud.com', 'password')
      const meEmail = new ICloudMailIntegration('user@me.com', 'password')
      const macEmail = new ICloudMailIntegration('user@mac.com', 'password')

      expect(icloudEmail).toBeInstanceOf(ICloudMailIntegration)
      expect(meEmail).toBeInstanceOf(ICloudMailIntegration)
      expect(macEmail).toBeInstanceOf(ICloudMailIntegration)
    })
  })

  describe('interface compliance', () => {
    let integration: ICloudMailIntegration

    beforeEach(() => {
      integration = new ICloudMailIntegration('test@example.com', 'test-password')
    })

    it('should have listMessages method', () => {
      expect(typeof integration.listMessages).toBe('function')
    })

    it('should have getMessage method', () => {
      expect(typeof integration.getMessage).toBe('function')
    })

    it('should have searchMessages method', () => {
      expect(typeof integration.searchMessages).toBe('function')
    })

    it('should have getUnreadMessages method', () => {
      expect(typeof integration.getUnreadMessages).toBe('function')
    })

    it('should have getTodayMessages method', () => {
      expect(typeof integration.getTodayMessages).toBe('function')
    })

    it('should have sendMessage method', () => {
      expect(typeof integration.sendMessage).toBe('function')
    })

    it('should have markAsRead method', () => {
      expect(typeof integration.markAsRead).toBe('function')
    })

    it('should have deleteMessage method', () => {
      expect(typeof integration.deleteMessage).toBe('function')
    })

    it('should have getStats method', () => {
      expect(typeof integration.getStats).toBe('function')
    })
  })
})

describe('getICloudMail', () => {
  beforeEach(() => {
    // Reset module cache and environment variables for each test
    jest.resetModules()
    delete process.env.ICLOUD_EMAIL
    delete process.env.ICLOUD_APP_PASSWORD
  })

  it('should create instance with environment variables', () => {
    const { getICloudMail } = require('../icloud-mail')
    process.env.ICLOUD_EMAIL = 'env@example.com'
    process.env.ICLOUD_APP_PASSWORD = 'env-password'

    const instance = getICloudMail()
    expect(instance).toHaveProperty('listMessages')
    expect(instance).toHaveProperty('sendMessage')
    expect(typeof instance.listMessages).toBe('function')
  })

  it('should use provided credentials over environment variables', () => {
    const { getICloudMail } = require('../icloud-mail')
    process.env.ICLOUD_EMAIL = 'env@example.com'
    process.env.ICLOUD_APP_PASSWORD = 'env-password'

    const instance = getICloudMail('custom@example.com', 'custom-password')
    expect(instance).toHaveProperty('listMessages')
    expect(instance).toHaveProperty('sendMessage')
  })

  it('should throw error when credentials are missing', () => {
    const { getICloudMail } = require('../icloud-mail')

    expect(() => getICloudMail()).toThrow('iCloud email and app-specific password are required')
  })

  it('should return singleton instance', () => {
    const { getICloudMail } = require('../icloud-mail')
    process.env.ICLOUD_EMAIL = 'test@example.com'
    process.env.ICLOUD_APP_PASSWORD = 'test-password'

    const instance1 = getICloudMail()
    const instance2 = getICloudMail()

    expect(instance1).toBe(instance2)
  })

  it('should handle empty environment variables', () => {
    const { getICloudMail } = require('../icloud-mail')
    process.env.ICLOUD_EMAIL = ''
    process.env.ICLOUD_APP_PASSWORD = ''

    expect(() => getICloudMail()).toThrow('iCloud email and app-specific password are required')
  })
})