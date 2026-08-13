import React, { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { ClinicLogo, Field, Notice, Page, PrimaryButton } from '@/components/ClinicUI';
import { useColors } from '@/hooks/useColors';

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  async function submit() {
    if (!form.name.trim() || !form.phone.trim() || !form.email.trim() || !form.password) return setError('أكملي جميع البيانات المطلوبة.');
    setLoading(true); setError(null);
    try { await register(form); router.replace('/login'); } catch (caught) { setError(caught instanceof Error ? caught.message : 'تعذر إنشاء الحساب.'); }
    finally { setLoading(false); }
  }
  return <Page><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.container, { paddingTop: Math.max(insets.top, Platform.OS === 'web' ? 67 : 20), paddingBottom: Math.max(insets.bottom, 22) }]}><View style={styles.top}><Text onPress={() => router.back()} style={[styles.back, { color: colors.primary }]}>رجوع</Text><ClinicLogo compact /></View><View style={styles.intro}><Text style={[styles.title, { color: colors.foreground }]}>حساب مريض جديد</Text><Text style={[styles.subtitle, { color: colors.mutedForeground }]}>بياناتك تساعدنا على تنظيم رعايتك ومواعيدك.</Text></View>{error ? <Notice message={error} /> : null}<Field label="الاسم الكامل" placeholder="أدخلي الاسم الكامل" value={form.name} onChangeText={(value) => update('name', value)} testID="register-name" /><Field label="رقم الهاتف" placeholder="أدخلي رقم الهاتف" value={form.phone} onChangeText={(value) => update('phone', value)} keyboardType="phone-pad" testID="register-phone" /><Field label="البريد الإلكتروني" placeholder="name@example.com" value={form.email} onChangeText={(value) => update('email', value)} keyboardType="email-address" autoCapitalize="none" testID="register-email" /><Field label="كلمة المرور" placeholder="اختاري كلمة مرور" value={form.password} onChangeText={(value) => update('password', value)} secureTextEntry testID="register-password" /><PrimaryButton label="إنشاء الحساب" icon="user-plus" onPress={submit} loading={loading} testID="register-submit" /><View style={styles.footer}><Text style={[styles.footerText, { color: colors.mutedForeground }]}>لديك حساب بالفعل؟</Text><Text onPress={() => router.push('/login')} style={[styles.footerLink, { color: colors.primary }]}>تسجيل الدخول</Text></View></ScrollView></Page>;
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: 22, gap: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { fontSize: 14, fontWeight: '700', writingDirection: 'rtl' },
  intro: { alignItems: 'flex-end', gap: 8, marginTop: 30, marginBottom: 15 },
  title: { fontSize: 30, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl' },
  subtitle: { fontSize: 15, lineHeight: 24, textAlign: 'right', writingDirection: 'rtl' },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
  footerText: { fontSize: 13, writingDirection: 'rtl' },
  footerLink: { fontSize: 13, fontWeight: '700', writingDirection: 'rtl' },
});