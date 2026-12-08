import { useMemo, useState } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, Filter, RotateCcw, Search, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { useMarketplace } from '../contexts/FirebaseContext';
import { PAKISTAN_CITIES, PAKISTAN_MAKES_MODELS } from '../data/pakistanCatalog';
import { Vehicle, VehicleSearchFilters } from '../types/marketplace';
import { VehicleCard } from '../components/VehicleCard';

interface BuyCarsPageProps {
  filters: VehicleSearchFilters;
  onChangeFilters: (next: VehicleSearchFilters) => void;
  onResetFilters: () => void;
  onViewVehicle: (vehicle: Vehicle) => void;
  compareIds: string[];
  onToggleCompareVehicle: (vehicle: Vehicle) => void;
}

const ITEMS_PER_PAGE = 9;

export function BuyCarsPage({
  filters,
  onChangeFilters,
  onResetFilters,
  onViewVehicle,
  compareIds,
  onToggleCompareVehicle,
}: BuyCarsPageProps) {
  const {
    vehicles,
    favorites,
    toggleFavorite,
    user,
    setAuthModalOpen,
    setAuthModalMode,
    setLoginIntent,
    dataLoading,
    savedSearches,
    saveSearchPreset,
    deleteSavedSearchPreset,
  } = useMarketplace();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [savingSearch, setSavingSearch] = useState(false);
  const [searchLabel, setSearchLabel] = useState('');
  const [showSavePrompt, setShowSavePrompt] = useState(false);

  const updateFilter = (key: keyof VehicleSearchFilters, value: string) => {
    setPage(1);
    if (key === 'make') {
      onChangeFilters({ ...filters, make: value, model: '' });
    } else {
      onChangeFilters({ ...filters, [key]: value });
    }
  };

  const filteredVehicles = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const minP = filters.minPrice ? Number(filters.minPrice) : 0;
    const maxP = filters.maxPrice ? Number(filters.maxPrice) : Infinity;
    const minY = filters.minYear ? Number(filters.minYear) : 0;
    const maxY = filters.maxYear ? Number(filters.maxYear) : 9999;
    const maxM = filters.maxMileage ? Number(filters.maxMileage) : Infinity;
    const minCc = filters.minEngineCc ? Number(filters.minEngineCc) : 0;
    const maxCc = filters.maxEngineCc ? Number(filters.maxEngineCc) : Infinity;

    const list = vehicles.filter((v) => {
      if (v.status !== 'active') return false;
      if (q) {
        const hay = `${v.title} ${v.make} ${v.model} ${v.variant || ''} ${v.city} ${v.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.city && v.city !== filters.city) return false;
      if (filters.make && v.make !== filters.make) return false;
      if (filters.model && v.model !== filters.model) return false;
      if (v.pricePkr < minP || v.pricePkr > maxP) return false;
      if (v.year < minY || v.year > maxY) return false;
      if (v.mileageKm > maxM) return false;
      if (filters.transmission && v.transmission !== filters.transmission) return false;
      if (filters.fuelType && v.fuelType !== filters.fuelType) return false;
      if (filters.bodyType && v.bodyType !== filters.bodyType) return false;
      if (filters.assembly && v.assembly !== filters.assembly) return false;
      if (filters.sellerType && v.sellerType !== filters.sellerType) return false;
      if (filters.regCity && v.regCity !== filters.regCity) return false;
      if (v.engineCc < minCc || v.engineCc > maxCc) return false;
      return true;
    });

    const sorted = [...list];
    switch (filters.sortBy) {
      case 'price_asc':
        sorted.sort((a, b) => a.pricePkr - b.pricePkr);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.pricePkr - a.pricePkr);
        break;
      case 'mileage_asc':
        sorted.sort((a, b) => a.mileageKm - b.mileageKm);
        break;
      case 'year_desc':
        sorted.sort((a, b) => b.year - a.year);
        break;
      default:
        sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
        break;
    }
    return sorted;
  }, [vehicles, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredVehicles.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filteredVehicles.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const availableModels = filters.make ? PAKISTAN_MAKES_MODELS[filters.make] || [] : [];

  const handleFavorite = async (vehicle: Vehicle) => {
    if (!user) {
      setLoginIntent('user');
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }
    await toggleFavorite(vehicle);
  };

  const handleSaveCurrentSearch = async () => {
    if (!user) {
      setLoginIntent('user');
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }
    const defaultName = [filters.make, filters.model, filters.city].filter(Boolean).join(' ') || 'Custom Pakistan Search';
    const finalName = searchLabel.trim() || defaultName;
    setSavingSearch(true);
    try {
      await saveSearchPreset(finalName, filters);
      setSearchLabel('');
      setShowSavePrompt(false);
    } finally {
      setSavingSearch(false);
    }
  };

  const FilterPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-[#0B192C] flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#EA580C]" />
          Filter Vehicles
        </h2>
        <button
          type="button"
          onClick={() => {
            setPage(1);
            onResetFilters();
          }}
          className="text-xs font-medium text-[#EA580C] hover:text-[#C2410C] inline-flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Keyword Search</label>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => updateFilter('query', e.target.value)}
            placeholder="e.g. Grande, RS Turbo, Lahore"
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#EA580C]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">City</label>
          <select
            value={filters.city}
            onChange={(e) => updateFilter('city', e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="">All Pakistan Cities</option>
            {PAKISTAN_CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Make</label>
          <select
            value={filters.make}
            onChange={(e) => updateFilter('make', e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="">All Makes</option>
            {Object.keys(PAKISTAN_MAKES_MODELS).map((mk) => (
              <option key={mk} value={mk}>{mk}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Model</label>
          <select
            value={filters.model}
            onChange={(e) => updateFilter('model', e.target.value)}
            disabled={!filters.make}
            className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm disabled:opacity-60"
          >
            <option value="">All Models</option>
            {availableModels.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Price Range (PKR)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            value={filters.minPrice}
            onChange={(e) => updateFilter('minPrice', e.target.value)}
            placeholder="Min PKR"
            className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
          />
          <input
            type="number"
            value={filters.maxPrice}
            onChange={(e) => updateFilter('maxPrice', e.target.value)}
            placeholder="Max PKR"
            className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Year Range</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            value={filters.minYear}
            onChange={(e) => updateFilter('minYear', e.target.value)}
            placeholder="From (e.g. 2018)"
            className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
          />
          <input
            type="number"
            value={filters.maxYear}
            onChange={(e) => updateFilter('maxYear', e.target.value)}
            placeholder="To (e.g. 2026)"
            className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Max Mileage (km)</label>
        <select
          value={filters.maxMileage}
          onChange={(e) => updateFilter('maxMileage', e.target.value)}
          className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
        >
          <option value="">Any Mileage</option>
          <option value="15000">Under 15,000 km</option>
          <option value="30000">Under 30,000 km</option>
          <option value="60000">Under 60,000 km</option>
          <option value="100000">Under 100,000 km</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Transmission</label>
          <select
            value={filters.transmission}
            onChange={(e) => updateFilter('transmission', e.target.value)}
            className="w-full h-10 px-2.5 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="">Any</option>
            <option value="Automatic">Automatic</option>
            <option value="CVT">CVT</option>
            <option value="DCT">DCT</option>
            <option value="Manual">Manual</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Fuel Type</label>
          <select
            value={filters.fuelType}
            onChange={(e) => updateFilter('fuelType', e.target.value)}
            className="w-full h-10 px-2.5 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="">Any</option>
            <option value="Petrol">Petrol</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Electric">Electric</option>
            <option value="Diesel">Diesel</option>
            <option value="CNG">CNG</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Body Type</label>
          <select
            value={filters.bodyType}
            onChange={(e) => updateFilter('bodyType', e.target.value)}
            className="w-full h-10 px-2.5 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="">Any</option>
            {['Sedan', 'Hatchback', 'SUV', 'Crossover', 'Pickup', 'MPV', 'Coupe'].map((bt) => (
              <option key={bt} value={bt}>{bt}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Assembly</label>
          <select
            value={filters.assembly}
            onChange={(e) => updateFilter('assembly', e.target.value)}
            className="w-full h-10 px-2.5 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="">Any</option>
            <option value="Local">Local</option>
            <option value="Imported">Imported</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Seller Type</label>
          <select
            value={filters.sellerType}
            onChange={(e) => updateFilter('sellerType', e.target.value)}
            className="w-full h-10 px-2.5 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="">All Sellers</option>
            <option value="individual">Individual</option>
            <option value="dealer">Dealer</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Reg. City</label>
          <select
            value={filters.regCity}
            onChange={(e) => updateFilter('regCity', e.target.value)}
            className="w-full h-10 px-2.5 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="">Any</option>
            {PAKISTAN_CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Engine Capacity (CC)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            value={filters.minEngineCc}
            onChange={(e) => updateFilter('minEngineCc', e.target.value)}
            placeholder="Min CC"
            className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
          />
          <input
            type="number"
            value={filters.maxEngineCc}
            onChange={(e) => updateFilter('maxEngineCc', e.target.value)}
            placeholder="Max CC"
            className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
              Used Cars for Sale in Pakistan
            </h1>
            <p className="text-sm text-slate-600 mt-1 tabular-nums">
              {filteredVehicles.length} {filteredVehicles.length === 1 ? 'listing' : 'listings'} available
              {filters.city ? ` in ${filters.city}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (!user) {
                  setLoginIntent('user');
                  setAuthModalMode('login');
                  setAuthModalOpen(true);
                } else {
                  setShowSavePrompt((s) => !s);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#EA580C] text-xs font-semibold text-[#0B192C] cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#EA580C]" />
              Save Search
            </button>

            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-800 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs font-medium text-slate-500 whitespace-nowrap">
                Sort by
              </label>
              <select
                id="sort-select"
                value={filters.sortBy}
                onChange={(e) => updateFilter('sortBy', e.target.value as any)}
                className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800"
              >
                <option value="latest">Latest Listings</option>
                <option value="price_asc">Lowest Price</option>
                <option value="price_desc">Highest Price</option>
                <option value="mileage_asc">Lowest Mileage</option>
                <option value="year_desc">Newest Model</option>
              </select>
            </div>
          </div>
        </div>

        {/* Save Search Prompt & Saved Presets */}
        {showSavePrompt && user && (
          <div className="mb-5 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="text"
              value={searchLabel}
              onChange={(e) => setSearchLabel(e.target.value)}
              placeholder="Name this search (e.g. Civic Lahore Under 85 Lac)"
              className="flex-1 h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#EA580C]"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={savingSearch}
                onClick={handleSaveCurrentSearch}
                className="px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {savingSearch ? 'Saving...' : 'Save Preset'}
              </button>
              <button
                type="button"
                onClick={() => setShowSavePrompt(false)}
                className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {savedSearches.length > 0 && (
          <div className="mb-5 bg-white border border-slate-200 rounded-2xl px-4 py-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">Saved Searches:</span>
            {savedSearches.map((preset) => (
              <div
                key={preset.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-medium text-[#0B192C]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    onChangeFilters(preset.filters);
                  }}
                  className="hover:text-[#EA580C] cursor-pointer"
                >
                  {preset.name}
                </button>
                <button
                  type="button"
                  onClick={() => deleteSavedSearchPreset(preset.id)}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                  aria-label={`Delete saved search ${preset.name}`}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 sticky top-22">
            {FilterPanel}
          </aside>

          {/* Results Grid */}
          <div className="lg:col-span-9">
            {dataLoading && vehicles.length === 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 rounded-2xl h-80 animate-pulse" />
                ))}
              </div>
            ) : paginated.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
                <h3 className="font-display text-lg font-semibold text-[#0B192C]">
                  No vehicles match these filters
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 max-w-md mx-auto">
                  Try widening your PKR price range, clearing the city filter, or resetting all filters to view all active cars.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    onResetFilters();
                  }}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C] transition-colors cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {paginated.map((vehicle) => (
                    <VehicleCard
                      key={vehicle.id}
                      vehicle={vehicle}
                      isFavorite={favorites.some((f) => f.vehicleId === vehicle.id)}
                      isCompared={compareIds.includes(vehicle.id)}
                      onViewDetails={onViewVehicle}
                      onToggleFavorite={handleFavorite}
                      onToggleCompare={onToggleCompareVehicle}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 disabled:opacity-40 cursor-pointer"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    {Array.from({ length: totalPages }).map((_, i) => {
                      const pNum = i + 1;
                      return (
                        <button
                          key={pNum}
                          type="button"
                          onClick={() => setPage(pNum)}
                          className={`w-10 h-10 rounded-xl text-sm font-semibold tabular-nums cursor-pointer ${
                            currentPage === pNum
                              ? 'bg-[#0B192C] text-white'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {pNum}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 disabled:opacity-40 cursor-pointer"
                      aria-label="Next page"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end lg:hidden">
          <div className="w-full max-w-sm bg-white h-full overflow-y-auto p-5">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200">
              <span className="font-display font-bold text-[#0B192C]">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-6 w-full py-3 rounded-xl bg-[#EA580C] text-white text-sm font-semibold cursor-pointer"
            >
              Show {filteredVehicles.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
