// src/screens/LoginScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { C, Colors, Shadow, Radius } from '../utils/theme';

// ── sub-components ────────────────────────────────────────
function LogoBrand() {
  return (
    <View style={s.brand}>
      <View style={[s.logoBox, Shadow.blue]}>
        <Text style={s.logoLetter}>M</Text>
      </View>
      <Text style={s.appName}>Memo App</Text>
      <Text style={s.tagline}>Sistem Persetujuan Memo Digital</Text>
    </View>
  );
}

function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <View style={s.errorBanner}>
      <Text style={s.errorText}>⚠ {message}</Text>
    </View>
  );
}

function InputField({ label, value, onChangeText, placeholder, secureEntry, onSubmit, rightElement, autoCapitalize }) {
  return (
    <View style={s.fieldWrap}>
      <Text style={s.label}>{label}</Text>
      <View style={s.inputRow}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={C.muted}
          secureTextEntry={secureEntry}
          autoCapitalize={autoCapitalize || 'none'}
          autoCorrect={false}
          onSubmitEditing={onSubmit}
          returnKeyType={onSubmit ? 'done' : 'next'}
          style={[s.input, rightElement && { paddingRight: 48 }]}
        />
        {rightElement && <View style={s.inputRight}>{rightElement}</View>}
      </View>
    </View>
  );
}

function DemoAccounts({ onPick }) {
  const accounts = [
    { username: 'dikri',  password: '12345', name: 'Dikri Syarif H', role: 'Non-Core Dev · IT' },
    { username: 'lo',     password: '12345', name: 'Lo Fit Tjiu',    role: 'Finance Officer · FA' },
    { username: 'shania', password: '12345', name: 'Shania Hartini', role: 'Accounting Lead · FA' },
  ];
  return (
    <View style={s.demo}>
      <Text style={s.demoTitle}>Akun Demo — tap untuk isi otomatis</Text>
      <View style={s.demoList}>
        {accounts.map(a => (
          <TouchableOpacity key={a.username} style={s.demoChip} onPress={() => onPick(a)} activeOpacity={0.7}>
            <View style={s.demoAvatar}>
              <Text style={s.demoAvatarText}>{a.name[0]}</Text>
            </View>
            <View>
              <Text style={s.demoName}>{a.name}</Text>
              <Text style={s.demoRole}>{a.role}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// ── main screen ───────────────────────────────────────────
export default function LoginScreen() {
  const { login } = useAuth();
  const insets    = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setError('Username dan password wajib diisi');
      return;
    }
    setLoading(true);
    setError('');
    await new Promise(r => setTimeout(r, 500));
    const result = login(username, password);
    setLoading(false);
    if (!result.ok) setError(result.error);
  };

  return (
    <KeyboardAvoidingView
      style={s.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[s.scroll, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LogoBrand />

        <View style={[s.card, Shadow.md]}>
          <Text style={s.cardTitle}>Masuk ke Akun Anda</Text>

          <ErrorBanner message={error} />

          <InputField
            label="Username"
            value={username}
            onChangeText={v => { setUsername(v); setError(''); }}
            placeholder="Masukkan username"
          />

          <InputField
            label="Password"
            value={password}
            onChangeText={v => { setPassword(v); setError(''); }}
            placeholder="Masukkan password"
            secureEntry={!showPw}
            onSubmit={handleLogin}
            rightElement={
              <TouchableOpacity onPress={() => setShowPw(v => !v)} style={s.eyeBtn}>
                <Text style={{ fontSize: 17 }}>{showPw ? '🙈' : '👁'}</Text>
              </TouchableOpacity>
            }
          />

          <TouchableOpacity
            style={[s.loginBtn, Shadow.blue, loading && { opacity: 0.75 }]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.88}
          >
            <Text style={s.loginBtnText}>{loading ? 'Memuat...' : 'Masuk'}</Text>
          </TouchableOpacity>
        </View>

        <DemoAccounts onPick={a => { setUsername(a.username); setPassword(a.password); setError(''); }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: 24, flexGrow: 1 },

  brand: { alignItems: 'center', marginBottom: 28 },
  logoBox: {
    width: 68, height: 68, borderRadius: 20,
    backgroundColor: C.primary,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 14,
  },
  logoLetter: { fontSize: 34, fontWeight: '800', color: '#fff', letterSpacing: -1 },
  appName:  { fontSize: 22, fontWeight: '800', color: C.text, letterSpacing: -0.5 },
  tagline:  { fontSize: 13, color: C.muted, marginTop: 4 },

  card: {
    backgroundColor: '#fff', borderRadius: Radius.xl,
    padding: 22, marginBottom: 16,
  },
  cardTitle: { fontSize: 17, fontWeight: '700', color: C.text, marginBottom: 20 },

  errorBanner: {
    backgroundColor: C.redL, borderRadius: Radius.md, padding: 11,
    marginBottom: 16, borderLeftWidth: 3, borderLeftColor: C.red,
  },
  errorText: { fontSize: 13, color: C.red, fontWeight: '500' },

  fieldWrap: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '700', color: C.sub, marginBottom: 7, letterSpacing: 0.3, textTransform: 'uppercase' },
  inputRow: { position: 'relative' },
  input: {
    borderWidth: 1.5, borderColor: C.border, borderRadius: Radius.md,
    paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 14, color: C.text, backgroundColor: '#fff',
  },
  inputRight: { position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' },
  eyeBtn: { padding: 4 },

  loginBtn: {
    backgroundColor: C.primary, borderRadius: Radius.md,
    paddingVertical: 15, alignItems: 'center', marginTop: 6,
  },
  loginBtnText: { color: '#fff', fontSize: 15, fontWeight: '700', letterSpacing: 0.3 },

  demo: {
    backgroundColor: '#fff', borderRadius: Radius.lg,
    padding: 16,
    borderWidth: 1, borderColor: C.border,
  },
  demoTitle: { fontSize: 11, fontWeight: '700', color: C.muted, marginBottom: 12, letterSpacing: 0.5, textTransform: 'uppercase' },
  demoList: { gap: 8 },
  demoChip: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: C.bg, borderRadius: Radius.md, padding: 10,
  },
  demoAvatar: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: C.primaryL, alignItems: 'center', justifyContent: 'center',
  },
  demoAvatarText: { fontSize: 14, fontWeight: '700', color: C.primary },
  demoName: { fontSize: 13, fontWeight: '600', color: C.text },
  demoRole: { fontSize: 11, color: C.muted, marginTop: 1 },
});