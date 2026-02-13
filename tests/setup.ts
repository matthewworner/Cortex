// Jest setup file
import { jest } from '@jest/globals'

// Extend global types
declare global {
  var testUserId: string
}

// Mock environment variables for testing
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'
process.env.OPENROUTER_API_KEY = 'test-openrouter-key'

// Mock console methods to reduce noise during testing
global.console = {
  ...console,
  // Keep log and warn for debugging, but silence info
  info: jest.fn(),
  debug: jest.fn(),
}

// Set up global test utilities
global.testUserId = 'test-user-123'