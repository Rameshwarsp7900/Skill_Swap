#!/usr/bin/env node

/**
 * SkillSwap Production Readiness Test Suite
 * 
 * This script tests all major functionality to ensure the app is production-ready.
 * It tests both frontend and backend components, database connectivity, and real-time features.
 */

const axios = require('axios');
const { io } = require('socket.io-client');
const fs = require('fs');
const path = require('path');

// Configuration
const API_BASE_URL = process.env.API_URL || 'http://localhost:8080';
const WEB_BASE_URL = process.env.WEB_URL || 'http://localhost:3000';
const SOCKET_URL = process.env.SOCKET_URL || 'http://localhost:8080';

// Test accounts
const TEST_USERS = [
  { email: 'sarah@example.com', password: 'password123', name: 'Sarah Johnson' },
  { email: 'mike@example.com', password: 'password123', name: 'Mike Chen' },
  { email: 'emma@example.com', password: 'password123', name: 'Emma Williams' }
];

// Test results
let testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  details: []
};

// Utility functions
const log = (message, type = 'info') => {
  const timestamp = new Date().toISOString();
  const colors = {
    info: '\x1b[36m',    // Cyan
    success: '\x1b[32m', // Green
    error: '\x1b[31m',   // Red
    warning: '\x1b[33m', // Yellow
    reset: '\x1b[0m'     // Reset
  };
  
  console.log(`${colors[type]}[${timestamp}] ${message}${colors.reset}`);
};

const test = async (name, testFn) => {
  testResults.total++;
  log(`Testing: ${name}`, 'info');
  
  try {
    await testFn();
    testResults.passed++;
    testResults.details.push({ name, status: 'PASSED', error: null });
    log(`✅ PASSED: ${name}`, 'success');
  } catch (error) {
    testResults.failed++;
    testResults.details.push({ name, status: 'FAILED', error: error.message });
    log(`❌ FAILED: ${name} - ${error.message}`, 'error');
  }
};

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Test functions
const testServerHealth = async () => {
  const response = await axios.get(`${API_BASE_URL}/health`, { timeout: 5000 });
  if (response.status !== 200) {
    throw new Error(`Server health check failed: ${response.status}`);
  }
  if (!response.data.status || response.data.status !== 'OK') {
    throw new Error('Server health status is not OK');
  }
};

const testDatabaseConnection = async () => {
  const response = await axios.get(`${API_BASE_URL}/health`, { timeout: 5000 });
  if (!response.data.database || response.data.database !== 'connected') {
    throw new Error('Database connection failed');
  }
};

const testUserAuthentication = async () => {
  // Test login
  const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
    email: TEST_USERS[0].email,
    password: TEST_USERS[0].password
  });
  
  if (loginResponse.status !== 200) {
    throw new Error(`Login failed: ${loginResponse.status}`);
  }
  
  if (!loginResponse.data.success || !loginResponse.data.data.token) {
    throw new Error('Login response missing token');
  }
  
  const token = loginResponse.data.data.token;
  
  // Test protected route
  const profileResponse = await axios.get(`${API_BASE_URL}/api/users/profile`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  
  if (profileResponse.status !== 200) {
    throw new Error(`Profile fetch failed: ${profileResponse.status}`);
  }
  
  return token;
};

const testSkillsAPI = async (token) => {
  // Test get skills
  const skillsResponse = await axios.get(`${API_BASE_URL}/api/skills`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  
  if (skillsResponse.status !== 200) {
    throw new Error(`Skills fetch failed: ${skillsResponse.status}`);
  }
  
  if (!Array.isArray(skillsResponse.data.data)) {
    throw new Error('Skills response is not an array');
  }
  
  if (skillsResponse.data.data.length === 0) {
    throw new Error('No skills found in database');
  }
};

const testMessagingAPI = async (token) => {
  // Test get conversations
  const conversationsResponse = await axios.get(`${API_BASE_URL}/api/messages/conversations`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  
  if (conversationsResponse.status !== 200) {
    throw new Error(`Conversations fetch failed: ${conversationsResponse.status}`);
  }
  
  // Test send message (if conversations exist)
  if (conversationsResponse.data.data && conversationsResponse.data.data.length > 0) {
    const receiverId = conversationsResponse.data.data[0].userId;
    
    const messageResponse = await axios.post(`${API_BASE_URL}/api/messages`, {
      receiverId,
      messageText: 'Test message from production test suite',
      messageType: 'TEXT'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (messageResponse.status !== 201) {
      throw new Error(`Message send failed: ${messageResponse.status}`);
    }
  }
};

const testSocketConnection = async (token) => {
  return new Promise((resolve, reject) => {
    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling']
    });
    
    const timeout = setTimeout(() => {
      socket.disconnect();
      reject(new Error('Socket connection timeout'));
    }, 10000);
    
    socket.on('connect', () => {
      clearTimeout(timeout);
      socket.disconnect();
      resolve();
    });
    
    socket.on('connect_error', (error) => {
      clearTimeout(timeout);
      socket.disconnect();
      reject(new Error(`Socket connection error: ${error.message}`));
    });
  });
};

const testRealTimeMessaging = async () => {
  // Login two users and get their actual user IDs
  const user1Response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
    email: TEST_USERS[0].email,
    password: TEST_USERS[0].password
  });
  
  const user2Response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
    email: TEST_USERS[1].email,
    password: TEST_USERS[1].password
  });
  
  const user1Token = user1Response.data.data.token;
  const user2Token = user2Response.data.data.token;
  const user1Id = user1Response.data.data.user.id;
  const user2Id = user2Response.data.data.user.id;
  
  return new Promise((resolve, reject) => {
    let messageReceived = false;
    
    const socket1 = io(SOCKET_URL, { auth: { token: user1Token } });
    const socket2 = io(SOCKET_URL, { auth: { token: user2Token } });
    
    const timeout = setTimeout(() => {
      socket1.disconnect();
      socket2.disconnect();
      if (!messageReceived) {
        reject(new Error('Real-time message not received within timeout'));
      }
    }, 15000);
    
    socket2.on('connect', () => {
      socket2.on('new_message', (message) => {
        if (message.messageText === 'Real-time test message') {
          messageReceived = true;
          clearTimeout(timeout);
          socket1.disconnect();
          socket2.disconnect();
          resolve();
        }
      });
      
      // Send message from socket1 to socket2
      socket1.on('connect', () => {
        socket1.emit('send_message', {
          receiverId: user2Id,
          messageText: 'Real-time test message'
        });
      });
    });
    
    socket1.on('connect_error', (error) => {
      clearTimeout(timeout);
      socket1.disconnect();
      socket2.disconnect();
      reject(new Error(`Socket1 connection error: ${error.message}`));
    });
    
    socket2.on('connect_error', (error) => {
      clearTimeout(timeout);
      socket1.disconnect();
      socket2.disconnect();
      reject(new Error(`Socket2 connection error: ${error.message}`));
    });
  });
};

const testWebsiteAccessibility = async () => {
  // Test main pages are accessible
  const pages = [
    '/',
    '/login',
    '/register',
    '/dashboard',
    '/discover',
    '/sessions',
    '/credits',
    '/messages'
  ];
  
  for (const page of pages) {
    try {
      const response = await axios.get(`${WEB_BASE_URL}${page}`, { 
        timeout: 10000,
        validateStatus: (status) => status < 500 // Accept redirects
      });
      
      if (response.status >= 500) {
        throw new Error(`Page ${page} returned server error: ${response.status}`);
      }
    } catch (error) {
      if (error.code === 'ECONNREFUSED') {
        throw new Error(`Web server not accessible at ${WEB_BASE_URL}`);
      }
      throw error;
    }
  }
};

const testFileStructure = async () => {
  const requiredFiles = [
    'package.json',
    'apps/web/package.json',
    'apps/api/package.json',
    'packages/database/prisma/schema.prisma',
    'apps/web/app/layout.tsx',
    'apps/api/src/index.ts',
    '.env',
    'apps/web/.env',
    'apps/api/.env'
  ];
  
  for (const file of requiredFiles) {
    if (!fs.existsSync(file)) {
      throw new Error(`Required file missing: ${file}`);
    }
  }
};

const testEnvironmentVariables = async () => {
  const requiredEnvVars = [
    'DATABASE_URL',
    'JWT_SECRET',
    'NEXTAUTH_SECRET'
  ];
  
  // Check API .env
  const apiEnvPath = 'apps/api/.env';
  if (!fs.existsSync(apiEnvPath)) {
    throw new Error('API .env file missing');
  }
  
  const apiEnvContent = fs.readFileSync(apiEnvPath, 'utf8');
  for (const envVar of requiredEnvVars) {
    if (!apiEnvContent.includes(envVar)) {
      throw new Error(`Required environment variable missing in API: ${envVar}`);
    }
  }
  
  // Check Web .env
  const webEnvPath = 'apps/web/.env';
  if (!fs.existsSync(webEnvPath)) {
    throw new Error('Web .env file missing');
  }
};

const testDatabaseSchema = async (token) => {
  // Test that all required tables exist by trying to fetch from them
  const endpoints = [
    '/api/users/profile',
    '/api/skills',
    '/api/messages/conversations',
    '/api/sessions',
    '/api/credits/balance'
  ];
  
  for (const endpoint of endpoints) {
    const response = await axios.get(`${API_BASE_URL}${endpoint}`, {
      headers: { Authorization: `Bearer ${token}` },
      validateStatus: (status) => status < 500
    });
    
    if (response.status >= 500) {
      throw new Error(`Database schema issue - endpoint ${endpoint} failed: ${response.status}`);
    }
  }
};

const generateReport = () => {
  const report = {
    timestamp: new Date().toISOString(),
    summary: {
      total: testResults.total,
      passed: testResults.passed,
      failed: testResults.failed,
      successRate: `${((testResults.passed / testResults.total) * 100).toFixed(2)}%`
    },
    details: testResults.details,
    environment: {
      apiUrl: API_BASE_URL,
      webUrl: WEB_BASE_URL,
      socketUrl: SOCKET_URL,
      nodeVersion: process.version,
      platform: process.platform
    }
  };
  
  // Save report to file
  const reportPath = 'production-test-report.json';
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  
  return report;
};

// Main test runner
const runTests = async () => {
  log('🚀 Starting SkillSwap Production Readiness Tests', 'info');
  log('='.repeat(60), 'info');
  
  let token = null;
  
  // Infrastructure tests
  await test('Server Health Check', testServerHealth);
  await test('Database Connection', testDatabaseConnection);
  await test('File Structure', testFileStructure);
  await test('Environment Variables', testEnvironmentVariables);
  
  // Authentication tests
  await test('User Authentication', async () => {
    token = await testUserAuthentication();
  });
  
  // API tests (require authentication)
  if (token) {
    await test('Skills API', () => testSkillsAPI(token));
    await test('Messaging API', () => testMessagingAPI(token));
    await test('Database Schema', () => testDatabaseSchema(token));
    await test('Socket Connection', () => testSocketConnection(token));
  }
  
  // Real-time tests
  await test('Real-time Messaging', testRealTimeMessaging);
  
  // Frontend tests
  await test('Website Accessibility', testWebsiteAccessibility);
  
  // Generate report
  log('='.repeat(60), 'info');
  const report = generateReport();
  
  log(`📊 Test Results Summary:`, 'info');
  log(`   Total Tests: ${report.summary.total}`, 'info');
  log(`   Passed: ${report.summary.passed}`, 'success');
  log(`   Failed: ${report.summary.failed}`, report.summary.failed > 0 ? 'error' : 'info');
  log(`   Success Rate: ${report.summary.successRate}`, 'info');
  
  if (report.summary.failed > 0) {
    log('\n❌ Failed Tests:', 'error');
    report.details.filter(t => t.status === 'FAILED').forEach(test => {
      log(`   - ${test.name}: ${test.error}`, 'error');
    });
  }
  
  log(`\n📄 Detailed report saved to: production-test-report.json`, 'info');
  
  // Exit with appropriate code
  process.exit(report.summary.failed > 0 ? 1 : 0);
};

// Handle errors
process.on('unhandledRejection', (error) => {
  log(`Unhandled rejection: ${error.message}`, 'error');
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  log(`Uncaught exception: ${error.message}`, 'error');
  process.exit(1);
});

// Run tests
if (require.main === module) {
  runTests().catch((error) => {
    log(`Test runner failed: ${error.message}`, 'error');
    process.exit(1);
  });
}

module.exports = { runTests, test, log };