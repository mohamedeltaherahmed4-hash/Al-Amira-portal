import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ClinicLogo, Notice, Page, PrimaryButton } from '@/components/ClinicUI';
import { useColors } from '@/hooks/useColors';

export default function AdminLoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return <Page><ScrollView contentContainerStyle={[styles.container, { paddingTop: Math.max(insets.top, Platform.OS === 'web' ? 67 : 20), paddingBottom: Math.max(insets.bottom, 22) }]}><View style={styles.top}><Text onPress={() => router.back()} style={[styles.back, { color: colors.primary }]}>رجوع</Text><ClinicLogo compact /></View><View style={styles.iconWrap}><ClinicLogo /></View><Text style={[styles.title, { color: colors.foreground }]}>نظام الإدارة</Text><Text style={[styles.subtitle, { color: colors.mutedForeground }]}>هذه المساحة مخصصة لفريق العيادة وتعمل من خلال نظام الإدارة المنفصل.</Text><Notice message="لا يوجد تسجيل دخول إداري داخل بوابة المريض، ولم يتم تغيير نظام الإدارة الحالي." tone="info" /><PrimaryButton label="العودة إلى بوابة المريض" icon="arrow-right" onPress={() => router.replace('/')} /></ScrollView></Page>;
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: 22, gap: 16 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { fontSize: 14, fontWeight: '700', writingDirection: 'rtl' },
  iconWrap: { alignItems: 'center', marginTop: 55 },
  title: { fontSize: 29, fontWeight: '800', textAlign: 'center', writingDirection: 'rtl' },
  subtitle: { fontSize: 15, lineHeight: 25, textAlign: 'center', writingDirection: 'rtl', marginBottom: 6 },
});