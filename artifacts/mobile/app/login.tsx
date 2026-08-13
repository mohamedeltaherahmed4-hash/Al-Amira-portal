import React, { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { ClinicLogo, Field, Notice, Page, PrimaryButton } from '@/components/ClinicUI';
import { useColors } from '@/hooks/useColors';

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  async function submit() {
    if (!phone.trim() || !password) return setError('أدخلي رقم الهاتف وكلمة المرور.');
    setLoading(true); setError(null);
    try { await login(phone, password); router.replace('/'); } catch (caught) { setError(caught instanceof Error ? caught.message : 'تعذر تسجيل الدخول.'); }
    finally { setLoading(false); }
  }
  return <Page><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.container, { paddingTop: Math.max(insets.top, Platform.OS === 'web' ? 67 : 20), paddingBottom: Math.max(insets.bottom, 22) }]}><View style={styles.top}><Text onPress={() => router.back()} style={[styles.back, { color: colors.primary }]}>رجوع</Text><ClinicLogo compact /></View><View style={styles.intro}><Text style={[styles.title, { color: colors.foreground }]}>أهلًا بعودتك</Text><Text style={[styles.subtitle, { color: colors.mutedForeground }]}>سجلي الدخول لمتابعة رحلتك الصحية مع عيادات الأميرة.</Text></View>{error ? <Notice message={error} /> : null}<Field label="رقم الهاتف" placeholder="أدخلي رقم الهاتف" value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" testID="login-phone" /><Field label="كلمة المرور" placeholder="أدخلي كلمة المرور" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" testID="login-password" /><PrimaryButton label="تسجيل الدخول" icon="arrow-left" onPress={submit} loading={loading} testID="login-submit" /><View style={styles.footer}><Text style={[styles.footerText, { color: colors.mutedForeground }]}>ليس لديك حساب؟</Text><Text onPress={() => router.push('/register')} style={[styles.footerLink, { color: colors.primary }]}>إنشاء حساب جديد</Text></View></ScrollView></Page>;
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: 22, gap: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { fontSize: 14, fontWeight: '700', writingDirection: 'rtl' },
  intro: { alignItems: 'flex-end', gap: 8, marginTop: 34, marginBottom: 20 },
  title: { fontSize: 30, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl' },
  subtitle: { fontSize: 15, lineHeight: 24, textAlign: 'right', writingDirection: 'rtl' },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
  footerText: { fontSize: 13, writingDirection: 'rtl' },
  footerLink: { fontSize: 13, fontWeight: '700', writingDirection: 'rtl' },
});