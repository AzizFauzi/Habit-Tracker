# Supabase Authentication dengan TypeScript/JavaScript

Repository ini berisi implementasi lengkap sistem autentikasi menggunakan Supabase JS Client untuk aplikasi Next.js/React.

## 📋 Daftar Isi

- [Fitur](#fitur)
- [Instalasi](#instalasi)
- [Konfigurasi](#konfigurasi)
- [Penggunaan](#penggunaan)
- [API Reference](#api-reference)
- [Contoh Penggunaan](#contoh-penggunaan)
- [Error Handling](#error-handling)
- [Troubleshooting](#troubleshooting)

## ✨ Fitur

- ✅ **Signup** dengan email dan password
- ✅ **Login** dengan email dan password  
- ✅ **Logout** user
- ✅ **Get Current User** untuk mendapatkan data user yang sedang login
- ✅ **Error handling** yang komprehensif
- ✅ **Input validation** (email format, password length)
- ✅ **TypeScript support** dengan type safety
- ✅ **Console logging** untuk debugging
- ✅ **Indonesian language** support

## 🚀 Instalasi

### 1. Install Dependencies

Package Supabase sudah terpasang di proyek ini, tapi jika Anda ingin menginstall di proyek baru:

```bash
npm install @supabase/supabase-js
```

### 2. Setup Environment Variables

Buat file `.env.local` di root proyek dan tambahkan:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Cara mendapatkan URL dan Key:**
1. Buka [Supabase Dashboard](https://supabase.com/dashboard)
2. Pilih proyek Anda
3. Buka **Settings** → **API**
4. Copy **Project URL** dan **anon public** key

## ⚙️ Konfigurasi

### Supabase Client Setup

File `src/lib/supabaseClient.ts` sudah dikonfigurasi dengan benar:

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### Supabase Project Settings

Pastikan di Supabase Dashboard:

1. **Authentication** → **Settings** → **Enable email confirmations** (opsional)
2. **Authentication** → **URL Configuration** → **Site URL** diisi dengan domain Anda
3. **Authentication** → **URL Configuration** → **Redirect URLs** tambahkan:
   - `http://localhost:3000/auth/callback` (untuk development)
   - `https://yourdomain.com/auth/callback` (untuk production)

## 📖 Penggunaan

### Import Functions

```typescript
import { 
  signUpWithEmail, 
  signInWithEmail, 
  signOut, 
  getCurrentUser 
} from '../lib/auth';
```

### Basic Usage

```typescript
// Signup
const result = await signUpWithEmail('user@example.com', 'password123');

// Login  
const result = await signInWithEmail('user@example.com', 'password123');

// Logout
const result = await signOut();

// Get current user
const user = await getCurrentUser();
```

## 🔧 API Reference

### `signUpWithEmail(email: string, password: string)`

Mendaftarkan user baru dengan email dan password.

**Parameters:**
- `email`: Email user (harus valid)
- `password`: Password user (minimal 6 karakter)

**Returns:**
```typescript
{
  success: boolean;
  message: string;
  user?: User;
  session?: Session;
  requiresConfirmation?: boolean;
  error?: any;
}
```

**Example:**
```typescript
const result = await signUpWithEmail('test@example.com', 'password123');

if (result.success) {
  if (result.requiresConfirmation) {
    console.log('Cek email untuk konfirmasi');
  } else {
    console.log('User berhasil login otomatis');
  }
} else {
  console.error('Error:', result.message);
}
```

### `signInWithEmail(email: string, password: string)`

Login user dengan email dan password.

**Parameters:**
- `email`: Email user
- `password`: Password user

**Returns:**
```typescript
{
  success: boolean;
  message: string;
  user?: User;
  session?: Session;
  error?: any;
}
```

### `signOut()`

Logout user yang sedang login.

**Returns:**
```typescript
{
  success: boolean;
  message: string;
  error?: any;
}
```

### `getCurrentUser()`

Mendapatkan data user yang sedang login.

**Returns:**
- `User` object jika ada user yang login
- `null` jika tidak ada user yang login

## 💡 Contoh Penggunaan

### 1. Component React dengan State

```typescript
import React, { useState } from 'react';
import { signUpWithEmail, signInWithEmail } from '../lib/auth';

function AuthForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    const result = await signUpWithEmail(email, password);
    
    if (result.success) {
      setMessage(result.message);
    } else {
      setMessage(`Error: ${result.message}`);
    }
    
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSignup}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Loading...' : 'Sign Up'}
      </button>
      {message && <p>{message}</p>}
    </form>
  );
}
```

### 2. Hook Custom untuk Auth

```typescript
import { useState, useEffect } from 'react';
import { getCurrentUser, signOut } from '../lib/auth';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const user = await getCurrentUser();
    setUser(user);
    setLoading(false);
  };

  const logout = async () => {
    await signOut();
    setUser(null);
  };

  return { user, loading, logout, checkUser };
}
```

### 3. Protected Route Component

```typescript
import { useAuth } from '../hooks/useAuth';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <div>Silakan login terlebih dahulu</div>;
  }

  return <>{children}</>;
}
```

## ⚠️ Error Handling

Sistem ini menangani berbagai jenis error:

### Common Errors

1. **Email/Password kosong**
   - Message: "Email dan password harus diisi"

2. **Password terlalu pendek**
   - Message: "Password minimal 6 karakter"

3. **Format email tidak valid**
   - Message: "Format email tidak valid"

4. **Email sudah terdaftar**
   - Message: "Email sudah terdaftar. Silakan login atau gunakan email lain."

5. **Kredensial login salah**
   - Message: "Email atau password salah."

6. **Email belum dikonfirmasi**
   - Message: "Email belum dikonfirmasi. Silakan cek email Anda."

### Error Response Format

```typescript
{
  success: false,
  message: string,        // Pesan error dalam bahasa Indonesia
  error: any             // Error object asli dari Supabase
}
```

## 🔍 Testing

### Run Examples

File `src/examples/auth-example.ts` berisi berbagai contoh penggunaan:

```typescript
import { contohFlowLengkap, contohErrorHandling } from '../examples/auth-example';

// Test flow lengkap
await contohFlowLengkap();

// Test error handling
await contohErrorHandling();
```

### Manual Testing

```typescript
// Test signup
const result = await signUpWithEmail('test@example.com', 'password123');
console.log(result);

// Test login
const loginResult = await signInWithEmail('test@example.com', 'password123');
console.log(loginResult);

// Test get current user
const user = await getCurrentUser();
console.log(user);
```

## 🐛 Troubleshooting

### Common Issues

1. **"Missing environment variables"**
   - Pastikan file `.env.local` ada dan berisi URL dan key yang benar
   - Restart development server setelah menambah environment variables

2. **"Invalid API key"**
   - Cek apakah anon key sudah benar
   - Pastikan proyek Supabase aktif

3. **"Email confirmation required"**
   - Cek folder spam/junk
   - Pastikan email address benar
   - Cek Supabase Dashboard → Authentication → Users

4. **"User already registered"**
   - Gunakan email lain untuk testing
   - Atau hapus user dari Supabase Dashboard

### Debug Mode

Aktifkan console logging untuk debugging:

```typescript
// Semua fungsi sudah include console.log
// Buka browser console untuk melihat log detail
```

## 📚 Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Auth Guide](https://supabase.com/docs/guides/auth)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)

## 🤝 Contributing

Jika ada bug atau improvement, silakan buat issue atau pull request.

## 📄 License

MIT License - silakan gunakan kode ini untuk proyek personal atau komersial.

---

**Happy Coding! 🚀**
