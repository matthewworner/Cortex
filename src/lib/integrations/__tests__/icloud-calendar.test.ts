import { ICloudCalendarIntegration, getICloudCalendar } from '../icloud-calendar'

// Mock the dependencies
jest.mock('tsdav', () => ({
  DAVClient: jest.fn().mockImplementation(() => ({
    login: jest.fn(),
    fetchCalendars: jest.fn(),
    fetchCalendarObjects: jest.fn(),
    createCalendarObject: jest.fn(),
    deleteCalendarObject: jest.fn()
  }))
}))

jest.mock('ical.js', () => ({
  Component: jest.fn(),
  Event: jest.fn(),
  Time: {
    fromJSDate: jest.fn()
  },
  parse: jest.fn()
}))

describe('ICloudCalendarIntegration', () => {
  let integration: ICloudCalendarIntegration

  beforeEach(() => {
    jest.clearAllMocks()
    integration = new ICloudCalendarIntegration('test@example.com', 'test-password')
  })

  describe('constructor', () => {
    it('should create instance with valid credentials', () => {
      const { DAVClient } = require('tsdav')
      expect(DAVClient).toHaveBeenCalledWith({
        serverUrl: 'https://caldav.icloud.com',
        credentials: {
          username: 'test@example.com',
          password: 'test-password'
        },
        authMethod: 'Basic',
        defaultAccountType: 'caldav'
      })
    })
  })

  describe('interface compliance', () => {
    let integration: ICloudCalendarIntegration

    beforeEach(() => {
      integration = new ICloudCalendarIntegration('test@example.com', 'test-password')
    })

    it('should have listCalendars method', () => {
      expect(typeof integration.listCalendars).toBe('function')
    })

    it('should have listEvents method', () => {
      expect(typeof integration.listEvents).toBe('function')
    })

    it('should have getTodayEvents method', () => {
      expect(typeof integration.getTodayEvents).toBe('function')
    })

    it('should have getEvent method', () => {
      expect(typeof integration.getEvent).toBe('function')
    })

    it('should have createEvent method', () => {
      expect(typeof integration.createEvent).toBe('function')
    })

    it('should have updateEvent method', () => {
      expect(typeof integration.updateEvent).toBe('function')
    })

    it('should have deleteEvent method', () => {
      expect(typeof integration.deleteEvent).toBe('function')
    })

    it('should have searchEvents method', () => {
      expect(typeof integration.searchEvents).toBe('function')
    })
  })

  describe('parseICalToEvent', () => {
    it('should be a function', () => {
      expect(typeof (integration as any).parseICalToEvent).toBe('function')
    })
  })

  describe('createICalString', () => {
    it('should be a function', () => {
      expect(typeof (integration as any).createICalString).toBe('function')
    })
  })
})

describe('getICloudCalendar', () => {
  beforeEach(() => {
    // Reset module cache and environment variables for each test
    jest.resetModules()
    delete process.env.ICLOUD_EMAIL
    delete process.env.ICLOUD_APP_PASSWORD
  })

  it('should create instance with environment variables', () => {
    const { getICloudCalendar } = require('../icloud-calendar')
    process.env.ICLOUD_EMAIL = 'env@example.com'
    process.env.ICLOUD_APP_PASSWORD = 'env-password'

    const instance = getICloudCalendar()
    expect(instance).toHaveProperty('listCalendars')
    expect(instance).toHaveProperty('listEvents')
  })

  it('should use provided credentials over environment variables', () => {
    const { getICloudCalendar } = require('../icloud-calendar')
    process.env.ICLOUD_EMAIL = 'env@example.com'
    process.env.ICLOUD_APP_PASSWORD = 'env-password'

    const instance = getICloudCalendar('custom@example.com', 'custom-password')
    expect(instance).toHaveProperty('listCalendars')
  })

  it('should throw error when credentials are missing', () => {
    const { getICloudCalendar } = require('../icloud-calendar')

    expect(() => getICloudCalendar()).toThrow('iCloud email and app-specific password are required')
  })

  it('should return singleton instance', () => {
    const { getICloudCalendar } = require('../icloud-calendar')
    process.env.ICLOUD_EMAIL = 'test@example.com'
    process.env.ICLOUD_APP_PASSWORD = 'test-password'

    const instance1 = getICloudCalendar()
    const instance2 = getICloudCalendar()

    expect(instance1).toBe(instance2)
  })

  it('should handle empty environment variables', () => {
    const { getICloudCalendar } = require('../icloud-calendar')
    process.env.ICLOUD_EMAIL = ''
    process.env.ICLOUD_APP_PASSWORD = ''

    expect(() => getICloudCalendar()).toThrow('iCloud email and app-specific password are required')
  })
})