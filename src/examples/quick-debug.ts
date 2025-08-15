import { checkAllProviders, runFullDiagnostic } from '../lib/auth-debug';

/**
 * Quick Debug - Jalankan ini untuk troubleshooting cepat
 */

// Fungsi utama untuk debug cepat
export async function quickDebug() {
  console.log('🚀 QUICK DEBUG STARTED...\n');
  
  try {
    // Langsung cek semua provider
    const result = await checkAllProviders();
    
    console.log('\n📊 QUICK DEBUG RESULTS:');
    console.log('Email Provider:', result.emailProvider.success ? '✅ WORKING' : '❌ NOT WORKING');
    console.log('GitHub Provider:', result.githubProvider.success ? '✅ WORKING' : '❌ NOT WORKING');
    
    // Berikan solusi cepat
    if (!result.emailProvider.success && !result.githubProvider.success) {
      console.log('\n🚨 URGENT: No providers working!');
      console.log('🔧 QUICK FIX:');
      console.log('1. Buka Supabase Dashboard');
      console.log('2. Authentication → Providers');
      console.log('3. Aktifkan Email provider (untuk email/password)');
      console.log('4. Atau aktifkan GitHub provider (untuk OAuth)');
    } else if (!result.emailProvider.success) {
      console.log('\n⚠️  Email provider needs fixing');
      console.log('🔧 QUICK FIX: Authentication → Providers → Enable Email');
    } else if (!result.githubProvider.success) {
      console.log('\n⚠️  GitHub provider needs fixing');
      console.log('🔧 QUICK FIX: Authentication → Providers → Enable GitHub');
    }
    
    return result;
    
  } catch (error) {
    console.error('❌ Quick debug failed:', error);
    return null;
  }
}

// Fungsi untuk cek provider tertentu
export async function checkSpecificProvider(provider: 'email' | 'github') {
  console.log(`🔍 Checking ${provider} provider...\n`);
  
  if (provider === 'email') {
    const { testSignupDetailed } = await import('../lib/auth-debug');
    const result = await testSignupDetailed('test@example.com', 'password123');
    console.log('Email Provider Status:', result.success ? '✅ WORKING' : '❌ NOT WORKING');
    return result;
  } else {
    const { testGitHubProvider } = await import('../lib/auth-debug');
    const result = await testGitHubProvider();
    console.log('GitHub Provider Status:', result.success ? '✅ WORKING' : '❌ NOT WORKING');
    return result;
  }
}

// Auto-run jika di browser
if (typeof window !== 'undefined') {
  console.log('🌐 Browser detected! Run these functions:');
  console.log('- quickDebug() - untuk debug cepat');
  console.log('- checkSpecificProvider("email") - untuk cek email provider');
  console.log('- checkSpecificProvider("github") - untuk cek GitHub provider');
  console.log('- runFullDiagnostic() - untuk diagnostic lengkap');
}
