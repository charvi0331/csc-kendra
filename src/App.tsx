import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AnnouncementsBoard } from './components/AnnouncementsBoard';
import { AppQrSection } from './components/AppQrSection';
import { BookingModal } from './components/BookingModal';
import { CustomerPortal } from './components/CustomerPortal';
import { DocumentGuideModal } from './components/DocumentGuideModal';
import { Footer, type ThemePalette } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PrintEstimator } from './components/PrintEstimator';
import { QrPosterModal } from './components/QrPosterModal';
import { ReceiptModal } from './components/ReceiptModal';
import { ServiceCatalog } from './components/ServiceCatalog';
import {
  ADMIN_EMAIL,
  DEFAULT_SERVICES,
  FALLBACK_ANNOUNCEMENTS,
} from './data/catalog';
import { auth, googleProvider } from './firebase';
import {
  ensureUserProfile,
  fetchActiveAnnouncements,
  fetchActiveCustomServices,
} from './services/firestoreService';
import type { AnnouncementItem, ServiceItem, ServiceRequest } from './types';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [portalTab, setPortalTab] = useState<'customer' | 'admin'>('customer');

  const [customServices, setCustomServices] = useState<ServiceItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(
    FALLBACK_ANNOUNCEMENTS,
  );
  const [loadingAlerts, setLoadingAlerts] = useState(true);

  // Modal states
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingFeeOverride, setBookingFeeOverride] = useState<number | null>(null);
  const [receiptRequest, setReceiptRequest] = useState<ServiceRequest | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [docGuideOpen, setDocGuideOpen] = useState(false);
  const [palette, setPalette] = useState<ThemePalette>(() => {
    try {
      const saved = window.localStorage.getItem('charvi_palette_v2');
      if (saved === 'teal' || saved === 'saffron' || saved === 'indigo' || saved === 'crimson') {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'saffron';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-palette', palette);
    try {
      window.localStorage.setItem('charvi_palette_v2', palette);
    } catch {
      // Ignore storage errors
    }
  }, [palette]);

  const isAdmin = Boolean(
    user && user.emailVerified && user.email === ADMIN_EMAIL,
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser && currentUser.emailVerified && currentUser.email === ADMIN_EMAIL) {
        setPortalTab('admin');
      } else {
        setPortalTab('customer');
      }
      if (currentUser && currentUser.emailVerified) {
        void ensureUserProfile(currentUser).catch(() => {
          // Profile sync handled quietly; modal enforces explicit write on submit
        });
      }
    });
    return unsubscribe;
  }, []);

  const loadCatalog = useCallback(async () => {
    try {
      const custom = await fetchActiveCustomServices();
      setCustomServices(custom);
    } catch {
      // Fallback to default services if offline or uninitialized
    }
  }, []);

  const loadAnnouncements = useCallback(async () => {
    setLoadingAlerts(true);
    try {
      const live = await fetchActiveAnnouncements();
      setAnnouncements(live.length > 0 ? live : FALLBACK_ANNOUNCEMENTS);
    } catch {
      setAnnouncements(FALLBACK_ANNOUNCEMENTS);
    } finally {
      setLoadingAlerts(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
    void loadAnnouncements();
  }, [loadCatalog, loadAnnouncements]);

  const allServices = useMemo(
    () => [...DEFAULT_SERVICES, ...customServices],
    [customServices],
  );

  const handleSignIn = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    if (cred.user && cred.user.emailVerified) {
      await ensureUserProfile(cred.user);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setPortalTab('customer');
  };

  const openBooking = (
    service: ServiceItem | null = null,
    notes = '',
    feeOverride: number | null = null,
  ) => {
    setSelectedService(service || allServices[0] || null);
    setBookingNotes(notes);
    setBookingFeeOverride(feeOverride);
    setBookingOpen(true);
  };

  const handleBookPrintJob = (summary: string, estimatedFee: number) => {
    const printService =
      allServices.find((s) => s.id === 'bw-color-printing') || allServices[0] || null;
    openBooking(printService, summary, estimatedFee);
  };

  const handleApplyForAlert = (alertTitle: string) => {
    const jobService =
      allServices.find((s) => s.id === 'govt-job-form') || allServices[0] || null;
    openBooking(jobService, `Application for: ${alertTitle}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-slate-900">
      <Navbar onBookService={() => openBooking()} />

      <main className="flex-1">
        <HeroSection
          onBookService={() => openBooking()}
          onOpenQr={() => setQrOpen(true)}
          onOpenDocGuide={() => setDocGuideOpen(true)}
        />

        <ServiceCatalog
          services={allServices}
          onSelectService={(svc) => openBooking(svc)}
          onOpenDocGuide={() => setDocGuideOpen(true)}
        />

        <PrintEstimator onBookPrintJob={handleBookPrintJob} />

        <AnnouncementsBoard
          announcements={announcements}
          loading={loadingAlerts}
          onApplyForAlert={handleApplyForAlert}
        />

        <CustomerPortal
          authReady={authReady}
          user={user}
          isAdmin={isAdmin}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onBookService={() => openBooking()}
          onViewReceipt={(req) => setReceiptRequest(req)}
          activeTab={portalTab}
          onTabChange={setPortalTab}
        />

        {isAdmin && user && portalTab === 'admin' && (
          <AdminDashboard
            user={user}
            customServices={customServices}
            onRefreshCatalog={loadCatalog}
            onRefreshAnnouncements={loadAnnouncements}
            onViewReceipt={(req) => setReceiptRequest(req)}
          />
        )}

        <AppQrSection onOpenPoster={() => setQrOpen(true)} />
      </main>

      <Footer
        palette={palette}
        onChangePalette={setPalette}
        onOpenQr={() => setQrOpen(true)}
      />

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        user={user}
        onSignIn={handleSignIn}
        services={allServices}
        initialService={selectedService}
        initialNotes={bookingNotes}
        initialFeeOverride={bookingFeeOverride}
        onSuccess={() => {
          // Live onSnapshot updates CustomerPortal automatically
        }}
      />

      <ReceiptModal
        request={receiptRequest}
        onClose={() => setReceiptRequest(null)}
      />

      <QrPosterModal
        isOpen={qrOpen}
        onClose={() => setQrOpen(false)}
      />

      <DocumentGuideModal
        isOpen={docGuideOpen}
        onClose={() => setDocGuideOpen(false)}
        onBookServiceById={(serviceId) => {
          const target = allServices.find((s) => s.id === serviceId) || allServices[0] || null;
          openBooking(target);
        }}
      />
    </div>
  );
}
