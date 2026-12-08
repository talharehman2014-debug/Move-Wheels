import { useEffect, useState } from 'react';
import { CheckCircle2, Scale, X } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseProvider, useMarketplace } from './contexts/FirebaseContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SeoHead } from './components/SeoHead';
import { AuthRoleModal } from './components/AuthRoleModal';
import { HomePage } from './pages/HomePage';
import { BuyCarsPage } from './pages/BuyCarsPage';
import { SellCarPage } from './pages/SellCarPage';
import { VehicleDetailsPage } from './pages/VehicleDetailsPage';
import { NewCarsPage } from './pages/NewCarsPage';
import { CompareCarsPage } from './pages/CompareCarsPage';
import { NewsReviewsPage } from './pages/NewsReviewsPage';
import { DealersPage } from './pages/DealersPage';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { DealerPortalPage } from './pages/DealerPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { InfoPages } from './pages/InfoPages';
import {
  AppPage,
  Article,
  NewCar,
  Vehicle,
  VehicleSearchFilters,
} from './types/marketplace';

const DEFAULT_FILTERS: VehicleSearchFilters = {
  query: '',
  city: '',
  make: '',
  model: '',
  minPrice: '',
  maxPrice: '',
  minYear: '',
  maxYear: '',
  maxMileage: '',
  transmission: '',
  fuelType: '',
  bodyType: '',
  assembly: '',
  sellerType: '',
  regCity: '',
  minEngineCc: '',
  maxEngineCc: '',
  sortBy: 'latest',
};

function MoveWheelsAppShell() {
  const {
    user,
    isAuthReady,
    isAdmin,
    loginIntent,
    setLoginIntent,
    vehicles,
    myVehicles,
    newCars,
  } = useMarketplace();

  const [page, setPage] = useState<AppPage>('home');
  const [filters, setFilters] = useState<VehicleSearchFilters>(DEFAULT_FILTERS);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [pendingFeaturedVehicleId, setPendingFeaturedVehicleId] = useState<string | null>(null);
  const [selectedNewCar, setSelectedNewCar] = useState<NewCar | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([
    'new_toyota_corolla_grande',
    'new_honda_civic_rs',
  ]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const navigate = (nextPage: AppPage) => {
    setPage(nextPage);
    if (nextPage !== 'sell') setEditingVehicle(null);
    if (nextPage !== 'new-car-details') setSelectedNewCar(null);
    if (nextPage !== 'article-details') setSelectedArticle(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Keep selectedVehicle fresh with Firestore updates
  useEffect(() => {
    if (selectedVehicle) {
      const fresh = vehicles.find((v) => v.id === selectedVehicle.id);
      if (fresh) setSelectedVehicle(fresh);
    }
  }, [vehicles, selectedVehicle]);

  // Route user after role-intent login settles
  useEffect(() => {
    if (!isAuthReady || !user || !loginIntent) return;
    if (loginIntent === 'dealer') {
      setPage('dealer-portal');
      setLoginIntent(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (loginIntent === 'admin') {
      if (isAdmin) {
        setPage('admin');
        setLoginIntent(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        showToast('Signed in as normal user. Admin Console requires an authorized admin email.');
        setLoginIntent(null);
      }
    } else if (loginIntent === 'user') {
      setLoginIntent(null);
    }
  }, [isAuthReady, user, isAdmin, loginIntent, setLoginIntent]);

  const handleApplySearch = (partial: Partial<VehicleSearchFilters>) => {
    setFilters({ ...DEFAULT_FILTERS, ...partial });
    navigate('buy');
  };

  const handleViewVehicle = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setPage('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewNewCar = (car: NewCar) => {
    setSelectedNewCar(car);
    setPage('new-car-details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewArticle = (article: Article) => {
    setSelectedArticle(article);
    setPage('article-details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCompare = (vehicle: Vehicle) => {
    setCompareIds((prev) => {
      if (prev.includes(vehicle.id)) {
        return prev.filter((id) => id !== vehicle.id);
      }
      if (prev.length >= 4) {
        showToast('Comparison supports up to 4 vehicles at once.');
        return prev;
      }
      showToast(`Added ${vehicle.year} ${vehicle.make} ${vehicle.model} to comparison.`);
      return [...prev, vehicle.id];
    });
  };

  const handleAddNewCarToCompare = (carId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(carId)) return prev;
      if (prev.length >= 4) return [carId, ...prev.slice(0, 3)];
      return [...prev, carId];
    });
    navigate('compare');
  };

  // Ensure default compare IDs remain valid
  useEffect(() => {
    if (compareIds.length === 0 && newCars.length >= 2) {
      setCompareIds([newCars[0].id, newCars[1].id]);
    }
  }, [newCars, compareIds.length]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {page === 'home' && (
        <SeoHead
          title="Move Wheels — Buy, Sell & Compare Cars Across Pakistan"
          description="Find your perfect car with Move Wheels. Buy and sell verified used cars, compare new car PKR prices and specs, and explore trusted dealerships across Pakistan."
          canonicalPath="/"
        />
      )}

      <Header
        currentPage={page}
        onNavigate={navigate}
        compareCount={compareIds.length}
      />

      <main className="flex-1">
        {page === 'home' && (
          <HomePage
            onNavigate={navigate}
            onApplySearch={handleApplySearch}
            onViewVehicle={handleViewVehicle}
            onViewNewCar={handleViewNewCar}
            onViewArticle={handleViewArticle}
            onCompareVehicles={(ids) => {
              setCompareIds(ids);
              navigate('compare');
            }}
            compareIds={compareIds}
            onToggleCompareVehicle={handleToggleCompare}
          />
        )}

        {page === 'buy' && (
          <BuyCarsPage
            filters={filters}
            onChangeFilters={setFilters}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            onViewVehicle={handleViewVehicle}
            compareIds={compareIds}
            onToggleCompareVehicle={handleToggleCompare}
          />
        )}

        {page === 'sell' && (
          <SellCarPage
            editingVehicle={editingVehicle}
            onComplete={(id, status, requestFeatured) => {
              if (requestFeatured && status !== 'draft') {
                setPendingFeaturedVehicleId(id);
                showToast('Ad submitted! Complete the company account payment to make it Featured.');
              } else {
                showToast(
                  status === 'draft'
                    ? 'Draft saved to your Account Dashboard.'
                    : status === 'active'
                    ? 'Your vehicle advertisement is now live on Move Wheels!'
                    : 'Advertisement submitted for moderation approval. Track status in your dashboard.'
                );
              }
              navigate('dashboard');
            }}
            onCancel={() => navigate('home')}
          />
        )}

        {page === 'details' && selectedVehicle && (
          <VehicleDetailsPage
            vehicle={selectedVehicle}
            onBack={() => navigate('buy')}
            onViewVehicle={handleViewVehicle}
            compareIds={compareIds}
            onToggleCompareVehicle={handleToggleCompare}
          />
        )}

        {(page === 'new-cars' || page === 'new-car-details') && (
          <NewCarsPage
            selectedCar={selectedNewCar}
            onSelectCar={(car) => {
              setSelectedNewCar(car);
              setPage(car ? 'new-car-details' : 'new-cars');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAddToCompare={handleAddNewCarToCompare}
          />
        )}

        {page === 'compare' && (
          <CompareCarsPage
            selectedIds={compareIds}
            onUpdateIds={setCompareIds}
          />
        )}

        {(page === 'news' || page === 'article-details') && (
          <NewsReviewsPage
            selectedArticle={selectedArticle}
            onSelectArticle={(art) => {
              setSelectedArticle(art);
              setPage(art ? 'article-details' : 'news');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {page === 'dealers' && (
          <DealersPage
            onNavigate={navigate}
            onFilterCityCars={(city) => handleApplySearch({ city })}
          />
        )}

        {page === 'dashboard' && (
          <UserDashboardPage
            onCreateAd={() => {
              setEditingVehicle(null);
              navigate('sell');
            }}
            onEditAd={(v) => {
              setEditingVehicle(v);
              setPage('sell');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onViewVehicle={handleViewVehicle}
            initialFeaturedVehicle={
              pendingFeaturedVehicleId
                ? myVehicles.find((v) => v.id === pendingFeaturedVehicleId) || null
                : null
            }
            onClearInitialFeatured={() => setPendingFeaturedVehicleId(null)}
          />
        )}

        {page === 'dealer-portal' && (
          <DealerPortalPage
            onCreateAd={() => {
              setEditingVehicle(null);
              navigate('sell');
            }}
            onEditAd={(v) => {
              setEditingVehicle(v);
              setPage('sell');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {page === 'admin' && <AdminDashboardPage />}

        {(page === 'about' || page === 'contact' || page === 'privacy' || page === 'terms') && (
          <InfoPages page={page} onNavigate={navigate} />
        )}
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 lg:bottom-6 right-6 z-50 max-w-sm bg-[#0B192C] text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-center gap-3 text-sm">
          <CheckCircle2 className="w-4 h-4 text-[#EA580C] shrink-0" />
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Quick Compare Floating Pill on Browse Pages */}
      {compareIds.length >= 2 && page === 'buy' && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
          <button
            type="button"
            onClick={() => navigate('compare')}
            className="px-5 py-2.5 rounded-full bg-[#0B192C] hover:bg-[#EA580C] text-white text-xs font-semibold shadow-xl inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Scale className="w-4 h-4" />
            Compare {compareIds.length} Selected Vehicles
          </button>
        </div>
      )}

      <Footer
        onNavigate={navigate}
        onSearchCity={(city) => handleApplySearch({ city })}
      />

      <AuthRoleModal />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <MoveWheelsAppShell />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
