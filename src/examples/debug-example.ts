import { runFullDiagnostic, checkAuthProviders, testSignupDetailed } from '../lib/auth-debug';

/**
 * Contoh penggunaan fungsi debug untuk troubleshooting
 * Jalankan file ini untuk mendiagnosis masalah autentikasi
 */

// Contoh 1: Jalankan diagnostic lengkap
async function jalankanDiagnosticLengkap() {
  console.log('🚀 Memulai diagnostic lengkap...\n');
  
  try {
    const result = await runFullDiagnostic();
    console.log('\n📊 Hasil Diagnostic:', result);
    
    // Berikan rekomendasi berdasarkan hasil
    if (!result.envCheck.envVarsSet) {
      console.log('\n🔧 REKOMENDASI:');
      console.log('1. Buat file .env.local di root proyek');
      console.log('2. Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY');
      console.log('3. Restart development server');
    }
    
    if (result.signupTest.error?.message?.includes('provider is not enabled')) {
      console.log('\n🔧 REKOMENDASI:');
      console.log('1. Buka Supabase Dashboard');
      console.log('2. Buka Authentication → Providers');
      console.log('3. Aktifkan Email provider');
      console.log('4. Buka Authentication → Settings');
      console.log('5. Aktifkan "Enable sign ups" dan "Enable sign ins"');
    }
    
  } catch (error) {
    console.error('❌ Error saat menjalankan diagnostic:', error);
  }
}

// Contoh 2: Cek provider autentikasi saja
async function cekProviderAuth() {
  console.log('🔍 Cek provider autentikasi...\n');
  
  try {
    const result = await checkAuthProviders();
    console.log('Status Provider:', result);
    
    if (!result.envVarsSet) {
      console.log('\n⚠️  Environment variables tidak lengkap!');
      console.log('Pastikan file .env.local berisi:');
      console.log('NEXT_PUBLIC_SUPABASE_URL=your_url');
      console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key');
    }
    
  } catch (error) {
    console.error('❌ Error saat cek provider:', error);
  }
}

// Contoh 3: Test signup dengan error detail
async function testSignupError() {
  console.log('🧪 Test signup dengan error detail...\n');
  
  try {
    const result = await testSignupDetailed('test@example.com', 'password123');
    console.log('Hasil Test Signup:', result);
    
    if (!result.success && result.solution) {
      console.log('\n💡 SOLUSI YANG DISARANKAN:');
      console.log(result.solution);
    }
    
  } catch (error) {
    console.error('❌ Error saat test signup:', error);
  }
}

// Contoh 4: Test dengan berbagai skenario
async function testBerbagaiSkenario() {
  console.log('🧪 Testing berbagai skenario...\n');
  
  // Test 1: Email kosong
  console.log('--- Test 1: Email kosong ---');
  await testSignupDetailed('', 'password123');
  console.log();
  
  // Test 2: Password pendek
  console.log('--- Test 2: Password pendek ---');
  await testSignupDetailed('test@example.com', '123');
  console.log();
  
  // Test 3: Format email salah
  console.log('--- Test 3: Format email salah ---');
  await testSignupDetailed('invalid-email', 'password123');
  console.log();
  
  // Test 4: Email valid
  console.log('--- Test 4: Email valid ---');
  await testSignupDetailed('test@example.com', 'password123');
  console.log();
}

// Export semua fungsi contoh
export {
  jalankanDiagnosticLengkap,
  cekProviderAuth,
  testSignupError,
  testBerbagaiSkenario
};

// Contoh penggunaan langsung (uncomment untuk testing)
/*
// Jalankan diagnostic lengkap
jalankanDiagnosticLengkap();

// Atau jalankan individual tests
cekProviderAuth();
testSignupError();
testBerbagaiSkenario();
*/

// Auto-run diagnostic jika file dijalankan langsung
if (typeof window !== 'undefined') {
  // Di browser, jalankan diagnostic otomatis
  console.log('🌐 Browser environment detected');
  console.log('Jalankan salah satu fungsi debug:');
  console.log('- jalankanDiagnosticLengkap()');
  console.log('- cekProviderAuth()');
  console.log('- testSignupError()');
  console.log('- testBerbagaiSkenario()');
}
