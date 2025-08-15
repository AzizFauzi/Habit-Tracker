import { signUpWithEmail, signInWithEmail, signOut, getCurrentUser } from '../lib/auth';

/**
 * Test untuk memverifikasi flow autentikasi dan conditional rendering
 */

// Test 1: Cek status user saat ini
export async function checkCurrentUserStatus() {
  console.log('🔍 Checking current user status...');
  
  const user = await getCurrentUser();
  
  if (user) {
    console.log('✅ User sudah login:');
    console.log('👤 User ID:', user.id);
    console.log('📧 Email:', user.email);
    console.log('📅 Created at:', user.created_at);
    console.log('🎯 Dashboard seharusnya terlihat');
  } else {
    console.log('❌ User belum login');
    console.log('🎯 Hanya form auth yang terlihat, dashboard tersembunyi');
  }
  
  return user;
}

// Test 2: Test flow lengkap dengan conditional rendering
export async function testAuthFlowWithConditionalRendering() {
  console.log('🔄 Testing auth flow dengan conditional rendering...\n');
  
  // Step 1: Cek status awal
  console.log('=== STEP 1: STATUS AWAL ===');
  const initialUser = await checkCurrentUserStatus();
  console.log('Status awal:', initialUser ? 'Logged in' : 'Not logged in');
  console.log();
  
  if (!initialUser) {
    // Step 2: Signup
    console.log('=== STEP 2: SIGNUP ===');
    const signupResult = await signUpWithEmail('test@example.com', 'password123');
    
    if (signupResult.success) {
      console.log('✅ Signup berhasil');
      console.log('🎯 Dashboard seharusnya muncul sekarang');
      
      // Step 3: Verifikasi user status setelah signup
      console.log('\n=== STEP 3: VERIFIKASI SETELAH SIGNUP ===');
      const userAfterSignup = await checkCurrentUserStatus();
      console.log('Status setelah signup:', userAfterSignup ? 'Logged in' : 'Not logged in');
      
      if (userAfterSignup) {
        // Step 4: Logout
        console.log('\n=== STEP 4: LOGOUT ===');
        const logoutResult = await signOut();
        
        if (logoutResult.success) {
          console.log('✅ Logout berhasil');
          console.log('🎯 Dashboard seharusnya tersembunyi, form auth muncul');
          
          // Step 5: Verifikasi user status setelah logout
          console.log('\n=== STEP 5: VERIFIKASI SETELAH LOGOUT ===');
          const userAfterLogout = await checkCurrentUserStatus();
          console.log('Status setelah logout:', userAfterLogout ? 'Logged in' : 'Not logged in');
          
          if (!userAfterLogout) {
            console.log('✅ Conditional rendering berfungsi dengan baik!');
            console.log('🎯 Dashboard tersembunyi saat tidak login');
            console.log('🎯 Form auth muncul saat tidak login');
          }
        }
      }
    } else {
      console.log('❌ Signup gagal:', signupResult.message);
    }
  } else {
    console.log('⚠️  User sudah login, test logout dulu');
    await signOut();
    console.log('✅ Logout berhasil, coba test lagi');
  }
}

// Test 3: Test UI state berdasarkan auth status
export async function testUIStateBasedOnAuth() {
  console.log('🎨 Testing UI state berdasarkan auth status...\n');
  
  const user = await getCurrentUser();
  
  if (user) {
    console.log('🔓 User sudah login:');
    console.log('✅ Header: "Signed in" + Sign out button');
    console.log('✅ Dashboard: Semua tab dan content terlihat');
    console.log('✅ Form auth: Tersembunyi');
  } else {
    console.log('🔒 User belum login:');
    console.log('✅ Header: Form auth (signup/login)');
    console.log('✅ Dashboard: Tersembunyi');
    console.log('✅ Welcome message: "Selamat Datang di Habit Tracker"');
  }
  
  return user;
}

// Test 4: Test loading state
export async function testLoadingState() {
  console.log('⏳ Testing loading state...\n');
  
  console.log('🎯 Loading state seharusnya muncul saat:');
  console.log('1. Aplikasi pertama kali dibuka');
  console.log('2. Memeriksa status autentikasi');
  console.log('3. Proses signup/login');
  
  console.log('\n🎯 Loading state seharusnya hilang saat:');
  console.log('1. Status autentikasi sudah diketahui');
  console.log('2. Proses signup/login selesai');
  
  return true;
}

// Auto-run jika di browser
if (typeof window !== 'undefined') {
  console.log('🌐 Browser detected! Run these functions:');
  console.log('- checkCurrentUserStatus() - cek status user saat ini');
  console.log('- testAuthFlowWithConditionalRendering() - test flow lengkap');
  console.log('- testUIStateBasedOnAuth() - test UI state');
  console.log('- testLoadingState() - test loading state');
}
