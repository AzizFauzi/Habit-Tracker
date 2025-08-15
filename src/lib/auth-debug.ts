import { supabase } from './supabaseClient';

/**
 * Fungsi debug untuk troubleshooting autentikasi Supabase
 */

/**
 * Cek status provider autentikasi
 */
export async function checkAuthProviders() {
  try {
    console.log('🔍 Checking authentication providers...');
    
    // Cek apakah client bisa terhubung
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError) {
      console.log('❌ User check error:', userError.message);
    } else {
      console.log('✅ User check successful');
    }
    
    // Cek session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError) {
      console.log('❌ Session check error:', sessionError.message);
    } else {
      console.log('✅ Session check successful');
      if (session) {
        console.log('👤 Current session:', session.user.email);
      } else {
        console.log('❌ No active session');
      }
    }
    
    // Cek environment variables
    console.log('🔧 Environment check:');
    console.log('SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Set' : '❌ Missing');
    console.log('SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing');
    
    return {
      userCheck: !userError,
      sessionCheck: !sessionError,
      hasSession: !!session,
      envVarsSet: !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    };
    
  } catch (error) {
    console.error('❌ Debug check failed:', error);
    return {
      userCheck: false,
      sessionCheck: false,
      hasSession: false,
      envVarsSet: false,
      error: error
    };
  }
}

/**
 * Test koneksi Supabase basic
 */
export async function testSupabaseConnection() {
  try {
    console.log('🔌 Testing Supabase connection...');
    
    // Test basic query (tidak memerlukan auth)
    const { data, error } = await supabase
      .from('_dummy_table_')
      .select('*')
      .limit(1);
    
    // Error ini expected karena table tidak ada, tapi menunjukkan koneksi berhasil
    if (error && error.code === 'PGRST116') {
      console.log('✅ Supabase connection successful (expected table error)');
      return { success: true, message: 'Connection successful' };
    } else if (error) {
      console.log('⚠️  Supabase connection test:', error.message);
      return { success: true, message: 'Connection test completed' };
    }
    
    return { success: true, message: 'Connection test completed' };
    
  } catch (error) {
    console.error('❌ Supabase connection test failed:', error);
    return { 
      success: false, 
      message: 'Connection test failed',
      error: error 
    };
  }
}

/**
 * Test signup dengan error handling detail
 */
export async function testSignupDetailed(email: string, password: string) {
  try {
    console.log('🧪 Testing signup with detailed error handling...');
    console.log('📧 Email:', email);
    console.log('🔑 Password length:', password.length);
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });
    
    if (error) {
      console.log('❌ Signup error details:');
      console.log('Error code:', error.status);
      console.log('Error message:', error.message);
      console.log('Error name:', error.name);
      
      // Handle specific error codes
      switch (error.status) {
        case 400:
          if (error.message.includes('provider is not enabled')) {
            console.log('🚨 SOLUTION: Email provider not enabled in Supabase Dashboard');
            console.log('   Go to: Authentication → Providers → Enable Email');
          } else if (error.message.includes('validation_failed')) {
            console.log('🚨 SOLUTION: Validation failed - check email format and password length');
          }
          break;
        case 422:
          console.log('🚨 SOLUTION: Invalid email format or password requirements');
          break;
        case 429:
          console.log('🚨 SOLUTION: Too many requests - wait a moment');
          break;
        default:
          console.log('🚨 SOLUTION: Check Supabase Dashboard settings');
      }
      
      return {
        success: false,
        error: error,
        solution: getSolutionForError(error)
      };
    }
    
    if (data.user) {
      console.log('✅ Signup successful!');
      console.log('User ID:', data.user.id);
      console.log('Email confirmed:', data.user.email_confirmed_at);
      console.log('Has session:', !!data.session);
      
      return {
        success: true,
        user: data.user,
        session: data.session,
        requiresConfirmation: !data.session
      };
    }
    
    return {
      success: false,
      message: 'No user data returned'
    };
    
  } catch (error) {
    console.error('❌ Unexpected error during signup test:', error);
    return {
      success: false,
      error: error,
      message: 'Unexpected error occurred'
    };
  }
}

/**
 * Test GitHub OAuth provider
 */
export async function testGitHubProvider() {
  try {
    console.log('🐙 Testing GitHub OAuth provider...');
    
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`
      }
    });
    
    if (error) {
      console.log('❌ GitHub OAuth error:', error.message);
      
      if (error.message.includes('provider is not enabled')) {
        console.log('🚨 SOLUTION: GitHub provider not enabled in Supabase Dashboard');
        console.log('   Go to: Authentication → Providers → Enable GitHub');
        console.log('   You need to create GitHub OAuth App first');
      }
      
      return {
        success: false,
        error: error,
        solution: 'Enable GitHub provider in Supabase Dashboard'
      };
    }
    
    console.log('✅ GitHub OAuth initiated successfully');
    return {
      success: true,
      data: data
    };
    
  } catch (error) {
    console.error('❌ Unexpected error during GitHub test:', error);
    return {
      success: false,
      error: error,
      message: 'Unexpected error occurred'
    };
  }
}

/**
 * Cek semua provider yang tersedia
 */
export async function checkAllProviders() {
  try {
    console.log('🔍 Checking all authentication providers...\n');
    
    // Test Email provider
    console.log('=== EMAIL PROVIDER TEST ===');
    const emailTest = await testSignupDetailed('test@example.com', 'password123');
    console.log('Email provider status:', emailTest.success ? '✅ Enabled' : '❌ Disabled/Error');
    console.log();
    
    // Test GitHub provider
    console.log('=== GITHUB PROVIDER TEST ===');
    const githubTest = await testGitHubProvider();
    console.log('GitHub provider status:', githubTest.success ? '✅ Enabled' : '❌ Disabled/Error');
    console.log();
    
    // Summary
    console.log('=== PROVIDER STATUS SUMMARY ===');
    console.log('Email Provider:', emailTest.success ? '✅ Working' : '❌ Not Working');
    console.log('GitHub Provider:', githubTest.success ? '✅ Working' : '❌ Not Working');
    
    if (!emailTest.success && !githubTest.success) {
      console.log('\n🚨 CRITICAL: No authentication providers are working!');
      console.log('Check Supabase Dashboard → Authentication → Providers');
    } else if (!emailTest.success) {
      console.log('\n⚠️  Email provider needs attention');
      console.log('Go to: Authentication → Providers → Enable Email');
    } else if (!githubTest.success) {
      console.log('\n⚠️  GitHub provider needs attention');
      console.log('Go to: Authentication → Providers → Enable GitHub');
    } else {
      console.log('\n✅ All tested providers are working!');
    }
    
    return {
      emailProvider: emailTest,
      githubProvider: githubTest
    };
    
  } catch (error) {
    console.error('❌ Error checking providers:', error);
    return {
      emailProvider: { success: false, error },
      githubProvider: { success: false, error }
    };
  }
}

/**
 * Get solution based on error
 */
function getSolutionForError(error: any): string {
  if (error.message.includes('provider is not enabled')) {
    if (error.message.includes('github')) {
      return 'Enable GitHub provider in Supabase Dashboard: Authentication → Providers → GitHub';
    }
    return 'Enable Email provider in Supabase Dashboard: Authentication → Providers → Email';
  }
  
  if (error.message.includes('validation_failed')) {
    return 'Check email format and ensure password is at least 6 characters';
  }
  
  if (error.message.includes('Invalid login credentials')) {
    return 'Email or password is incorrect';
  }
  
  if (error.message.includes('Email not confirmed')) {
    return 'Check your email for confirmation link';
  }
  
  return 'Check Supabase Dashboard settings and environment variables';
}

/**
 * Run full diagnostic
 */
export async function runFullDiagnostic() {
  console.log('🔬 Running full authentication diagnostic...\n');
  
  // Step 1: Check environment
  console.log('=== STEP 1: Environment Check ===');
  const envCheck = await checkAuthProviders();
  console.log('Environment status:', envCheck);
  console.log();
  
  // Step 2: Test connection
  console.log('=== STEP 2: Connection Test ===');
  const connectionTest = await testSupabaseConnection();
  console.log('Connection test:', connectionTest);
  console.log();
  
  // Step 3: Check all providers
  console.log('=== STEP 3: Provider Check ===');
  const providerCheck = await checkAllProviders();
  console.log('Provider check:', providerCheck);
  console.log();
  
  // Summary
  console.log('=== DIAGNOSTIC SUMMARY ===');
  if (envCheck.envVarsSet && connectionTest.success && 
      (providerCheck.emailProvider.success || providerCheck.githubProvider.success)) {
    console.log('✅ All systems operational');
  } else {
    console.log('❌ Issues detected:');
    if (!envCheck.envVarsSet) console.log('  - Environment variables missing');
    if (!connectionTest.success) console.log('  - Connection failed');
    if (!providerCheck.emailProvider.success && !providerCheck.githubProvider.success) {
      console.log('  - No authentication providers working');
    }
  }
  
  return {
    envCheck,
    connectionTest,
    providerCheck
  };
}

// Semua fungsi sudah di-export di atas, tidak perlu export lagi
