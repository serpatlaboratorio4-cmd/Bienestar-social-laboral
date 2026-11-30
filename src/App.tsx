import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ActivityReportsSection } from './components/ActivityReportsSection';
import { BuzonSugerenciasModule } from './components/BuzonSugerenciasModule';
import { ColombiaCalendar3DModule } from './components/ColombiaCalendar3DModule';
import { DashboardHome } from './components/DashboardHome';
import { MobileTabBar } from './components/MobileTabBar';
import { ModuleOneHero } from './components/ModuleOneHero';
import { ModuleTwoManual } from './components/ModuleTwoManual';
import { NavigationTutorialModal } from './components/NavigationTutorialModal';
import { PattyAssistant } from './components/PattyAssistant';
import { ProgramaAnualModule } from './components/ProgramaAnualModule';
import { RegistrationLanding } from './components/RegistrationLanding';
import { RewardsMetricsSection } from './components/RewardsMetricsSection';
import { useSerpatToast } from './components/SerpatToast';
import { SidebarNav } from './components/SidebarNav';
import { TopNav } from './components/TopNav';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './firebase';
import {
  ADMIN_EMAIL,
  DEFAULT_REWARDS,
  SERPAT_LOGO_URL,
  type ActivityLogRecord,
  type CollaboratorMilestone,
  type EmailDispatchRecord,
  type PattySessionRecord,
  type PerformanceMetric,
  type RegisteredWorkerInfo,
  type RegistrationRecord,
  type RewardItem,
  type RewardRedemption,
  type SectionId,
  type SerpatArea,
  type SuggestionRecord,
  type SuggestionStatus,
  type WellnessProduct,
} from './types';

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

function toIsoDate(val: unknown): string {
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export default function App() {
  const { showToast } = useSerpatToast();
  const [activeSection, setActiveSection] = useState<SectionId>('inicio');
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [tutorialStartIdx, setTutorialStartIdx] = useState(0);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  // Cloud + session state
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [rewards, setRewards] = useState<RewardItem[]>(DEFAULT_REWARDS);
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [products, setProducts] = useState<WellnessProduct[]>([]);
  const [activities, setActivities] = useState<ActivityLogRecord[]>([]);
  const [suggestions, setSuggestions] = useState<SuggestionRecord[]>([]);
  const [emailOutbox, setEmailOutbox] = useState<EmailDispatchRecord[]>([]);
  const [registeredWorker, setRegisteredWorker] =
    useState<RegisteredWorkerInfo | null>(null);

  // Public overview aggregates from server
  const [serverOverview, setServerOverview] = useState<{
    totalLocalRegistrations: number;
    totalEmailDispatches: number;
    areaCounts: Record<string, number>;
    recentActivities: Array<{
      id: string;
      actorInitials: string;
      actorArea: string;
      actionType: string;
      detail: string;
      createdAt: string;
    }>;
    collaboratorMilestones: CollaboratorMilestone[];
  }>({
    totalLocalRegistrations: 0,
    totalEmailDispatches: 0,
    areaCounts: {},
    recentActivities: [],
    collaboratorMilestones: [],
  });

  const isAdmin = Boolean(
    user && user.emailVerified && user.email === ADMIN_EMAIL
  );

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch('/api/overview');
      if (res.ok) {
        const data = await res.json();
        setServerOverview(data);
      }
    } catch {
      // Non-blocking overview fetch
    }
  }, []);

  useEffect(() => {
    testConnection();
    loadOverview();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, [loadOverview]);

  // Attach Firestore real-time listeners when authenticated & verified
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;

    const uid = user.uid;
    const unsubscribers: Array<() => void> = [];

    // 1. Reward Catalog
    const rewardsQ = isAdmin
      ? collection(db, 'rewardCatalog')
      : query(collection(db, 'rewardCatalog'), where('active', '==', true));

    unsubscribers.push(
      onSnapshot(
        rewardsQ,
        async (snap) => {
          if (snap.empty && isAdmin) {
            for (const item of DEFAULT_REWARDS) {
              try {
                await setDoc(doc(db, 'rewardCatalog', item.id), {
                  ownerUid: uid,
                  title: item.title,
                  category: item.category,
                  pointsCost: item.pointsCost,
                  description: item.description,
                  active: item.active,
                  createdAt: serverTimestamp(),
                });
              } catch (err) {
                handleFirestoreError(err, OperationType.WRITE, `rewardCatalog/${item.id}`);
              }
            }
            return;
          }
          if (!snap.empty) {
            const loaded: RewardItem[] = snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                ownerUid: String(data.ownerUid || ''),
                title: String(data.title || ''),
                category: data.category as RewardItem['category'],
                pointsCost: Number(data.pointsCost || 0),
                description: String(data.description || ''),
                active: Boolean(data.active),
              };
            });
            setRewards(loaded);
          }
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'rewardCatalog')
      )
    );

    // 2. Registrations
    const regQ = isAdmin
      ? collection(db, 'registrations')
      : query(collection(db, 'registrations'), where('ownerUid', '==', uid));

    unsubscribers.push(
      onSnapshot(
        regQ,
        (snap) => {
          const rows: RegistrationRecord[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ownerUid: String(data.ownerUid || ''),
              fullName: String(data.fullName || ''),
              email: String(data.email || ''),
              area: data.area,
              roleTitle: String(data.roleTitle || ''),
              phone: data.phone ? String(data.phone) : undefined,
              birthDate: data.birthDate ? String(data.birthDate) : undefined,
              entryDate: data.entryDate ? String(data.entryDate) : undefined,
              wellnessFocus: String(data.wellnessFocus || ''),
              welcomeEmailStatus: data.welcomeEmailStatus,
              points: Number(data.points || 0),
              createdAt: toIsoDate(data.createdAt),
            };
          });
          setRegistrations(rows);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'registrations')
      )
    );

    // 3. Redemptions
    const redQ = isAdmin
      ? collection(db, 'rewardRedemptions')
      : query(collection(db, 'rewardRedemptions'), where('ownerUid', '==', uid));

    unsubscribers.push(
      onSnapshot(
        redQ,
        (snap) => {
          const rows: RewardRedemption[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ownerUid: String(data.ownerUid || ''),
              employeeName: String(data.employeeName || ''),
              employeeEmail: String(data.employeeEmail || ''),
              rewardId: String(data.rewardId || ''),
              rewardTitle: String(data.rewardTitle || ''),
              pointsSpent: Number(data.pointsSpent || 0),
              status: data.status,
              createdAt: toIsoDate(data.createdAt),
            };
          });
          setRedemptions(rows);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'rewardRedemptions')
      )
    );

    // 4. Performance Metrics
    const metQ = isAdmin
      ? collection(db, 'performanceMetrics')
      : query(collection(db, 'performanceMetrics'), where('ownerUid', '==', uid));

    unsubscribers.push(
      onSnapshot(
        metQ,
        (snap) => {
          const rows: PerformanceMetric[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ownerUid: String(data.ownerUid || ''),
              collaboratorName: String(data.collaboratorName || ''),
              area: data.area,
              period: String(data.period || ''),
              diagnosticPrecision: Number(data.diagnosticPrecision || 0),
              timelyDelivery: Number(data.timelyDelivery || 0),
              biosafetyCompliance: Number(data.biosafetyCompliance || 0),
              teamworkScore: Number(data.teamworkScore || 0),
              computedPoints: Number(data.computedPoints || 0),
              recommendedReward: String(data.recommendedReward || ''),
              createdAt: toIsoDate(data.createdAt),
            };
          });
          setMetrics(rows);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'performanceMetrics')
      )
    );

    // 5. Wellness Products
    const prodQ = isAdmin
      ? collection(db, 'wellnessProducts')
      : query(collection(db, 'wellnessProducts'), where('ownerUid', '==', uid));

    unsubscribers.push(
      onSnapshot(
        prodQ,
        (snap) => {
          const rows: WellnessProduct[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ownerUid: String(data.ownerUid || ''),
              title: String(data.title || ''),
              category: data.category,
              targetArea: String(data.targetArea || ''),
              content: String(data.content || ''),
              createdByName: String(data.createdByName || ''),
              createdAt: toIsoDate(data.createdAt),
            };
          });
          setProducts(rows);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'wellnessProducts')
      )
    );

    // 6. Activity Logs
    const actQ = isAdmin
      ? collection(db, 'activityLogs')
      : query(collection(db, 'activityLogs'), where('ownerUid', '==', uid));

    unsubscribers.push(
      onSnapshot(
        actQ,
        (snap) => {
          const rows: ActivityLogRecord[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              actorName: String(data.actorName || ''),
              actorArea: String(data.actorArea || ''),
              actionType: String(data.actionType || ''),
              detail: String(data.detail || ''),
              createdAt: toIsoDate(data.createdAt),
            };
          });
          rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setActivities(rows);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'activityLogs')
      )
    );

    // 7. Suggestions / Buzón PQRSF
    const sugQ = isAdmin
      ? collection(db, 'suggestions')
      : query(collection(db, 'suggestions'), where('ownerUid', '==', uid));

    unsubscribers.push(
      onSnapshot(
        sugQ,
        (snap) => {
          const rows: SuggestionRecord[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ownerUid: String(data.ownerUid || ''),
              radicado: String(data.radicado || ''),
              pqrsfType: data.pqrsfType as SuggestionRecord['pqrsfType'],
              senderName: String(data.senderName || ''),
              leadEmail: String(data.leadEmail || ''),
              area: data.area as SerpatArea,
              subject: String(data.subject || ''),
              message: String(data.message || ''),
              confidential: Boolean(data.confidential),
              status: data.status as SuggestionStatus,
              emailReceiptStatus: data.emailReceiptStatus as SuggestionRecord['emailReceiptStatus'],
              createdAt: toIsoDate(data.createdAt),
              updatedAt: toIsoDate(data.updatedAt),
            };
          });
          rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setSuggestions(rows);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'suggestions')
      )
    );

    return () => {
      for (const unsub of unsubscribers) unsub();
    };
  }, [authReady, user, isAdmin]);

  function navigateTo(section: SectionId) {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openTutorial(moduleIndex = 0) {
    setTutorialStartIdx(moduleIndex);
    setTutorialOpen(true);
  }

  async function handleSignIn() {
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSignOut() {
    setAuthLoading(true);
    try {
      await signOutUser();
    } finally {
      setAuthLoading(false);
    }
  }

  async function logCloudActivity(params: {
    actorName: string;
    actorArea: string;
    actionType:
      | 'Registro'
      | 'Consulta Patty'
      | 'Reporte Enviado'
      | 'Producto Creado'
      | 'Canje Incentivo'
      | 'Métrica Registrada'
      | 'Buzón PQRSF';
    detail: string;
  }) {
    const newEntry: ActivityLogRecord = {
      id: makeId('act'),
      actorName: params.actorName,
      actorArea: params.actorArea,
      actionType: params.actionType,
      detail: params.detail.slice(0, 290),
      createdAt: new Date().toISOString(),
    };
    setActivities((prev) => [newEntry, ...prev]);

    if (user && user.emailVerified) {
      try {
        await setDoc(doc(db, 'activityLogs', newEntry.id), {
          ownerUid: user.uid,
          actorName: newEntry.actorName.slice(0, 120),
          actorArea: newEntry.actorArea.slice(0, 100),
          actionType: params.actionType,
          detail: newEntry.detail,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `activityLogs/${newEntry.id}`);
      }
    }
  }

  async function handleRegistered(
    registration: RegistrationRecord,
    emailDispatch: EmailDispatchRecord
  ) {
    setEmailOutbox((prev) => [emailDispatch, ...prev]);
    setRegistrations((prev) => [registration, ...prev]);
    await loadOverview();

    if (user && user.emailVerified) {
      const regId = makeId('reg');
      try {
        await setDoc(doc(db, 'registrations', regId), {
          ownerUid: user.uid,
          fullName: registration.fullName.slice(0, 120),
          email: registration.email.slice(0, 160),
          area: registration.area,
          roleTitle: registration.roleTitle.slice(0, 100),
          ...(registration.phone ? { phone: registration.phone.slice(0, 40) } : {}),
          ...(registration.birthDate ? { birthDate: registration.birthDate.slice(0, 10) } : {}),
          ...(registration.entryDate ? { entryDate: registration.entryDate.slice(0, 10) } : {}),
          wellnessFocus: registration.wellnessFocus.slice(0, 120),
          welcomeEmailStatus: registration.welcomeEmailStatus,
          points: 100,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `registrations/${regId}`);
      }
      await logCloudActivity({
        actorName: registration.fullName,
        actorArea: registration.area,
        actionType: 'Registro',
        detail: `Registro completado en ${registration.area} con correo de bienvenida.`,
      });
    } else {
      setActivities((prev) => [
        {
          id: makeId('act'),
          actorName: registration.fullName,
          actorArea: registration.area,
          actionType: 'Registro',
          detail: `Registro en ${registration.area} · Correo emitido (+100 pts)`,
          createdAt: registration.createdAt,
        },
        ...prev,
      ]);
    }
    showToast({
      title: 'Registro completado exitosamente',
      message: `${registration.fullName} quedó inscrito en ${registration.area} con correo de bienvenida.`,
      badge: 'Registro · +100 pts',
      variant: 'success',
    });
  }

  async function handleDirectRegistrationSaved(registration: RegistrationRecord) {
    setRegistrations((prev) => {
      const idx = prev.findIndex(
        (r) => r.email.toLowerCase() === registration.email.toLowerCase()
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], ...registration };
        return copy;
      }
      return [registration, ...prev];
    });
    const nowIso = new Date().toISOString();
    const welcomeText = `Hola ${registration.fullName}, gracias por registrarte en el programa de bienestar laboral de SERPAT SERVICIOS DE PATOLOGÍA (${registration.area}).`;
    setEmailOutbox((prev) => [
      {
        id: makeId('mail'),
        to: registration.email,
        recipientName: registration.fullName,
        subject: `Bienvenida al Programa de Bienestar Laboral — SERPAT SERVICIOS DE PATOLOGÍA`,
        kind: 'Bienvenida',
        deliveryMode: 'Bandeja de Salida Verificada',
        messageId: makeId('msg'),
        htmlBody: `<p>${welcomeText}</p>`,
        textBody: welcomeText,
        createdAt: nowIso,
      },
      ...prev,
    ]);
    await loadOverview();

    if (user && user.emailVerified) {
      const regId = makeId('reg');
      try {
        await setDoc(doc(db, 'registrations', regId), {
          ownerUid: user.uid,
          fullName: registration.fullName.slice(0, 120),
          email: registration.email.slice(0, 160),
          area: registration.area,
          roleTitle: registration.roleTitle.slice(0, 100),
          ...(registration.phone ? { phone: registration.phone.slice(0, 40) } : {}),
          ...(registration.birthDate ? { birthDate: registration.birthDate.slice(0, 10) } : {}),
          ...(registration.entryDate ? { entryDate: registration.entryDate.slice(0, 10) } : {}),
          wellnessFocus: registration.wellnessFocus.slice(0, 120),
          welcomeEmailStatus: registration.welcomeEmailStatus,
          points: 100,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `registrations/${regId}`);
      }
      await logCloudActivity({
        actorName: registration.fullName,
        actorArea: registration.area,
        actionType: 'Registro',
        detail: `Registro directo en ${registration.area} con correo de confirmación.`,
      });
    } else {
      setActivities((prev) => [
        {
          id: makeId('act'),
          actorName: registration.fullName,
          actorArea: registration.area,
          actionType: 'Registro',
          detail: `Registro en ${registration.area} · Correo de confirmación emitido (+100 pts)`,
          createdAt: registration.createdAt,
        },
        ...prev,
      ]);
    }
    showToast({
      title: 'Registro y bienvenida confirmados',
      message: `${registration.fullName} se registró en ${registration.area} y se actualizó el módulo.`,
      badge: 'Registro · +100 pts',
      variant: 'success',
    });
  }

  async function handleRedeemReward(
    reward: RewardItem,
    employeeName: string,
    employeeEmail: string
  ) {
    const redId = makeId('red');
    const localItem: RewardRedemption = {
      id: redId,
      ownerUid: user?.uid || 'local',
      employeeName,
      employeeEmail,
      rewardId: reward.id,
      rewardTitle: reward.title,
      pointsSpent: reward.pointsCost,
      status: 'Solicitado',
      createdAt: new Date().toISOString(),
    };

    if (user && user.emailVerified) {
      try {
        await setDoc(doc(db, 'rewardRedemptions', redId), {
          ownerUid: user.uid,
          employeeName: employeeName.slice(0, 120),
          employeeEmail: employeeEmail.slice(0, 160),
          rewardId: reward.id,
          rewardTitle: reward.title.slice(0, 140),
          pointsSpent: reward.pointsCost,
          status: 'Solicitado',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `rewardRedemptions/${redId}`);
      }
      await logCloudActivity({
        actorName: employeeName,
        actorArea: 'Incentivos SerPAT',
        actionType: 'Canje Incentivo',
        detail: `Solicitud de recompensa: ${reward.title} (${reward.pointsCost} pts)`,
      });
    } else {
      setRedemptions((prev) => [localItem, ...prev]);
      setActivities((prev) => [
        {
          id: makeId('act'),
          actorName: employeeName,
          actorArea: 'Incentivos SerPAT',
          actionType: 'Canje Incentivo',
          detail: `Solicitud de recompensa: ${reward.title} (${reward.pointsCost} pts)`,
          createdAt: localItem.createdAt,
        },
        ...prev,
      ]);
    }
    showToast({
      title: 'Canje de Incentivo realizado',
      message: `Solicitud registrada para "${reward.title}" (${reward.pointsCost} pts) a nombre de ${employeeName}.`,
      badge: `Incentivo · ${reward.pointsCost} pts`,
      variant: 'success',
    });
  }

  async function handleAddReward(reward: Omit<RewardItem, 'id' | 'ownerUid'>) {
    const rewId = makeId('rew');
    if (user && user.emailVerified && isAdmin) {
      try {
        await setDoc(doc(db, 'rewardCatalog', rewId), {
          ownerUid: user.uid,
          title: reward.title.slice(0, 140),
          category: reward.category,
          pointsCost: reward.pointsCost,
          description: reward.description.slice(0, 500),
          active: true,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `rewardCatalog/${rewId}`);
      }
    } else {
      setRewards((prev) => [{ id: rewId, ...reward }, ...prev]);
    }
    showToast({
      title: 'Incentivo creado exitosamente',
      message: `"${reward.title}" quedó disponible en el catálogo (${reward.pointsCost} pts).`,
      badge: 'Incentivos',
      variant: 'success',
    });
  }

  async function handleSaveMetric(
    metric: Omit<PerformanceMetric, 'id' | 'ownerUid' | 'createdAt'>
  ) {
    const metId = makeId('met');
    const localMetric: PerformanceMetric = {
      id: metId,
      ...metric,
      createdAt: new Date().toISOString(),
    };

    if (user && user.emailVerified) {
      try {
        await setDoc(doc(db, 'performanceMetrics', metId), {
          ownerUid: user.uid,
          collaboratorName: metric.collaboratorName.slice(0, 120),
          area: metric.area,
          period: metric.period,
          diagnosticPrecision: metric.diagnosticPrecision,
          timelyDelivery: metric.timelyDelivery,
          biosafetyCompliance: metric.biosafetyCompliance,
          teamworkScore: metric.teamworkScore,
          computedPoints: metric.computedPoints,
          recommendedReward: metric.recommendedReward.slice(0, 140),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `performanceMetrics/${metId}`);
      }
      await logCloudActivity({
        actorName: metric.collaboratorName,
        actorArea: metric.area,
        actionType: 'Métrica Registrada',
        detail: `Evaluación ${metric.period}: +${metric.computedPoints} pts · ${metric.recommendedReward}`,
      });
    } else {
      setMetrics((prev) => [localMetric, ...prev]);
      setActivities((prev) => [
        {
          id: makeId('act'),
          actorName: metric.collaboratorName,
          actorArea: metric.area,
          actionType: 'Métrica Registrada',
          detail: `Evaluación ${metric.period}: +${metric.computedPoints} pts`,
          createdAt: localMetric.createdAt,
        },
        ...prev,
      ]);
    }
    showToast({
      title: 'Métrica guardada exitosamente',
      message: `Evaluación de ${metric.collaboratorName} (${metric.area}): +${metric.computedPoints} pts asignados.`,
      badge: `+${metric.computedPoints} pts`,
      variant: 'success',
    });
  }

  async function handlePattySessionSaved(
    session: PattySessionRecord,
    emailDispatch?: EmailDispatchRecord
  ) {
    if (emailDispatch) {
      setEmailOutbox((prev) => [emailDispatch, ...prev]);
    }

    if (user && user.emailVerified) {
      const sesId = makeId('patty');
      try {
        await setDoc(doc(db, 'pattySessions', sesId), {
          ownerUid: user.uid,
          userName: session.userName.slice(0, 120),
          userEmail: session.userEmail.slice(0, 160),
          topic: session.topic.slice(0, 200),
          summary: session.summary.slice(0, 4000),
          recommendations: session.recommendations.slice(0, 10).map((r) => r.slice(0, 300)),
          reportType: session.reportType,
          emailedToUser: session.emailedToUser,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `pattySessions/${sesId}`);
      }
      await logCloudActivity({
        actorName: session.userName,
        actorArea: 'Patty IA SerPAT',
        actionType: 'Reporte Enviado',
        detail: `Resumen de atención enviado a ${session.userEmail}`,
      });
    } else {
      setActivities((prev) => [
        {
          id: makeId('act'),
          actorName: session.userName,
          actorArea: 'Patty IA SerPAT',
          actionType: 'Reporte Enviado',
          detail: `Resumen de atención enviado a ${session.userEmail}`,
          createdAt: session.createdAt,
        },
        ...prev,
      ]);
    }
    await loadOverview();
    showToast({
      title: 'Resumen enviado por correo',
      message: `Atención de Patty IA enviada a ${session.userEmail}.`,
      badge: 'Patty IA',
      variant: 'success',
    });
  }

  async function handleProductSaved(product: WellnessProduct) {
    if (user && user.emailVerified) {
      const prodId = makeId('prod');
      try {
        await setDoc(doc(db, 'wellnessProducts', prodId), {
          ownerUid: user.uid,
          title: product.title.slice(0, 160),
          category: product.category,
          targetArea: product.targetArea.slice(0, 100),
          content: product.content.slice(0, 8000),
          createdByName: product.createdByName.slice(0, 120),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `wellnessProducts/${prodId}`);
      }
      await logCloudActivity({
        actorName: product.createdByName,
        actorArea: product.targetArea,
        actionType: 'Producto Creado',
        detail: `Producto "${product.title}" creado con Patty IA`,
      });
    } else {
      setProducts((prev) => [product, ...prev]);
      setActivities((prev) => [
        {
          id: makeId('act'),
          actorName: product.createdByName,
          actorArea: product.targetArea,
          actionType: 'Producto Creado',
          detail: `Producto "${product.title}" creado con Patty IA`,
          createdAt: product.createdAt,
        },
        ...prev,
      ]);
    }
    await loadOverview();
    showToast({
      title: 'Producto guardado exitosamente',
      message: `"${product.title}" creado para ${product.targetArea}.`,
      badge: 'Patty IA',
      variant: 'success',
    });
  }

  async function handleSuggestionSubmitted(
    suggestion: SuggestionRecord,
    emailDispatch: EmailDispatchRecord
  ) {
    setEmailOutbox((prev) => [emailDispatch, ...prev]);

    if (user && user.emailVerified) {
      const sugId = suggestion.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128) || makeId('sug');
      try {
        await setDoc(doc(db, 'suggestions', sugId), {
          ownerUid: user.uid,
          radicado: suggestion.radicado.slice(0, 32),
          pqrsfType: suggestion.pqrsfType,
          senderName: suggestion.senderName.slice(0, 120),
          leadEmail: suggestion.leadEmail.slice(0, 160),
          area: suggestion.area,
          subject: suggestion.subject.slice(0, 160),
          message: suggestion.message.slice(0, 3000),
          confidential: Boolean(suggestion.confidential),
          status: 'Recibida',
          emailReceiptStatus: suggestion.emailReceiptStatus,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `suggestions/${sugId}`);
      }
      await logCloudActivity({
        actorName: suggestion.confidential ? 'Colaborador Confidencial' : suggestion.senderName,
        actorArea: suggestion.area,
        actionType: 'Buzón PQRSF',
        detail: `${suggestion.pqrsfType} radicada (${suggestion.radicado}) en ${suggestion.area}`,
      });
    } else {
      setSuggestions((prev) => [suggestion, ...prev]);
      setActivities((prev) => [
        {
          id: makeId('act'),
          actorName: suggestion.confidential ? 'Colaborador Confidencial' : suggestion.senderName,
          actorArea: suggestion.area,
          actionType: 'Buzón PQRSF',
          detail: `${suggestion.pqrsfType} radicada (${suggestion.radicado}) en ${suggestion.area}`,
          createdAt: suggestion.createdAt,
        },
        ...prev,
      ]);
    }

    await loadOverview();
    showToast({
      title: `${suggestion.pqrsfType} radicada en el Buzón`,
      message: `Radicado ${suggestion.radicado} registrado con lead ${suggestion.leadEmail}.`,
      badge: 'Buzón PQRSF',
      variant: 'success',
    });
  }

  async function handleUpdateSuggestionStatus(
    suggestionId: string,
    nextStatus: SuggestionStatus
  ) {
    if (user && user.emailVerified && isAdmin) {
      try {
        await updateDoc(doc(db, 'suggestions', suggestionId), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `suggestions/${suggestionId}`);
      }
    } else {
      setSuggestions((prev) =>
        prev.map((item) =>
          item.id === suggestionId
            ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() }
            : item
        )
      );
    }

    showToast({
      title: 'Estado PQRSF actualizado',
      message: `El radicado pasó a estado "${nextStatus}".`,
      badge: 'Buzón SerPAT',
      variant: 'info',
    });
  }

  const combinedActivities = useMemo(() => {
    if (activities.length > 0) return activities;
    return serverOverview.recentActivities.map((item) => ({
      id: item.id,
      actorName: item.actorInitials || 'SerPAT',
      actorArea: item.actorArea,
      actionType: item.actionType,
      detail: item.detail,
      createdAt: item.createdAt,
    }));
  }, [activities, serverOverview.recentActivities]);

  const totalRegistrationsDisplay = Math.max(
    registrations.length,
    serverOverview.totalLocalRegistrations
  );
  const totalReportsDisplay = Math.max(
    emailOutbox.length,
    serverOverview.totalEmailDispatches
  );

  const collaboratorMilestones = useMemo<CollaboratorMilestone[]>(() => {
    const merged = new Map<string, CollaboratorMilestone>();

    for (const m of serverOverview.collaboratorMilestones || []) {
      const key = `${m.fullName.trim().toLowerCase()}|${m.birthDate || ''}`;
      merged.set(key, m);
    }

    for (const r of registrations) {
      const entryDate = r.entryDate || r.createdAt.slice(0, 10);
      const key = `${r.fullName.trim().toLowerCase()}|${r.birthDate || ''}`;
      merged.set(key, {
        id: r.id,
        fullName: r.fullName,
        area: r.area,
        roleTitle: r.roleTitle,
        ...(r.birthDate ? { birthDate: r.birthDate } : {}),
        entryDate,
      });
    }

    return Array.from(merged.values());
  }, [registrations, serverOverview.collaboratorMilestones]);

  return (
    <div className="min-h-screen flex bg-[#F6F9FC] text-[#0F2740]">
      <SidebarNav
        activeSection={activeSection}
        onNavigate={navigateTo}
        onStartTutorial={() => openTutorial(0)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopNav
          activeSection={activeSection}
          onNavigate={navigateTo}
          onStartTutorial={() => openTutorial(0)}
          user={user}
          authLoading={authLoading}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
        />

        <main className="flex-1">
          {activeSection === 'inicio' && (
            <DashboardHome
              userName={
                registeredWorker?.nombre ||
                user?.displayName ||
                registrations[0]?.fullName ||
                ''
              }
              defaultEmail={
                registeredWorker?.correo ||
                user?.email ||
                registrations[0]?.email ||
                ''
              }
              registeredWorker={registeredWorker}
              onWorkerRegistered={setRegisteredWorker}
              onDirectRegistrationSaved={handleDirectRegistrationSaved}
              collaboratorMilestones={collaboratorMilestones}
              totalRegistrations={totalRegistrationsDisplay}
              totalIncentives={rewards.length}
              totalReportsSent={totalReportsDisplay}
              recentActivities={combinedActivities}
              products={products}
              onSessionSaved={handlePattySessionSaved}
              onProductSaved={handleProductSaved}
              onNavigate={navigateTo}
              onStartTutorial={openTutorial}
            />
          )}

          {activeSection === 'presentacion' && (
            <ModuleOneHero
              onNavigate={navigateTo}
              totalRegistrations={totalRegistrationsDisplay}
              totalIncentives={rewards.length}
              totalReportsSent={totalReportsDisplay}
            />
          )}

          {activeSection === 'manual' && <ModuleTwoManual />}

          {activeSection === 'registro' && (
            <RegistrationLanding
              defaultName={user?.displayName || ''}
              defaultEmail={user?.email || ''}
              onRegistered={handleRegistered}
              onWorkerRegistered={setRegisteredWorker}
              onDirectRegistrationSaved={handleDirectRegistrationSaved}
            />
          )}

          {activeSection === 'incentivos' && (
            <RewardsMetricsSection
              rewards={rewards}
              redemptions={redemptions}
              metrics={metrics}
              isAdmin={isAdmin}
              isSignedIn={Boolean(user && user.emailVerified)}
              currentUserName={
                registeredWorker?.nombre ||
                user?.displayName ||
                registrations[0]?.fullName ||
                ''
              }
              currentUserEmail={
                registeredWorker?.correo ||
                user?.email ||
                registrations[0]?.email ||
                ''
              }
              onRedeemReward={handleRedeemReward}
              onAddReward={handleAddReward}
              onSaveMetric={handleSaveMetric}
              onRequestSignIn={handleSignIn}
            />
          )}

          {activeSection === 'patty' && (
            <PattyAssistant
              defaultName={
                registeredWorker?.nombre ||
                user?.displayName ||
                registrations[0]?.fullName ||
                ''
              }
              defaultEmail={
                registeredWorker?.correo ||
                user?.email ||
                registrations[0]?.email ||
                ''
              }
              defaultArea={registeredWorker?.area || ''}
              products={products}
              onSessionSaved={handlePattySessionSaved}
              onProductSaved={handleProductSaved}
            />
          )}

          {activeSection === 'reportes' && (
            <ActivityReportsSection
              registrations={registrations}
              activities={combinedActivities}
              emailOutbox={emailOutbox}
              areaCountsFromServer={serverOverview.areaCounts}
              defaultReportEmail={user?.email || ''}
              onEmailReportDispatched={(dispatch) =>
                setEmailOutbox((prev) => [dispatch, ...prev])
              }
            />
          )}

          {activeSection === 'calendario' && (
            <ColombiaCalendar3DModule
              collaboratorMilestones={collaboratorMilestones}
              onNavigate={navigateTo}
            />
          )}

          {activeSection === 'programa_anual' && (
            <ProgramaAnualModule
              onNavigate={navigateTo}
              onStartTutorial={openTutorial}
            />
          )}

          {activeSection === 'buzon' && (
            <BuzonSugerenciasModule
              defaultName={
                registeredWorker?.nombre ||
                user?.displayName ||
                registrations[0]?.fullName ||
                ''
              }
              defaultEmail={
                registeredWorker?.correo ||
                user?.email ||
                registrations[0]?.email ||
                ''
              }
              defaultArea={registeredWorker?.area || ''}
              suggestions={suggestions}
              isAdmin={isAdmin}
              onSuggestionSubmitted={handleSuggestionSubmitted}
              onUpdateStatus={handleUpdateSuggestionStatus}
            />
          )}
        </main>

        <footer className="bg-white border-t border-[#DCE7F0] py-7 mb-16 lg:mb-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={SERPAT_LOGO_URL}
                alt="SerPAT Servicios de Patología"
                referrerPolicy="no-referrer"
                className="h-7 w-auto object-contain"
              />
              <span className="text-xs text-[#52677A]">
                SerPAT Servicios de Patología · Bienestar Social Laboral e Incentivos
              </span>
            </div>
            <p className="text-xs text-[#52677A]">
              Dashboard, Módulos Integrados, Patty IA y Tutoría Audiovisual
            </p>
          </div>
        </footer>
      </div>

      <MobileTabBar activeSection={activeSection} onNavigate={navigateTo} />

      <NavigationTutorialModal
        isOpen={tutorialOpen}
        initialModuleIndex={tutorialStartIdx}
        onClose={() => setTutorialOpen(false)}
        onNavigateToModule={navigateTo}
      />
    </div>
  );
}
