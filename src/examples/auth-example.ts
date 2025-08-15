import { signUpWithEmail, signInWithEmail, signOut, getCurrentUser } from '../lib/auth';

/**
 * Contoh penggunaan fungsi autentikasi Supabase
 * File ini berisi contoh-contoh cara menggunakan fungsi auth yang telah dibuat
 */

// Contoh 1: Signup user baru
async function contohSignup() {
  console.log('🚀 Memulai proses signup...');
  
  const result = await signUpWithEmail('user@example.com', 'password123');
  
  if (result.success) {
    console.log('✅ Signup berhasil:', result.message);
    
    if (result.user) {
      console.log('👤 User ID:', result.user.id);
      console.log('📧 Email:', result.user.email);
    }
    
    if (result.requiresConfirmation) {
      console.log('📧 User perlu konfirmasi email');
    }
  } else {
    console.error('❌ Signup gagal:', result.message);
  }
}

// Contoh 2: Login user
async function contohLogin() {
  console.log('🔑 Memulai proses login...');
  
  const result = await signInWithEmail('user@example.com', 'password123');
  
  if (result.success) {
    console.log('✅ Login berhasil:', result.message);
    console.log('👤 User ID:', result.user?.id);
    console.log('📧 Email:', result.user?.email);
  } else {
    console.error('❌ Login gagal:', result.message);
  }
}

// Contoh 3: Logout user
async function contohLogout() {
  console.log('🚪 Memulai proses logout...');
  
  const result = await signOut();
  
  if (result.success) {
    console.log('✅ Logout berhasil:', result.message);
  } else {
    console.error('❌ Logout gagal:', result.message);
  }
}

// Contoh 4: Mendapatkan user yang sedang login
async function contohGetCurrentUser() {
  console.log('👤 Mengambil data user yang sedang login...');
  
  const user = await getCurrentUser();
  
  if (user) {
    console.log('✅ User sedang login:');
    console.log('👤 User ID:', user.id);
    console.log('📧 Email:', user.email);
    console.log('📅 Created at:', user.created_at);
  } else {
    console.log('❌ Tidak ada user yang sedang login');
  }
}

// Contoh 5: Flow lengkap signup -> login -> logout
async function contohFlowLengkap() {
  console.log('🔄 Memulai flow autentikasi lengkap...\n');
  
  // Step 1: Signup
  console.log('=== STEP 1: SIGNUP ===');
  const signupResult = await signUpWithEmail('test@example.com', 'password123');
  
  if (signupResult.success) {
    console.log('✅ Signup berhasil\n');
    
    // Step 2: Login (jika tidak auto-login)
    if (signupResult.requiresConfirmation) {
      console.log('=== STEP 2: LOGIN ===');
      const loginResult = await signInWithEmail('test@example.com', 'password123');
      
      if (loginResult.success) {
        console.log('✅ Login berhasil\n');
      } else {
        console.log('❌ Login gagal:', loginResult.message);
        return;
      }
    }
    
    // Step 3: Cek user yang sedang login
    console.log('=== STEP 3: CEK USER ===');
    await contohGetCurrentUser();
    console.log();
    
    // Step 4: Logout
    console.log('=== STEP 4: LOGOUT ===');
    await contohLogout();
    console.log();
    
    // Step 5: Verifikasi logout
    console.log('=== STEP 5: VERIFIKASI LOGOUT ===');
    await contohGetCurrentUser();
    
  } else {
    console.log('❌ Signup gagal:', signupResult.message);
  }
}

// Contoh 6: Error handling untuk berbagai skenario
async function contohErrorHandling() {
  console.log('⚠️  Testing berbagai skenario error...\n');
  
  // Test 1: Email kosong
  console.log('--- Test 1: Email kosong ---');
  const result1 = await signUpWithEmail('', 'password123');
  console.log('Hasil:', result1.message, '\n');
  
  // Test 2: Password terlalu pendek
  console.log('--- Test 2: Password terlalu pendek ---');
  const result2 = await signUpWithEmail('test@example.com', '123');
  console.log('Hasil:', result2.message, '\n');
  
  // Test 3: Format email tidak valid
  console.log('--- Test 3: Format email tidak valid ---');
  const result3 = await signUpWithEmail('invalid-email', 'password123');
  console.log('Hasil:', result3.message, '\n');
  
  // Test 4: Login dengan kredensial salah
  console.log('--- Test 4: Login dengan kredensial salah ---');
  const result4 = await signInWithEmail('nonexistent@example.com', 'wrongpassword');
  console.log('Hasil:', result4.message, '\n');
}

// Export semua contoh fungsi
export {
  contohSignup,
  contohLogin,
  contohLogout,
  contohGetCurrentUser,
  contohFlowLengkap,
  contohErrorHandling
};

// Contoh penggunaan langsung (uncomment untuk testing)
/*
// Jalankan contoh individual
contohSignup();
contohLogin();
contohLogout();
contohGetCurrentUser();

// Atau jalankan flow lengkap
contohFlowLengkap();

// Atau test error handling
contohErrorHandling();
*/
