import { supabase } from './supabaseClient';

/**
 * Fungsi untuk mendaftarkan user baru dengan email dan password
 * @param email - Email user
 * @param password - Password user (minimal 6 karakter)
 * @returns Promise dengan hasil signup
 */
export async function signUpWithEmail(email: string, password: string) {
  try {
    // Validasi input
    if (!email || !password) {
      throw new Error('Email dan password harus diisi');
    }

    if (password.length < 6) {
      throw new Error('Password minimal 6 karakter');
    }

    // Validasi format email sederhana
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Format email tidak valid');
    }

    // Panggil Supabase auth signup
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    });

    if (error) {
      throw new Error(error.message);
    }

    // Cek apakah user berhasil dibuat
    if (data.user) {
      console.log('✅ Signup berhasil!');
      console.log('User ID:', data.user.id);
      console.log('Email:', data.user.email);
      
      // Tampilkan pesan sukses
      if (data.session) {
        console.log('🎉 User berhasil login otomatis!');
        return {
          success: true,
          message: 'Pendaftaran berhasil! Anda telah login otomatis.',
          user: data.user,
          session: data.session
        };
      } else {
        console.log('📧 Email konfirmasi telah dikirim ke:', email);
        return {
          success: true,
          message: 'Pendaftaran berhasil! Silakan cek email Anda untuk konfirmasi.',
          user: data.user,
          requiresConfirmation: true
        };
      }
    } else {
      throw new Error('Gagal membuat user');
    }

  } catch (error) {
    console.error('❌ Error saat signup:', error);
    
    // Handle error yang umum
    let errorMessage = 'Terjadi kesalahan saat mendaftar';
    
    if (error instanceof Error) {
      if (error.message.includes('User already registered')) {
        errorMessage = 'Email sudah terdaftar. Silakan login atau gunakan email lain.';
      } else if (error.message.includes('Invalid email')) {
        errorMessage = 'Format email tidak valid.';
      } else if (error.message.includes('Password')) {
        errorMessage = error.message;
      } else {
        errorMessage = error.message;
      }
    }

    return {
      success: false,
      message: errorMessage,
      error: error
    };
  }
}

/**
 * Fungsi untuk login dengan email dan password
 * @param email - Email user
 * @param password - Password user
 * @returns Promise dengan hasil login
 */
export async function signInWithEmail(email: string, password: string) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw new Error(error.message);
    }

    if (data.user && data.session) {
      console.log('✅ Login berhasil!');
      console.log('User ID:', data.user.id);
      console.log('Email:', data.user.email);
      
      return {
        success: true,
        message: 'Login berhasil!',
        user: data.user,
        session: data.session
      };
    }

  } catch (error) {
    console.error('❌ Error saat login:', error);
    
    let errorMessage = 'Terjadi kesalahan saat login';
    
    if (error instanceof Error) {
      if (error.message.includes('Invalid login credentials')) {
        errorMessage = 'Email atau password salah.';
      } else if (error.message.includes('Email not confirmed')) {
        errorMessage = 'Email belum dikonfirmasi. Silakan cek email Anda.';
      } else {
        errorMessage = error.message;
      }
    }

    return {
      success: false,
      message: errorMessage,
      error: error
    };
  }
}

/**
 * Fungsi untuk logout
 * @returns Promise dengan hasil logout
 */
export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      throw new Error(error.message);
    }

    console.log('✅ Logout berhasil!');
    return {
      success: true,
      message: 'Logout berhasil!'
    };

  } catch (error) {
    console.error('❌ Error saat logout:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan saat logout',
      error: error
    };
  }
}

/**
 * Fungsi untuk mendapatkan user yang sedang login
 * @returns Promise dengan data user atau null
 */
export async function getCurrentUser() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) {
      throw new Error(error.message);
    }

    return user;
  } catch (error) {
    console.error('❌ Error saat mengambil user:', error);
    return null;
  }
}
