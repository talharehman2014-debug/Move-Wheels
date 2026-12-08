import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bike,
  Building2,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Fuel,
  Handshake,
  MapPin,
  Pause,
  Play,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  BANNER_IMAGES,
  PAKISTAN_CITIES,
  PAKISTAN_MAKES_MODELS,
  POPULAR_SEARCHES,
} from '../data/pakistanCatalog';
import { useMarketplace } from '../contexts/FirebaseContext';
import { AppPage, Article, NewCar, Vehicle, VehicleSearchFilters } from '../types/marketplace';
import { VehicleCard } from '../components/VehicleCard';
import { formatDateDisplay, formatPKR, formatShortPKR } from '../utils/formatters';

interface HomePageProps {
  onNavigate: (page: AppPage) => void;
  onApplySearch: (partial: Partial<VehicleSearchFilters>) => void;
  onViewVehicle: (vehicle: Vehicle) => void;
  onViewNewCar: (car: NewCar) => void;
  onViewArticle: (article: Article) => void;
  onCompareVehicles: (carIds: string[]) => void;
  compareIds: string[];
  onToggleCompareVehicle: (vehicle: Vehicle) => void;
}

interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  eyebrow: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  onCta: () => void;
}

export function HomePage({
  onNavigate,
  onApplySearch,
  onViewVehicle,
  onViewNewCar,
  onViewArticle,
  onCompareVehicles,
  compareIds,
  onToggleCompareVehicle,
}: HomePageProps) {
  const {
    vehicles,
    newCars,
    articles,
    dealers,
    favorites,
    toggleFavorite,
    homepageBanners,
    siteSettings,
    user,
    setAuthModalOpen,
    setAuthModalMode,
    setLoginIntent,
  } = useMarketplace();

  const [city, setCity] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minYear, setMinYear] = useState('');

  const [compareLeft, setCompareLeft] = useState(newCars[0]?.id || '');
  const [compareRight, setCompareRight] = useState(newCars[1]?.id || '');

  // Moving Hero & Showcase Banner state
  const [activeSlide, setActiveSlide] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);

  const heroSlides: HeroSlide[] = [
    {
      id: 'cars-showroom',
      image: BANNER_IMAGES.carsShowroom,
      alt: 'Modern Pakistani car showroom with sedans and SUVs ready for buying and selling',
      eyebrow: 'Verified Cars Marketplace',
      headline: siteSettings.heroHeadline || 'Find Your Perfect Car with Move Wheels',
      subtitle:
        siteSettings.heroSubtitle ||
        'Buy, sell, compare inspected sedans, hatchbacks, and SUVs across Lahore, Karachi, and Islamabad.',
      ctaLabel: 'Browse Used Cars',
      onCta: () => onApplySearch({}),
    },
    {
      id: 'bikes-showcase',
      image: BANNER_IMAGES.bikesShowcase,
      alt: 'Modern street motorcycles and cafe racer bikes displayed for buying and selling',
      eyebrow: 'Cars & Bikes Buying & Selling',
      headline: 'Buy & Sell Bikes and Cars on One Trusted Platform',
      subtitle:
        'From daily commuters and sports bikes to family sedans and luxury 4x4s — list in minutes or inspect verified listings.',
      ctaLabel: 'Post Your Vehicle Ad',
      onCta: () => onNavigate('sell'),
    },
    {
      id: 'buy-sell-handover',
      image: BANNER_IMAGES.buySellHandover,
      alt: 'Buyer and showroom advisor shaking hands during car and motorbike key handover',
      eyebrow: 'Transparent PKR Deals & Dealer Showrooms',
      headline: 'Direct Key Handover with Verified Sellers & Showrooms',
      subtitle:
        'Connect directly with registered individual owners and certified Move Wheels dealerships with zero middleman guesswork.',
      ctaLabel: 'Explore Verified Dealers',
      onCta: () => onNavigate('dealers'),
    },
    {
      id: 'highway-suv',
      image: BANNER_IMAGES.highwaySuv,
      alt: 'SUV cruising on scenic Pakistani northern highway at sunset',
      eyebrow: 'Side-by-Side Specs & New Launches',
      headline: 'Compare New Models, Featured Rides & Highway Cruisers',
      subtitle:
        'Evaluate engine capacity, fuel economy in km/l, safety airbags, and live PKR market prices before you buy.',
      ctaLabel: 'Compare Vehicles',
      onCta: () => onNavigate('compare'),
    },
  ];

  useEffect(() => {
    if (carouselPaused) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [carouselPaused, heroSlides.length]);

  const currentHero = heroSlides[activeSlide] || heroSlides[0];

  const availableModels = make ? PAKISTAN_MAKES_MODELS[make] || [] : [];

  const featuredVehicles = vehicles
    .filter((v) => v.status === 'active')
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))
    .slice(0, 6);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onApplySearch({
      city,
      make,
      model,
      minPrice,
      maxPrice,
      minYear,
    });
  };

  const handleFavoriteClick = async (vehicle: Vehicle) => {
    if (!user) {
      setLoginIntent('user');
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }
    await toggleFavorite(vehicle);
  };

  const categories = [
    {
      label: 'Used Cars',
      sub: `${vehicles.length}+ verified ads`,
      icon: Car,
      action: () => onApplySearch({}),
    },
    {
      label: 'New Cars',
      sub: `${newCars.length} zero-meter models`,
      icon: Sparkles,
      action: () => onNavigate('new-cars'),
    },
    {
      label: 'SUVs & Crossovers',
      sub: 'Sportage, Tucson, H6',
      icon: ShieldCheck,
      action: () => onApplySearch({ bodyType: 'SUV' }),
    },
    {
      label: 'Luxury Cars',
      sub: 'Above Rs. 80 Lacs',
      icon: Building2,
      action: () => onApplySearch({ minPrice: '8000000' }),
    },
    {
      label: 'Electric Cars',
      sub: 'BYD, MG & Zero-Emission',
      icon: Zap,
      action: () => onApplySearch({ fuelType: 'Electric' }),
    },
    {
      label: 'Hybrid Cars',
      sub: 'Prius, Aqua, H6 HEV',
      icon: Fuel,
      action: () => onApplySearch({ fuelType: 'Hybrid' }),
    },
  ];

  const showcaseCards = [
    {
      id: 'buy-cars',
      image: BANNER_IMAGES.carsShowroom,
      alt: 'Car showroom display for buying inspected vehicles',
      title: 'Buy Verified Cars',
      subtitle: 'Sedans, hatchbacks, hybrids, and family SUVs across Pakistan.',
      actionLabel: 'Shop Cars',
      icon: Car,
      onClick: () => onApplySearch({}),
    },
    {
      id: 'bikes-hub',
      image: BANNER_IMAGES.bikesShowcase,
      alt: 'Motorcycles and street bikes available for buying and selling',
      title: 'Motorcycles & Bikes',
      subtitle: 'Explore commuter bikes, cafe racers, and sports motorcycles.',
      actionLabel: 'Post or Browse Bikes',
      icon: Bike,
      onClick: () => onNavigate('sell'),
    },
    {
      id: 'sell-fast',
      image: BANNER_IMAGES.buySellHandover,
      alt: 'Seller handing car and bike keys to verified buyer',
      title: 'Sell Your Car or Bike',
      subtitle: 'Register free, upload up to 10 photos, and reach buyers fast.',
      actionLabel: 'Post an Ad Now',
      icon: Handshake,
      onClick: () => onNavigate('sell'),
    },
  ];

  return (
    <div className="bg-white">
      {/* Moving Hero Banner Carousel + Advanced Search */}
      <section
        className="relative bg-[#0B192C] overflow-hidden"
        onMouseEnter={() => setCarouselPaused(true)}
        onMouseLeave={() => setCarouselPaused(false)}
      >
        {/* Animated Crossfade Backdrop Slides */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#06101E] via-[#0B192C] to-[#13294B]">
          {heroSlides.map((slide, idx) => {
            const isActive = idx === activeSlide;
            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-1000 ease-out motion-reduce:transition-none ${
                  isActive ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
                }`}
              >
                <img
                  src={slide.image}
                  alt={slide.alt}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover object-center opacity-60 transition-transform duration-[6500ms] ease-out motion-reduce:transition-none ${
                    isActive ? 'scale-105' : 'scale-100'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#06101E]/95 via-[#0B192C]/80 to-[#06101E]/65" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06101E]/95 via-transparent to-[#06101E]/55" />
              </div>
            );
          })}
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-18 lg:pb-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FB923C] mb-2.5">
                {currentHero.eyebrow}
              </div>
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-bold text-white leading-[1.1] tracking-tight text-balance">
                {currentHero.headline}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
                {currentHero.subtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={currentHero.onCta}
                  className="px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {currentHero.ctaLabel}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('sell')}
                  className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Post Car or Bike Ad
                </button>
              </div>
            </div>

            {/* Carousel Controls & Slide Thumbnails */}
            <div className="flex items-center gap-2 self-start lg:self-end">
              <button
                type="button"
                onClick={() =>
                  setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
                }
                aria-label="Previous showcase slide"
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5 px-2">
                {heroSlides.map((slide, idx) => {
                  const selected = idx === activeSlide;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Show slide ${idx + 1}: ${slide.eyebrow}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        selected ? 'w-8 bg-[#EA580C]' : 'w-2.5 bg-white/40 hover:bg-white/70'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev + 1) % heroSlides.length)}
                aria-label="Next showcase slide"
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setCarouselPaused((p) => !p)}
                aria-label={carouselPaused ? 'Play moving banner' : 'Pause moving banner'}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors cursor-pointer"
              >
                {carouselPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Search Interface */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-8 bg-white rounded-2xl p-4 sm:p-5 shadow-xl border border-slate-200/80"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-[#EA580C]"
                >
                  <option value="">All Cities</option>
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Make</label>
                <select
                  value={make}
                  onChange={(e) => {
                    setMake(e.target.value);
                    setModel('');
                  }}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-[#EA580C]"
                >
                  <option value="">All Makes</option>
                  {Object.keys(PAKISTAN_MAKES_MODELS).map((mk) => (
                    <option key={mk} value={mk}>
                      {mk}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Model</label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  disabled={!make}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-[#EA580C] disabled:opacity-60"
                >
                  <option value="">All Models</option>
                  {availableModels.map((md) => (
                    <option key={md} value={md}>
                      {md}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Min Price (PKR)</label>
                <select
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-[#EA580C]"
                >
                  <option value="">No Min</option>
                  <option value="1500000">Rs. 15 Lacs</option>
                  <option value="2500000">Rs. 25 Lacs</option>
                  <option value="4000000">Rs. 40 Lacs</option>
                  <option value="6000000">Rs. 60 Lacs</option>
                  <option value="8000000">Rs. 80 Lacs</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Max Price & Year</label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    aria-label="Maximum Price"
                    className="w-full h-11 px-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#EA580C]"
                  >
                    <option value="">Max PKR</option>
                    <option value="3500000">35 Lacs</option>
                    <option value="5500000">55 Lacs</option>
                    <option value="8000000">80 Lacs</option>
                    <option value="10000000">1 Crore</option>
                    <option value="15000000">1.5 Cr</option>
                  </select>
                  <select
                    value={minYear}
                    onChange={(e) => setMinYear(e.target.value)}
                    aria-label="Model Year"
                    className="w-full h-11 px-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#EA580C]"
                  >
                    <option value="">Year</option>
                    {[2025, 2024, 2023, 2022, 2021, 2020, 2018].map((yr) => (
                      <option key={yr} value={String(yr)}>
                        {yr}+
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full h-11 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Search className="w-4 h-4" />
                  Search Cars
                </button>
              </div>
            </div>

            {/* Popular Searches */}
            <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 mr-1">Popular searches:</span>
              {POPULAR_SEARCHES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onApplySearch({ make: item.make, model: item.model })}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-50 hover:text-[#EA580C] text-xs font-medium text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </form>
        </div>
      </section>

      {/* Cars & Bikes Buying & Selling Visual Showcase Banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {showcaseCards.map((card, idx) => {
            const Icon = card.icon;
            const isHighlighted = idx === activeSlide % showcaseCards.length;
            return (
              <div
                key={card.id}
                onClick={card.onClick}
                className={`group relative rounded-2xl overflow-hidden bg-[#0B192C] border transition-all duration-300 cursor-pointer aspect-[16/10] ${
                  isHighlighted
                    ? 'border-[#EA580C] shadow-lg'
                    : 'border-slate-200 hover:border-[#EA580C] hover:shadow-md'
                }`}
              >
                <img
                  src={card.image}
                  alt={card.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06101E]/95 via-[#06101E]/45 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#FB923C] mb-1">
                    <Icon className="w-4 h-4" />
                    <span>{card.actionLabel}</span>
                  </div>
                  <h2 className="font-display text-lg font-bold leading-snug">
                    {card.title}
                  </h2>
                  <p className="text-xs text-slate-200 mt-1 line-clamp-2">
                    {card.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {homepageBanners.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {homepageBanners.slice(0, 2).map((banner) => (
              <div
                key={banner.id}
                className="bg-[#0B192C] text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-800"
              >
                <div>
                  <h2 className="font-display text-lg font-bold">{banner.title}</h2>
                  <p className="text-xs text-slate-300 mt-1">{banner.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(banner.targetPage)}
                  className="px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {banner.ctaLabel}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Used Cars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
              Featured Used Cars
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Inspected private and dealership vehicles across major Pakistani cities
            </p>
          </div>
          <button
            type="button"
            onClick={() => onApplySearch({})}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#EA580C] hover:text-[#C2410C] cursor-pointer whitespace-nowrap"
          >
            View all used cars
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredVehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              isFavorite={favorites.some((f) => f.vehicleId === vehicle.id)}
              isCompared={compareIds.includes(vehicle.id)}
              onViewDetails={onViewVehicle}
              onToggleFavorite={handleFavoriteClick}
              onToggleCompare={onToggleCompareVehicle}
            />
          ))}
        </div>
      </section>

      {/* Browse by Category */}
      <section className="bg-slate-50 border-y border-slate-200/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
              Browse by Category
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Jump directly to your preferred body style, fuel technology, or budget tier
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.label}
                  type="button"
                  onClick={cat.action}
                  className="group text-left bg-white border border-slate-200 hover:border-[#EA580C] rounded-2xl p-5 transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-orange-50 text-[#0B192C] group-hover:text-[#EA580C] flex items-center justify-center mb-3.5 transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-sm font-semibold text-[#0B192C]">
                    {cat.label}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">{cat.sub}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* New Cars in Pakistan */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
              New Cars in Pakistan
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Latest ex-factory prices, official variants, and booking availability
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('new-cars')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#EA580C] hover:text-[#C2410C] cursor-pointer whitespace-nowrap"
          >
            Explore new car catalog
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {newCars.slice(0, 4).map((car) => (
            <article
              key={car.id}
              onClick={() => onViewNewCar(car)}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer flex flex-col"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src={car.image}
                  alt={`${car.year} ${car.make} ${car.model}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <span>{car.make}</span>
                    <span aria-hidden="true">·</span>
                    <span>{car.availability}</span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-semibold text-[#0B192C]">
                    {car.make} {car.model}
                  </h3>
                  <p className="text-xs text-slate-500 truncate">{car.variant}</p>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <p className="font-mono text-sm font-bold text-[#0B192C] tabular-nums">
                    {formatPKR(car.pricePkr)}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {formatShortPKR(car.pricePkr)} · {car.fuelEconomyKmpl}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Car Comparison Builder */}
      <section className="bg-[#0B192C] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-balance">
                Compare Cars Side by Side
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
                Evaluate horsepower, torque, ground clearance, fuel economy in km/l, airbags, and ex-factory PKR pricing across up to four vehicles.
              </p>
            </div>

            <div className="lg:col-span-7 bg-white/10 border border-white/15 rounded-2xl p-5 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    First Vehicle
                  </label>
                  <select
                    value={compareLeft}
                    onChange={(e) => setCompareLeft(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-white text-slate-900 text-sm font-medium focus:outline-none"
                  >
                    {newCars.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.make} {c.model} ({c.variant})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Second Vehicle
                  </label>
                  <select
                    value={compareRight}
                    onChange={(e) => setCompareRight(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-white text-slate-900 text-sm font-medium focus:outline-none"
                  >
                    {newCars.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.make} {c.model} ({c.variant})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const selected = [compareLeft, compareRight].filter(Boolean);
                    onCompareVehicles(selected);
                  }}
                  className="h-11 px-5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Scale className="w-4 h-4" />
                  Compare Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Automotive News & Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
              Automotive News & Buying Guides
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Road tests, maintenance checklists, and industry developments in Pakistan
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('news')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#EA580C] hover:text-[#C2410C] cursor-pointer whitespace-nowrap"
          >
            Read all stories
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {articles.slice(0, 4).map((article) => (
            <article
              key={article.id}
              onClick={() => onViewArticle(article)}
              className="group bg-white border border-slate-200 rounded-2xl overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer flex flex-col"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src={article.coverImage}
                  alt={article.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-slate-500 flex items-center gap-1.5 mb-1.5">
                    <span className="font-medium text-[#EA580C]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTimeMinutes} min read</span>
                  </div>
                  <h3 className="font-display text-sm font-semibold text-[#0B192C] leading-snug line-clamp-2 group-hover:text-[#EA580C] transition-colors">
                    {article.title}
                  </h3>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
                  <span>{article.authorName}</span>
                  <span>{formatDateDisplay(article.createdAt)}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Featured Dealerships */}
      <section className="bg-slate-50 border-t border-slate-200/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
                Verified Car Dealerships
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Established showrooms offering inspected inventory and documentation support
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dealers')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#EA580C] hover:text-[#C2410C] cursor-pointer whitespace-nowrap"
            >
              View all dealers
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {dealers.slice(0, 4).map((dealer) => (
              <div
                key={dealer.id}
                onClick={() => onApplySearch({ city: dealer.city, sellerType: 'dealer' })}
                className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-[#EA580C] transition-colors cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {dealer.city}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#0B192C]">
                    {dealer.showroomName}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {dealer.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                  <span>Est. {dealer.establishedYear}</span>
                  <span>{dealer.totalSales}+ cars sold</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
