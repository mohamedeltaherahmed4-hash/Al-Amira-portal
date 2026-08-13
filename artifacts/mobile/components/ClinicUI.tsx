import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { AppointmentStatus } from '@/lib/api';

export function ClinicLogo({ compact = false }: { compact?: boolean }) {
  const colors = useColors();
  return (
    <View style={[styles.logo, { backgroundColor: colors.secondary }, compact && styles.logoCompact]}>
      <Image source={require('../assets/images/icon.png')} style={compact ? styles.logoImageCompact : styles.logoImage} />
    </View>
  );
}

export function Page({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const colors = useColors();
  return <View style={[styles.page, { backgroundColor: colors.background }, style]}>{children}</View>;
}

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  icon,
  style,
  testID,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: keyof typeof Feather.glyphMap;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const colors = useColors();
  const backgroundColor =
    variant === 'primary' ? colors.primary : variant === 'secondary' ? colors.secondary : 'transparent';
  const textColor = variant === 'primary' ? colors.primaryForeground : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      testID={testID}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor, borderColor: colors.border, opacity: disabled ? 0.5 : pressed ? 0.78 : 1 },
        variant === 'ghost' && styles.ghostButton,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={textColor} /> : <>{icon ? <Feather name={icon} size={17} color={textColor} /> : null}<Text style={[styles.buttonText, { color: textColor }]}>{label}</Text></>}
    </Pressable>
  );
}

export function Field({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  const colors = useColors();
  return (
    <View style={styles.fieldWrap}>
      <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
      <TextInput
        {...props}
        placeholderTextColor={colors.mutedForeground}
        style={[styles.input, { backgroundColor: colors.card, borderColor: error ? colors.destructive : colors.input, color: colors.foreground }]}
        textAlign="right"
        selectionColor={colors.primary}
      />
      {error ? <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text> : null}
    </View>
  );
}

export function Notice({ message, tone = 'error' }: { message: string; tone?: 'error' | 'info' | 'success' }) {
  const colors = useColors();
  const color = tone === 'error' ? colors.destructive : tone === 'success' ? colors.primary : colors.accentForeground;
  const backgroundColor = tone === 'error' ? '#FCECEE' : tone === 'success' ? colors.secondary : colors.accent;
  return <View style={[styles.notice, { backgroundColor, borderColor: color }]}><Feather name={tone === 'error' ? 'alert-circle' : 'info'} size={17} color={color} /><Text style={[styles.noticeText, { color }]}>{message}</Text></View>;
}

export function LoadingState({ label = 'جارٍ تحميل البيانات...' }: { label?: string }) {
  const colors = useColors();
  return <View style={styles.centerState}><ActivityIndicator size="small" color={colors.primary} /><Text style={[styles.stateText, { color: colors.mutedForeground }]}>{label}</Text></View>;
}

export function EmptyState({ icon, title, description }: { icon: keyof typeof Feather.glyphMap; title: string; description: string }) {
  const colors = useColors();
  return <View style={styles.emptyState}><View style={[styles.emptyIcon, { backgroundColor: colors.secondary }]}><Feather name={icon} size={24} color={colors.primary} /></View><Text style={[styles.emptyTitle, { color: colors.foreground }]}>{title}</Text><Text style={[styles.stateText, { color: colors.mutedForeground }]}>{description}</Text></View>;
}

export function StatusPill({ status }: { status: AppointmentStatus | null }) {
  const colors = useColors();
  const labels: Record<AppointmentStatus, string> = {
    pending: 'قيد الانتظار',
    confirmed: 'مؤكد',
    waiting: 'في الانتظار',
    arrived: 'تم الوصول',
    in_session: 'داخل الجلسة',
    completed: 'مكتمل',
    no_show: 'لم يحضر',
    cancelled: 'ملغي',
  };
  return <View style={[styles.status, { backgroundColor: status === 'cancelled' || status === 'no_show' ? '#FCECEE' : colors.accent }]}><Text style={[styles.statusText, { color: status === 'cancelled' || status === 'no_show' ? colors.destructive : colors.accentForeground }]}>{status ? labels[status] : 'الحالة غير متاحة'}</Text></View>;
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const colors = useColors();
  return <View style={styles.sectionTitleRow}><Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>{action && onAction ? <Pressable onPress={onAction}><Text style={[styles.link, { color: colors.primary }]}>{action}</Text></Pressable> : null}</View>;
}

export function IconButton({ icon, onPress, label }: { icon: keyof typeof Feather.glyphMap; onPress: () => void; label: string }) {
  const colors = useColors();
  return <Pressable accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.iconButton, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}><Feather name={icon} size={20} color={colors.primary} /></Pressable>;
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  logo: { width: 82, height: 82, borderRadius: 26, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  logoCompact: { width: 46, height: 46, borderRadius: 15 },
  logoImage: { width: 82, height: 82 },
  logoImageCompact: { width: 46, height: 46 },
  button: { minHeight: 52, borderRadius: 16, borderWidth: 1, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  ghostButton: { borderWidth: 0 },
  buttonText: { fontSize: 16, fontWeight: '700', writingDirection: 'rtl' },
  fieldWrap: { gap: 8, marginBottom: 15 },
  label: { fontSize: 14, fontWeight: '700', textAlign: 'right', writingDirection: 'rtl' },
  input: { minHeight: 54, borderWidth: 1, borderRadius: 15, paddingHorizontal: 16, fontSize: 16, writingDirection: 'rtl' },
  errorText: { fontSize: 12, textAlign: 'right', writingDirection: 'rtl' },
  notice: { minHeight: 48, borderWidth: 1, borderRadius: 14, paddingHorizontal: 13, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', gap: 8 },
  noticeText: { flex: 1, fontSize: 13, lineHeight: 20, textAlign: 'right', writingDirection: 'rtl' },
  centerState: { minHeight: 150, justifyContent: 'center', alignItems: 'center', gap: 12 },
  stateText: { fontSize: 14, lineHeight: 22, textAlign: 'center', writingDirection: 'rtl' },
  emptyState: { alignItems: 'center', paddingVertical: 28, paddingHorizontal: 24, gap: 9 },
  emptyIcon: { width: 54, height: 54, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 3 },
  emptyTitle: { fontSize: 17, fontWeight: '800', textAlign: 'center', writingDirection: 'rtl' },
  status: { alignSelf: 'flex-start', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6 },
  statusText: { fontSize: 12, fontWeight: '700', writingDirection: 'rtl' },
  sectionTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 19, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl' },
  link: { fontSize: 13, fontWeight: '700', writingDirection: 'rtl' },
  iconButton: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});