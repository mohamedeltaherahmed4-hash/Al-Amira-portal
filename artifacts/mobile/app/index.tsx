import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Linking,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { ClinicLogo, EmptyState, IconButton, LoadingState, Notice, Page, PrimaryButton, SectionTitle, StatusPill } from '@/components/ClinicUI';
import { ApiRecord, apiRequest, appointmentStatus, idOf, listFrom, valueOf } from '@/lib/api';
import { useColors } from '@/hooks/useColors';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { Field } from '@/components/ClinicUI';

type ViewName = 'home' | 'appointments' | 'booking' | 'services' | 'history' | 'profile' | 'detail' | 'review';
type DataState = { services: ApiRecord[]; appointments: ApiRecord[]; history: ApiRecord[]; reviews: ApiRecord[] };

const emptyData: DataState = { services: [], appointments: [], history: [], reviews: [] };

function Landing() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Page>
      <ScrollView contentContainerStyle={[styles.landing, { paddingTop: Math.max(insets.top, Platform.OS === 'web' ? 67 : 22), paddingBottom: Math.max(insets.bottom, 24) }]}>
        <View style={styles.landingTop}><View /><Pressable onPress={() => router.push('/admin-login')}><Text style={[styles.smallLink, { color: colors.primary }]}>دخول الإدارة</Text></Pressable></View>
        <View style={styles.brandBlock}><ClinicLogo /><Text style={[styles.kicker, { color: colors.primary }]}>رعاية تبدأ بخطوة</Text><Text style={[styles.brandTitle, { color: colors.foreground }]}>عيادات الأميرة</Text><Text style={[styles.brandSubtitle, { color: colors.mutedForeground }]}>للعلاج الطبيعي والتأهيل والتغذية العلاجية</Text><Text style={[styles.doctorName, { color: colors.accentForeground }]}>د. أميرة مختار محمد</Text></View>
        <View style={[styles.welcomeCard, { backgroundColor: colors.primary }]}><Feather name="heart" size={25} color={colors.primaryForeground} /><Text style={[styles.welcomeTitle, { color: colors.primaryForeground }]}>بوابتك الصحية في مكان واحد</Text><Text style={[styles.welcomeText, { color: '#DCECF8' }]}>تابعي مواعيدك، احجزي زيارتك القادمة، واحتفظي بمعلوماتك الطبية بأمان.</Text></View>
        <View style={styles.roleBlock}><Text style={[styles.roleTitle, { color: colors.foreground }]}>كيف تودين المتابعة؟</Text><PrimaryButton label="الدخول كـمريضة" icon="arrow-left" onPress={() => router.push('/login')} /><PrimaryButton label="إنشاء حساب مريضة جديد" icon="user-plus" variant="secondary" onPress={() => router.push('/register')} /></View>
        <View style={styles.contactLine}><Feather name="shield" size={16} color={colors.mutedForeground} /><Text style={[styles.contactText, { color: colors.mutedForeground }]}>بياناتك تُحفظ على جهازك بشكل آمن</Text></View>
      </ScrollView>
    </Page>
  );
}

function formatDate(record: ApiRecord) {
  return valueOf(record, ['date', 'appointment_date']) ?? 'التاريخ غير متاح';
}

function formatTime(record: ApiRecord) {
  return valueOf(record, ['time', 'appointment_time']) ?? 'الوقت غير متاح';
}

function appointmentTitle(record: ApiRecord) {
  return valueOf(record, ['service', 'service_name', 'name']) ?? 'موعد علاجي';
}

function sameId(a: ApiRecord, b: ApiRecord) {
  const first = idOf(a);
  const second = idOf(b);
  return Boolean(first && second && first === second);
}

function Dashboard({ onNavigate, onRefresh, refreshing, data, error, patientName }: { onNavigate: (view: ViewName, appointment?: ApiRecord) => void; onRefresh: () => void; refreshing: boolean; data: DataState; error: string | null; patientName: string; }) {
  const colors = useColors();
  const nextAppointment = data.appointments.find((item) => appointmentStatus(item) !== 'cancelled' && appointmentStatus(item) !== 'completed') ?? data.appointments[0];
  return (
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}>
      <View style={styles.greeting}><View><Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>مرحبًا بعودتك</Text><Text style={[styles.greetingName, { color: colors.foreground }]}>{patientName || 'مريضتنا العزيزة'}</Text></View><ClinicLogo compact /></View>
      <View style={[styles.heroCard, { backgroundColor: colors.primary }]}><View style={styles.heroCopy}><Text style={[styles.heroEyebrow, { color: '#B9E4EC' }]}>رعايتك أقرب</Text><Text style={[styles.heroTitle, { color: colors.primaryForeground }]}>خطوتك القادمة نحو صحة أفضل</Text><Text style={[styles.heroBody, { color: '#DCECF8' }]}>نحن معك في كل مرحلة من رحلة العلاج والتأهيل.</Text></View><Feather name="activity" size={64} color="#5EC1CA" style={styles.heroIcon} /></View>
      {error ? <Notice message={error} /> : null}
      <SectionTitle title="الوصول السريع" />
      <View style={styles.quickGrid}>{[
        ['calendar', 'حجز موعد', 'booking'],
        ['clock', 'مواعيدي', 'appointments'],
        ['heart', 'الخدمات', 'services'],
        ['file-text', 'السجل الطبي', 'history'],
      ].map(([icon, label, view]) => <Pressable key={view} onPress={() => onNavigate(view as ViewName)} style={({ pressed }) => [styles.quickCard, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.75 : 1 }]}><View style={[styles.quickIcon, { backgroundColor: colors.secondary }]}><Feather name={icon as keyof typeof Feather.glyphMap} size={21} color={colors.primary} /></View><Text style={[styles.quickLabel, { color: colors.foreground }]}>{label}</Text></Pressable>)}</View>
      <SectionTitle title="موعدك القادم" action={nextAppointment ? 'كل المواعيد' : undefined} onAction={() => onNavigate('appointments')} />
      <View style={[styles.appointmentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>{nextAppointment ? <Pressable onPress={() => onNavigate('detail', nextAppointment)}><View style={styles.cardTop}><StatusPill status={appointmentStatus(nextAppointment)} /><Text style={[styles.cardService, { color: colors.foreground }]}>{appointmentTitle(nextAppointment)}</Text></View><View style={styles.metaRow}><Text style={[styles.metaValue, { color: colors.foreground }]}>{formatDate(nextAppointment)}</Text><Feather name="calendar" size={16} color={colors.primary} /><Text style={[styles.metaValue, { color: colors.foreground }]}>{formatTime(nextAppointment)}</Text><Feather name="clock" size={16} color={colors.primary} /></View></Pressable> : <EmptyState icon="calendar" title="لا توجد مواعيد بعد" description="ابدئي بحجز موعدك الأول من العيادة." />}</View>
      <SectionTitle title="تواصلي مع العيادة" />
      <ContactCard />
    </ScrollView>
  );
}

function ContactCard() {
  const colors = useColors();
  const clinicPhone: string | null = null;
  return <View style={[styles.contactCard, { backgroundColor: colors.secondary, borderColor: colors.border }]}><View style={styles.contactCopy}><Text style={[styles.contactTitle, { color: colors.foreground }]}>نحن هنا لمساعدتك</Text><Text style={[styles.contactText, { color: colors.mutedForeground }]}>رقم الهاتف وواتساب سيظهران هنا عند إتاحتهما من بيانات العيادة.</Text><View style={styles.contactActions}><Pressable disabled={!clinicPhone} onPress={() => clinicPhone && Linking.openURL(`tel:${clinicPhone}`)} style={[styles.contactAction, { backgroundColor: colors.card, opacity: clinicPhone ? 1 : 0.55 }]}><Feather name="phone" size={15} color={colors.primary} /><Text style={[styles.contactActionText, { color: colors.primary }]}>اتصال</Text></Pressable><Pressable disabled={!clinicPhone} onPress={() => clinicPhone && Linking.openURL(`https://wa.me/${clinicPhone}`)} style={[styles.contactAction, { backgroundColor: colors.card, opacity: clinicPhone ? 1 : 0.55 }]}><Feather name="message-circle" size={15} color={colors.primary} /><Text style={[styles.contactActionText, { color: colors.primary }]}>واتساب</Text></Pressable></View></View><View style={[styles.contactIcon, { backgroundColor: colors.card }]}><Feather name="phone" size={19} color={colors.primary} /></View></View>;
}

function AppointmentsView({ appointments, onSelect, onBook, error, onRetry }: { appointments: ApiRecord[]; onSelect: (appointment: ApiRecord) => void; onBook: () => void; error: string | null; onRetry: () => void }) {
  const colors = useColors();
  return <ScrollView contentContainerStyle={styles.content}>{error ? <Notice message={error} /> : null}{appointments.length ? appointments.map((item, index) => <Pressable key={`${idOf(item) ?? 'appointment'}-${index}`} onPress={() => onSelect(item)} style={({ pressed }) => [styles.listCard, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.78 : 1 }]}><View style={styles.cardTop}><StatusPill status={appointmentStatus(item)} /><Text style={[styles.cardService, { color: colors.foreground }]}>{appointmentTitle(item)}</Text></View><View style={styles.metaRow}><Text style={[styles.metaValue, { color: colors.foreground }]}>{formatDate(item)}</Text><Feather name="calendar" size={16} color={colors.primary} /><Text style={[styles.metaValue, { color: colors.foreground }]}>{formatTime(item)}</Text><Feather name="clock" size={16} color={colors.primary} /></View></Pressable>) : <EmptyState icon="calendar" title="لا توجد مواعيد مسجلة" description="ستظهر مواعيدك هنا بعد الحجز من خلال العيادة." />}{error ? <PrimaryButton label="إعادة المحاولة" icon="refresh-cw" onPress={onRetry} variant="secondary" /> : null}<PrimaryButton label="حجز موعد جديد" icon="plus" onPress={onBook} style={styles.bottomAction} /></ScrollView>;
}

function ServicesView({ services, loading, error, onRetry, onBook }: { services: ApiRecord[]; loading: boolean; error: string | null; onRetry: () => void; onBook: () => void }) {
  const colors = useColors();
  if (loading) return <LoadingState label="جارٍ جلب خدمات العيادة..." />;
  return <ScrollView contentContainerStyle={styles.content}>{error ? <><Notice message={error} /><PrimaryButton label="إعادة المحاولة" onPress={onRetry} variant="secondary" /></> : services.length ? services.map((item, index) => <View key={`${valueOf(item, ['id', 'service_id']) ?? 'service'}-${index}`} style={[styles.serviceCard, { backgroundColor: colors.card, borderColor: colors.border }]}><View style={[styles.serviceIcon, { backgroundColor: colors.secondary }]}><Feather name="heart" size={20} color={colors.primary} /></View><View style={styles.serviceCopy}><Text style={[styles.serviceName, { color: colors.foreground }]}>{valueOf(item, ['name', 'service', 'title']) ?? 'خدمة من العيادة'}</Text>{valueOf(item, ['description', 'details']) ? <Text style={[styles.serviceDescription, { color: colors.mutedForeground }]}>{valueOf(item, ['description', 'details'])}</Text> : null}</View></View>) : <EmptyState icon="heart" title="لا توجد خدمات متاحة حاليًا" description="لم تُرجع العيادة خدمات من الواجهة الحالية." />}{services.length ? <PrimaryButton label="اختيار خدمة وحجز موعد" icon="arrow-left" onPress={onBook} style={styles.bottomAction} /> : null}</ScrollView>;
}

function HistoryView({ history, loading, error, onRetry }: { history: ApiRecord[]; loading: boolean; error: string | null; onRetry: () => void }) {
  const colors = useColors();
  if (loading) return <LoadingState label="جارٍ جلب السجل الطبي..." />;
  return <ScrollView contentContainerStyle={styles.content}>{error ? <><Notice message={error} /><PrimaryButton label="إعادة المحاولة" onPress={onRetry} variant="secondary" /></> : history.length ? history.map((item, index) => <View key={index} style={[styles.historyCard, { backgroundColor: colors.card, borderColor: colors.border }]}><Feather name="file-text" size={20} color={colors.primary} /><View style={styles.historyCopy}>{Object.entries(item).filter(([, value]) => value !== null && value !== undefined && String(value).trim()).map(([key, value]) => <View key={key} style={styles.historyRow}><Text style={[styles.historyValue, { color: colors.foreground }]}>{String(value)}</Text><Text style={[styles.historyKey, { color: colors.mutedForeground }]}>{key}</Text></View>)}</View></View>) : <EmptyState icon="file-text" title="لا يوجد سجل طبي" description="لا توجد سجلات طبية مُرسلة من العيادة لهذا الحساب." />}</ScrollView>;
}

function ProfileView({ patient, onLogout }: { patient: ApiRecord; onLogout: () => void }) {
  const colors = useColors();
  const fields = [['name', 'الاسم'], ['phone', 'رقم الهاتف'], ['email', 'البريد الإلكتروني']];
  return <ScrollView contentContainerStyle={styles.content}><View style={[styles.profileHero, { backgroundColor: colors.secondary }]}><View style={[styles.avatar, { backgroundColor: colors.primary }]}><Text style={[styles.avatarText, { color: colors.primaryForeground }]}>{(valueOf(patient, ['name']) ?? 'م').slice(0, 1)}</Text></View><Text style={[styles.profileName, { color: colors.foreground }]}>{valueOf(patient, ['name']) ?? 'بيانات المريضة'}</Text><Text style={[styles.profileSub, { color: colors.mutedForeground }]}>مريضة لدى عيادات الأميرة</Text></View><View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>{fields.map(([key, label]) => <View key={key} style={styles.profileRow}><Text style={[styles.profileValue, { color: colors.foreground }]}>{valueOf(patient, [key]) ?? 'غير متاح'}</Text><Text style={[styles.profileLabel, { color: colors.mutedForeground }]}>{label}</Text></View>)}</View><ContactCard /><PrimaryButton label="تسجيل الخروج" icon="log-out" variant="secondary" onPress={onLogout} style={styles.bottomAction} /></ScrollView>;
}

function BookingView({ services, onBack, onBooked }: { services: ApiRecord[]; onBack: () => void; onBooked: () => void }) {
  const colors = useColors();
  const { session } = useAuth();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [service, setService] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const serviceNames = useMemo(() => services.map((item) => valueOf(item, ['name', 'service', 'title'])).filter((item): item is string => Boolean(item)), [services]);
  async function submit() {
    if (!date.trim() || !time.trim() || !service.trim()) return setError('أكملي التاريخ والوقت واختاري الخدمة قبل الإرسال.');
    if (!session?.patientId) return setError('انتهت جلسة المريضة. سجلي الدخول مرة أخرى.');
    setSaving(true); setError(null);
    try {
      await apiRequest('create_appointment', { method: 'POST', body: { patient_id: session.patientId, date: date.trim(), time: time.trim(), service: service.trim(), notes: notes.trim() } });
      onBooked();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'تعذر إنشاء الموعد.');
    } finally { setSaving(false); }
  }
  return <KeyboardAwareScrollViewCompat contentContainerStyle={styles.formContent}><View style={styles.formHeader}><IconButton icon="arrow-right" label="العودة" onPress={onBack} /><View><Text style={[styles.formTitle, { color: colors.foreground }]}>حجز موعد جديد</Text><Text style={[styles.formSub, { color: colors.mutedForeground }]}>أرسلي طلب الزيارة إلى العيادة</Text></View></View>{error ? <Notice message={error} /> : null}<Field label="التاريخ" placeholder="مثال: 2026-08-20" value={date} onChangeText={setDate} testID="appointment-date" /><Field label="الوقت" placeholder="مثال: 17:00" value={time} onChangeText={setTime} testID="appointment-time" /><Text style={[styles.label, { color: colors.foreground }]}>الخدمة</Text><View style={styles.serviceOptions}>{serviceNames.length ? serviceNames.map((name) => <Pressable key={name} onPress={() => setService(name)} style={[styles.serviceOption, { borderColor: service === name ? colors.primary : colors.border, backgroundColor: service === name ? colors.secondary : colors.card }]}><Text style={[styles.optionText, { color: service === name ? colors.primary : colors.foreground }]}>{name}</Text></Pressable>) : <Notice message="لا توجد خدمات متاحة للاختيار من الواجهة الحالية." tone="info" />}</View><Field label="ملاحظات (اختياري)" placeholder="اكتبي أي ملاحظات مهمة للعيادة" value={notes} onChangeText={setNotes} multiline numberOfLines={4} style={styles.notesInput} /><PrimaryButton label="إرسال طلب الحجز" icon="send" onPress={submit} loading={saving} disabled={!serviceNames.length} /></KeyboardAwareScrollViewCompat>;
}

function AppointmentDetail({ appointment, onBack, onReview }: { appointment: ApiRecord; onBack: () => void; onReview: () => void }) {
  const colors = useColors();
  const status = appointmentStatus(appointment);
  const canReview = status === 'completed';
  return <ScrollView contentContainerStyle={styles.content}><View style={styles.formHeader}><IconButton icon="arrow-right" label="العودة" onPress={onBack} /><Text style={[styles.formTitle, { color: colors.foreground }]}>تفاصيل الموعد</Text></View><View style={[styles.detailHero, { backgroundColor: colors.primary }]}><Feather name="calendar" size={27} color={colors.primaryForeground} /><Text style={[styles.detailTitle, { color: colors.primaryForeground }]}>{appointmentTitle(appointment)}</Text><StatusPill status={status} /></View><View style={[styles.detailCard, { backgroundColor: colors.card, borderColor: colors.border }]}><DetailRow label="التاريخ" value={formatDate(appointment)} icon="calendar" /><DetailRow label="الوقت" value={formatTime(appointment)} icon="clock" /><DetailRow label="الحالة" value={status ? status : 'غير متاحة'} icon="activity" />{valueOf(appointment, ['notes']) ? <DetailRow label="الملاحظات" value={valueOf(appointment, ['notes']) ?? ''} icon="file-text" /> : null}</View>{canReview ? <PrimaryButton label="تقييم الموعد" icon="star" onPress={onReview} style={styles.bottomAction} /> : null}</ScrollView>;
}

function DetailRow({ label, value, icon }: { label: string; value: string; icon: keyof typeof Feather.glyphMap }) {
  const colors = useColors();
  return <View style={styles.detailRow}><View style={styles.detailLabel}><Feather name={icon} size={16} color={colors.primary} /><Text style={[styles.detailLabelText, { color: colors.mutedForeground }]}>{label}</Text></View><Text style={[styles.detailValue, { color: colors.foreground }]}>{value}</Text></View>;
}

function ReviewView({ appointment, existingReviews, onBack, onSubmitted }: { appointment: ApiRecord; existingReviews: ApiRecord[]; onBack: () => void; onSubmitted: () => void }) {
  const colors = useColors();
  const { session } = useAuth();
  const appointmentId = idOf(appointment);
  const alreadyReviewed = Boolean(appointmentId && existingReviews.some((review) => idOf(review, ['appointment_id', 'appointmentId']) === appointmentId));
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(alreadyReviewed ? 'تم تسجيل تقييم هذا الموعد من قبل.' : null);
  const [saving, setSaving] = useState(false);
  async function submit() {
    if (alreadyReviewed) return;
    if (!appointmentId) return setError('لا يمكن تقييم الموعد لأن رقمه غير موجود في بيانات الخدمة.');
    if (rating < 1 || rating > 5) return setError('اختاري تقييمًا من نجمة واحدة إلى خمس نجوم.');
    if (!session?.patientId) return setError('انتهت جلسة المريضة. سجلي الدخول مرة أخرى.');
    setSaving(true); setError(null);
    try {
      await apiRequest('create_review', { method: 'POST', body: { patient_id: session.patientId, appointment_id: appointmentId, rating, comment: comment.trim() } });
      onSubmitted();
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'تعذر حفظ التقييم.'); }
    finally { setSaving(false); }
  }
  return <KeyboardAwareScrollViewCompat contentContainerStyle={styles.formContent}><View style={styles.formHeader}><IconButton icon="arrow-right" label="العودة" onPress={onBack} /><Text style={[styles.formTitle, { color: colors.foreground }]}>تقييم الموعد</Text></View><Text style={[styles.reviewIntro, { color: colors.mutedForeground }]}>كيف كانت تجربتك مع {appointmentTitle(appointment)}؟</Text>{error ? <Notice message={error} tone={alreadyReviewed ? 'info' : 'error'} /> : null}<View style={styles.stars}>{[1, 2, 3, 4, 5].map((value) => <Pressable key={value} accessibilityLabel={`${value} نجوم`} disabled={alreadyReviewed} onPress={() => setRating(value)}><Feather name={value <= rating ? 'star' : 'star'} size={38} color={value <= rating ? '#E3A52B' : colors.border} /></Pressable>)}</View><Field label="تعليق (اختياري)" placeholder="اكتبي رأيك عن تجربتك" value={comment} onChangeText={setComment} multiline numberOfLines={5} style={styles.notesInput} /><PrimaryButton label="إرسال التقييم" icon="check" onPress={submit} loading={saving} disabled={alreadyReviewed} /></KeyboardAwareScrollViewCompat>;
}

function Portal() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { session, logout } = useAuth();
  const [view, setView] = useState<ViewName>('home');
  const [selected, setSelected] = useState<ApiRecord | null>(null);
  const [data, setData] = useState<DataState>(emptyData);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sectionError, setSectionError] = useState<string | null>(null);

  const load = useCallback(async (quiet = false) => {
    if (!session?.patientId) return;
    quiet ? setRefreshing(true) : setLoading(true);
    setError(null);
    const id = session.patientId;
    const servicesRequest = async () => {
      try {
        return await apiRequest('services');
      } catch {
        return apiRequest('get_services');
      }
    };
    const results = await Promise.allSettled([
      servicesRequest(),
      apiRequest('patient_appointments', { params: { patient_id: id } }),
      apiRequest('medical_history', { params: { patient_id: id } }),
      apiRequest('reviews', { params: { patient_id: id } }),
    ]);
    const [services, appointments, history, reviews] = results;
    const next: DataState = {
      services: services.status === 'fulfilled' ? listFrom(services.value, ['services', 'data']) : [],
      appointments: appointments.status === 'fulfilled' ? listFrom(appointments.value, ['appointments', 'data']) : [],
      history: history.status === 'fulfilled' ? listFrom(history.value, ['history', 'medical_history', 'data']) : [],
      reviews: reviews.status === 'fulfilled' ? listFrom(reviews.value, ['reviews', 'data']) : [],
    };
    setData(next);
    if (results.every((item) => item.status === 'rejected')) setError('تعذر تحميل بيانات الحساب من العيادة حاليًا.');
    quiet ? setRefreshing(false) : setLoading(false);
  }, [session?.patientId]);

  useEffect(() => { load(); }, [load]);

  if (!session) return null;
  const patientName = valueOf(session.patient, ['name']) ?? '';
  const titles: Record<ViewName, string> = { home: 'الرئيسية', appointments: 'مواعيدي', booking: 'حجز موعد', services: 'خدمات العيادة', history: 'السجل الطبي', profile: 'ملفي الشخصي', detail: 'تفاصيل الموعد', review: 'التقييم' };
  const selectView = (next: ViewName, appointment?: ApiRecord) => { setSelected(appointment ?? null); setSectionError(null); setView(next); };
  const afterBooking = () => { Alert.alert('تم إرسال الطلب', 'تم إرسال طلب الموعد إلى العيادة بنجاح.', [{ text: 'حسنًا', onPress: () => { load(true); setView('appointments'); } }]); };
  const afterReview = () => { Alert.alert('شكرًا لك', 'تم حفظ تقييمك للموعد.', [{ text: 'حسنًا', onPress: () => { load(true); setView('detail'); } }]); };
  const onLogout = () => Alert.alert('تسجيل الخروج', 'هل تريدين إنهاء جلسة المريضة على هذا الجهاز؟', [{ text: 'إلغاء', style: 'cancel' }, { text: 'تسجيل الخروج', style: 'destructive', onPress: logout }]);
  if (loading) return <Page><LoadingState label="جارٍ تجهيز بوابتك الصحية..." /></Page>;
  if (view === 'booking') return <Page><BookingView services={data.services} onBack={() => setView('home')} onBooked={afterBooking} /></Page>;
  if (view === 'detail' && selected) return <Page><AppointmentDetail appointment={selected} onBack={() => setView('appointments')} onReview={() => setView('review')} /></Page>;
  if (view === 'review' && selected) return <Page><ReviewView appointment={selected} existingReviews={data.reviews} onBack={() => setView('detail')} onSubmitted={afterReview} /></Page>;
  return <Page><View style={[styles.portalHeader, { paddingTop: Math.max(insets.top, Platform.OS === 'web' ? 67 : 12) }]}><View><Text style={[styles.portalTitle, { color: colors.foreground }]}>{titles[view]}</Text><Text style={[styles.portalSubtitle, { color: colors.mutedForeground }]}>عيادات الأميرة</Text></View><IconButton icon={view === 'profile' ? 'home' : 'user'} label={view === 'profile' ? 'الرئيسية' : 'الملف الشخصي'} onPress={() => setView(view === 'profile' ? 'home' : 'profile')} /></View>{view === 'home' ? <Dashboard onNavigate={selectView} onRefresh={() => load(true)} refreshing={refreshing} data={data} error={error} patientName={patientName} /> : view === 'appointments' ? <AppointmentsView appointments={data.appointments} onSelect={(item) => selectView('detail', item)} onBook={() => setView('booking')} error={error} onRetry={() => load()} /> : view === 'services' ? <ServicesView services={data.services} loading={false} error={error} onRetry={() => load()} onBook={() => setView('booking')} /> : view === 'history' ? <HistoryView history={data.history} loading={false} error={error} onRetry={() => load()} /> : <ProfileView patient={session.patient} onLogout={onLogout} />}{view !== 'profile' ? <BottomNav active={view} onChange={(next) => setView(next)} /> : null}</Page>;
}

function BottomNav({ active, onChange }: { active: ViewName; onChange: (view: ViewName) => void }) {
  const colors = useColors();
  const items: [ViewName, keyof typeof Feather.glyphMap, string][] = [['home', 'home', 'الرئيسية'], ['appointments', 'calendar', 'مواعيدي'], ['services', 'heart', 'الخدمات'], ['history', 'file-text', 'السجل الطبي']];
  return <View style={[styles.bottomNav, { backgroundColor: colors.card, borderColor: colors.border, paddingBottom: Platform.OS === 'web' ? 34 : 10 }]}>{items.map(([name, icon, label]) => <Pressable key={name} onPress={() => onChange(name)} style={styles.navItem}><Feather name={icon} size={20} color={active === name ? colors.primary : colors.mutedForeground} /><Text style={[styles.navLabel, { color: active === name ? colors.primary : colors.mutedForeground }]}>{label}</Text></Pressable>)}</View>;
}

export default function Index() {
  const { session, ready } = useAuth();
  if (!ready) return <Page><LoadingState /></Page>;
  return session ? <Portal /> : <Landing />;
}

const styles = StyleSheet.create({
  landing: { flexGrow: 1, paddingHorizontal: 22, gap: 22 },
  landingTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  smallLink: { fontSize: 13, fontWeight: '700', writingDirection: 'rtl' },
  brandBlock: { alignItems: 'flex-end', gap: 6 },
  kicker: { fontSize: 14, fontWeight: '700', marginTop: 9, writingDirection: 'rtl' },
  brandTitle: { fontSize: 36, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl' },
  brandSubtitle: { fontSize: 16, lineHeight: 25, textAlign: 'right', writingDirection: 'rtl' },
  doctorName: { fontSize: 14, fontWeight: '700', writingDirection: 'rtl' },
  welcomeCard: { borderRadius: 26, padding: 22, gap: 8, minHeight: 160 },
  welcomeTitle: { fontSize: 22, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl' },
  welcomeText: { fontSize: 15, lineHeight: 24, textAlign: 'right', writingDirection: 'rtl' },
  roleBlock: { gap: 12 },
  roleTitle: { fontSize: 19, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl', marginBottom: 2 },
  contactLine: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 7, marginTop: 'auto' },
  contactText: { fontSize: 12, textAlign: 'right', writingDirection: 'rtl' },
  content: { paddingHorizontal: 18, paddingTop: 7, paddingBottom: 110, gap: 16 },
  greeting: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  eyebrow: { fontSize: 13, textAlign: 'right', writingDirection: 'rtl' },
  greetingName: { fontSize: 23, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl', marginTop: 3 },
  heroCard: { minHeight: 160, borderRadius: 25, padding: 22, overflow: 'hidden', flexDirection: 'row', alignItems: 'center' },
  heroCopy: { flex: 1, gap: 7, alignItems: 'flex-end' },
  heroEyebrow: { fontSize: 13, fontWeight: '700', writingDirection: 'rtl' },
  heroTitle: { fontSize: 21, fontWeight: '800', lineHeight: 29, textAlign: 'right', writingDirection: 'rtl' },
  heroBody: { fontSize: 13, lineHeight: 20, textAlign: 'right', writingDirection: 'rtl' },
  heroIcon: { transform: [{ rotate: '-14deg' }], marginLeft: -5, opacity: 0.8 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quickCard: { width: '48%', minHeight: 104, borderRadius: 19, borderWidth: 1, padding: 13, gap: 8, alignItems: 'flex-end' },
  quickIcon: { width: 37, height: 37, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  quickLabel: { fontSize: 14, fontWeight: '700', writingDirection: 'rtl' },
  appointmentCard: { borderWidth: 1, borderRadius: 20, padding: 16, minHeight: 104 },
  listCard: { borderWidth: 1, borderRadius: 19, padding: 16, gap: 14 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  cardService: { flex: 1, fontSize: 16, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl' },
  metaRow: { flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'flex-start', flexWrap: 'wrap' },
  metaValue: { fontSize: 13, fontWeight: '600', writingDirection: 'rtl' },
  contactCard: { borderWidth: 1, borderRadius: 19, padding: 15, flexDirection: 'row', gap: 12, alignItems: 'center' },
  contactIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  contactCopy: { flex: 1, gap: 4, alignItems: 'flex-end' },
  contactTitle: { fontSize: 15, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl' },
  contactActions: { flexDirection: 'row', gap: 8, marginTop: 6 },
  contactAction: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 5 },
  contactActionText: { fontSize: 12, fontWeight: '700', writingDirection: 'rtl' },
  serviceCard: { borderWidth: 1, borderRadius: 19, padding: 16, flexDirection: 'row', gap: 12, alignItems: 'center' },
  serviceIcon: { width: 44, height: 44, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  serviceCopy: { flex: 1, alignItems: 'flex-end', gap: 4 },
  serviceName: { fontSize: 16, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl' },
  serviceDescription: { fontSize: 13, lineHeight: 20, textAlign: 'right', writingDirection: 'rtl' },
  bottomAction: { marginTop: 4 },
  profileHero: { borderRadius: 24, alignItems: 'center', padding: 24, gap: 8 },
  avatar: { width: 74, height: 74, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: 3 },
  avatarText: { fontSize: 30, fontWeight: '800' },
  profileName: { fontSize: 21, fontWeight: '800', writingDirection: 'rtl' },
  profileSub: { fontSize: 13, writingDirection: 'rtl' },
  profileCard: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 16 },
  profileRow: { minHeight: 58, borderBottomWidth: 1, borderBottomColor: '#E6EEF3', alignItems: 'center', justifyContent: 'space-between', flexDirection: 'row', gap: 10 },
  profileLabel: { fontSize: 13, writingDirection: 'rtl' },
  profileValue: { flex: 1, fontSize: 14, fontWeight: '700', textAlign: 'right', writingDirection: 'rtl' },
  portalHeader: { paddingHorizontal: 18, paddingBottom: 9, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  portalTitle: { fontSize: 24, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl' },
  portalSubtitle: { fontSize: 12, textAlign: 'right', writingDirection: 'rtl', marginTop: 2 },
  bottomNav: { position: 'absolute', left: 10, right: 10, bottom: 8, borderWidth: 1, borderRadius: 21, minHeight: 66, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingTop: 9, elevation: 5 },
  navItem: { alignItems: 'center', gap: 4, minWidth: 64 },
  navLabel: { fontSize: 10, fontWeight: '700', writingDirection: 'rtl' },
  formContent: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 30, gap: 12 },
  formHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 9 },
  formTitle: { flex: 1, fontSize: 24, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl' },
  formSub: { fontSize: 13, textAlign: 'right', writingDirection: 'rtl', marginTop: 3 },
  serviceOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 5 },
  serviceOption: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 13, paddingVertical: 11 },
  optionText: { fontSize: 14, fontWeight: '700', writingDirection: 'rtl' },
  notesInput: { minHeight: 100, textAlignVertical: 'top', paddingTop: 15 },
  detailHero: { borderRadius: 24, padding: 22, gap: 10, alignItems: 'flex-end' },
  detailTitle: { fontSize: 23, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl' },
  detailCard: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 16 },
  detailRow: { minHeight: 61, borderBottomWidth: 1, borderBottomColor: '#E6EEF3', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  detailLabel: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  detailLabelText: { fontSize: 13, writingDirection: 'rtl' },
  detailValue: { flex: 1, fontSize: 14, fontWeight: '700', textAlign: 'right', writingDirection: 'rtl' },
  reviewIntro: { fontSize: 15, lineHeight: 24, textAlign: 'right', writingDirection: 'rtl' },
  stars: { flexDirection: 'row-reverse', justifyContent: 'center', gap: 12, paddingVertical: 18 },
  historyCard: { borderWidth: 1, borderRadius: 19, padding: 16, flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  label: { fontSize: 14, fontWeight: '700', textAlign: 'right', writingDirection: 'rtl', marginBottom: 2 },
  historyCopy: { flex: 1, gap: 10 },
  historyRow: { flexDirection: 'row', gap: 8, justifyContent: 'space-between' },
  historyKey: { fontSize: 12, writingDirection: 'rtl' },
  historyValue: { flex: 1, fontSize: 13, fontWeight: '700', textAlign: 'right', writingDirection: 'rtl' },
});