import { signUpWithEmail, signInWithEmail, signOut } from '../lib/auth';

/**
 * Test sederhana untuk email/password authentication
 * Jalankan di browser console untuk testing
 */

// Test 1: Signup user baru
export async function testSignup() {
  console.log('🚀 Testing signup...');
  
  const result = await signUpWithEmail('test@example.com', 'password123');
  
  if (result.success) {
    console.log('✅ Signup berhasil:', result.message);
    if (result.user) {
      console.log('👤 User ID:', result.user.id);
      console.log('📧 Email:', result.user.email);
    }
  } else {
    console.log('❌ Signup gagal:', result.message);
  }
  
  return result;
}

// Test 2: Login user
export async function testLogin() {
  console.log('🔑 Testing login...');
  
  const result = await signInWithEmail('test@example.com', 'password123');
  
  if (result.success) {
    console.log('✅ Login berhasil:', result.message);
    if (result.user) {
      console.log('👤 User ID:', result.user.id);
      console.log('📧 Email:', result.user.email);
    }
  } else {
    console.log('❌ Login gagal:', result.message);
  }
  
  return result;
}

// Test 3: Logout
export async function testLogout() {
  console.log('🚪 Testing logout...');
  
  const result = await signOut();
  
  if (result.success) {
    console.log('✅ Logout berhasil:', result.message);
  } else {
    console.log('❌ Logout gagal:', result.message);
  }
  
  return result;
}

// Test 4: Flow lengkap
export async function testFullFlow() {
  console.log('🔄 Testing full authentication flow...\n');
  
  // Step 1: Signup
  console.log('=== STEP 1: SIGNUP ===');
  const signupResult = await testSignup();
  console.log();
  
  if (signupResult.success) {
    // Step 2: Login
    console.log('=== STEP 2: LOGIN ===');
    const loginResult = await testLogin();
    console.log();
    
    if (loginResult.success) {
      // Step 3: Logout
      console.log('=== STEP 3: LOGOUT ===');
      await testLogout();
      console.log();
      
      console.log('✅ Full flow test completed successfully!');
    }
  }
}

// Auto-run jika di browser
if (typeof window !== 'undefined') {
  console.log('🌐 Browser detected! Run these functions:');
  console.log('- testSignup() - untuk test signup');
  console.log('- testLogin() - untuk test login');
  console.log('- testLogout() - untuk test logout');
  console.log('- testFullFlow() - untuk test flow lengkap');
}
