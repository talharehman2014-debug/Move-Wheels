import { useMemo, useState } from 'react';
import { CheckCircle2, MapPin, Phone, Star, Store } from 'lucide-react';
import { useMarketplace } from '../contexts/FirebaseContext';
import { PAKISTAN_CITIES } from '../data/pakistanCatalog';
import { buildWhatsAppUrl } from '../utils/formatters';
import { AppPage } from '../types/marketplace';
import { SeoHead } from '../components/SeoHead';

interface DealersPageProps {
  onNavigate: (page: AppPage) => void;
  onFilterCityCars: (city: string) => void;
}

export function DealersPage({ onNavigate, onFilterCityCars }: DealersPageProps) {
  const { dealers, dealerBranches } = useMarketplace();
  const [cityFilter, setCityFilter] = useState('');

  const filtered = useMemo(() => {
    return dealers.filter((d) => !cityFilter || d.city === cityFilter);
  }, [dealers, cityFilter]);

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <SeoHead
        title="Verified Car Dealerships & Showrooms in Pakistan — Move Wheels"
        description="Browse verified automotive showrooms across Karachi, Lahore, Islamabad, and Rawalpindi on Move Wheels."
        canonicalPath="/dealers"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0B192C] text-white rounded-2xl p-6 sm:p-8 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Verified Car Dealerships in Pakistan
            </h1>
            <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
              Connect with established showrooms offering inspected vehicles, auction sheet verification, and documentation assistance.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('dealer-portal')}
            className="px-5 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Store className="w-4 h-4" />
            Dealer Login / Register Showroom
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 mb-6">
          <p className="text-sm text-slate-600 tabular-nums">
            Showing {filtered.length} verified showrooms
          </p>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="">All Cities</option>
            {PAKISTAN_CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((dealer) => {
            const branches = dealerBranches.filter((b) => b.dealerId === dealer.id);
            return (
            <div key={dealer.id} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {dealer.city}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Est. {dealer.establishedYear}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {dealer.rating.toFixed(1)}
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#0B192C] mt-1">
                      {dealer.showroomName}
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    Verified
                  </span>
                </div>

                <p className="mt-2 text-xs text-slate-500">{dealer.address}</p>
                <p className="mt-3 text-sm text-slate-700 leading-relaxed">{dealer.description}</p>

                <div className="mt-4 text-xs text-slate-600">
                  <span className="font-semibold text-[#0B192C]">Specialties:</span>{' '}
                  {dealer.specialties.join(' · ')}
                </div>
                {branches.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                    <div className="font-semibold text-[#0B192C]">
                      Additional Branches ({branches.length}):
                    </div>
                    {branches.map((br) => (
                      <div key={br.id}>
                        {br.branchName} ({br.city}) · {br.phone}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-600 flex items-center gap-3 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {dealer.phone}
                  </span>
                  <span>{dealer.totalSales}+ vehicles sold</span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={buildWhatsAppUrl(dealer.whatsapp, `Assalam-o-Alaikum ${dealer.showroomName}, I found your showroom on Move Wheels.`)}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold"
                  >
                    WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => onFilterCityCars(dealer.city)}
                    className="px-3.5 py-2 rounded-lg bg-[#0B192C] text-white text-xs font-semibold cursor-pointer"
                  >
                    Browse {dealer.city} Cars
                  </button>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
