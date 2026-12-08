import { useEffect, useMemo, useState } from 'react';
import { Plus, Scale, X } from 'lucide-react';
import { useMarketplace } from '../contexts/FirebaseContext';
import {
  analyzeComparisonOnServer,
  ComparisonAnalysisResult,
} from '../services/apiClient';
import { formatEngineCc, formatPKR } from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';

interface CompareCarsPageProps {
  selectedIds: string[];
  onUpdateIds: (ids: string[]) => void;
}

interface ComparableItem {
  id: string;
  label: string;
  subtitle: string;
  image: string;
  pricePkr: number;
  engine: string;
  horsepower: string;
  torque: string;
  transmission: string;
  fuelEconomy: string;
  dimensions: string;
  groundClearance: string;
  safetyFeatures: string;
  infotainment: string;
  airbags: string;
  warranty: string;
}

export function CompareCarsPage({ selectedIds, onUpdateIds }: CompareCarsPageProps) {
  const { newCars, vehicles } = useMarketplace();

  const allOptions: ComparableItem[] = useMemo(() => {
    const newCarItems: ComparableItem[] = newCars.map((c) => ({
      id: c.id,
      label: `${c.make} ${c.model}`,
      subtitle: `${c.year} New · ${c.variant}`,
      image: c.image,
      pricePkr: c.pricePkr,
      engine: formatEngineCc(c.engineCc, c.fuelType),
      horsepower: c.horsepower,
      torque: c.torqueNm,
      transmission: c.transmission,
      fuelEconomy: c.fuelEconomyKmpl,
      dimensions: c.dimensions,
      groundClearance: `${c.groundClearanceMm} mm`,
      safetyFeatures: c.safetyFeatures.join(', '),
      infotainment: c.infotainment,
      airbags: `${c.airbags} Airbags`,
      warranty: c.warranty,
    }));

    const usedItems: ComparableItem[] = vehicles
      .filter((v) => v.status === 'active')
      .map((v) => ({
        id: v.id,
        label: `${v.year} ${v.make} ${v.model}`,
        subtitle: `Used · ${v.city} · ${v.mileageKm.toLocaleString()} km`,
        image: v.images[0],
        pricePkr: v.pricePkr,
        engine: formatEngineCc(v.engineCc, v.fuelType),
        horsepower: v.fuelType === 'Electric' ? '201 hp Electric' : 'Standard Factory Output',
        torque: v.fuelType === 'Electric' ? '310 Nm Instant' : 'Standard Factory Torque',
        transmission: v.transmission,
        fuelEconomy: v.fuelType === 'Hybrid' ? '18–22 km/l' : v.fuelType === 'Electric' ? '400+ km/charge' : '11–16 km/l',
        dimensions: `${v.bodyType} (${v.assembly} Spec)`,
        groundClearance: v.bodyType === 'SUV' ? '175–185 mm' : '155–170 mm',
        safetyFeatures: `ABS, Immobilizer, Condition ${v.condition.exterior}/10`,
        infotainment: 'Factory Infotainment / Reverse Camera',
        airbags: v.assembly === 'Imported' ? '4–6 Airbags' : '2+ Airbags',
        warranty: v.year >= 2024 ? 'Manufacturer Balance' : 'Used Inspection Guarantee',
      }));

    return [...newCarItems, ...usedItems];
  }, [newCars, vehicles]);

  const activeSlots = useMemo(
    () =>
      selectedIds
        .slice(0, 4)
        .map((id) => allOptions.find((o) => o.id === id))
        .filter(Boolean) as ComparableItem[],
    [selectedIds, allOptions]
  );

  const slotsKey = activeSlots.map((s) => `${s.id}:${s.pricePkr}`).join('|');
  const [analysis, setAnalysis] = useState<ComparisonAnalysisResult | null>(null);

  useEffect(() => {
    if (activeSlots.length < 2) {
      setAnalysis(null);
      return;
    }
    let cancelled = false;
    analyzeComparisonOnServer(
      activeSlots.map((slot) => ({
        id: slot.id,
        label: slot.label,
        pricePkr: slot.pricePkr,
        engineCc: parseInt(slot.engine, 10) || 0,
        airbags: parseInt(slot.airbags, 10) || 2,
        groundClearanceMm: parseInt(slot.groundClearance, 10) || 165,
        fuelType: slot.fuelEconomy.includes('charge')
          ? 'Electric'
          : slot.fuelEconomy.includes('18–22') || slot.fuelEconomy.includes('22')
            ? 'Hybrid'
            : 'Petrol',
      }))
    )
      .then((res) => {
        if (!cancelled) setAnalysis(res);
      })
      .catch(() => {
        if (!cancelled) setAnalysis(null);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotsKey]);

  const handleSelectSlot = (slotIdx: number, newId: string) => {
    const next = [...selectedIds];
    next[slotIdx] = newId;
    onUpdateIds(Array.from(new Set(next.filter(Boolean))).slice(0, 4));
  };

  const handleAddSlot = () => {
    const unused = allOptions.find((o) => !selectedIds.includes(o.id));
    if (unused && selectedIds.length < 4) {
      onUpdateIds([...selectedIds, unused.id]);
    }
  };

  const handleRemoveSlot = (idToRemove: string) => {
    onUpdateIds(selectedIds.filter((id) => id !== idToRemove));
  };

  const rows: { label: string; key: keyof ComparableItem }[] = [
    { label: 'Engine / Displacement', key: 'engine' },
    { label: 'Horsepower', key: 'horsepower' },
    { label: 'Torque', key: 'torque' },
    { label: 'Transmission', key: 'transmission' },
    { label: 'Fuel Economy', key: 'fuelEconomy' },
    { label: 'Dimensions', key: 'dimensions' },
    { label: 'Ground Clearance', key: 'groundClearance' },
    { label: 'Safety Features', key: 'safetyFeatures' },
    { label: 'Infotainment', key: 'infotainment' },
    { label: 'Airbags', key: 'airbags' },
    { label: 'Warranty', key: 'warranty' },
  ];

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <SeoHead
        title="Compare Cars in Pakistan — Specs, PKR Prices & Features | Move Wheels"
        description="Compare up to four new or used cars side by side on Move Wheels: PKR price, horsepower, torque, fuel economy in km/l, ground clearance, airbags, and warranty."
        canonicalPath="/compare"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C] flex items-center gap-2.5">
              <Scale className="w-7 h-7 text-[#EA580C]" />
              Compare Vehicles Side by Side
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Select up to 4 new or used cars to compare prices, performance, safety, and dimensions.
            </p>
          </div>
          {selectedIds.length < 4 && (
            <button
              type="button"
              onClick={handleAddSlot}
              className="px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Vehicle ({selectedIds.length}/4)
            </button>
          )}
        </div>

        {analysis && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Lowest Price
              </div>
              <div className="font-display text-sm font-bold text-[#0B192C] mt-1">
                {analysis.highlights.mostAffordableLabel}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Highest Airbag Protection
              </div>
              <div className="font-display text-sm font-bold text-[#0B192C] mt-1">
                {analysis.highlights.mostAirbagsLabel}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Best Ground Clearance
              </div>
              <div className="font-display text-sm font-bold text-[#0B192C] mt-1">
                {analysis.highlights.highestGroundClearanceLabel}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Top Efficiency Pick
              </div>
              <div className="font-display text-sm font-bold text-[#EA580C] mt-1">
                {analysis.highlights.mostEfficientLabel}
              </div>
            </div>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="w-48 p-5 align-top bg-slate-50 text-xs font-semibold text-slate-500">
                  Specifications
                </th>
                {activeSlots.map((item, idx) => (
                  <th key={item.id} className="p-4 align-top border-l border-slate-100 w-64">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <select
                        value={item.id}
                        onChange={(e) => handleSelectSlot(idx, e.target.value)}
                        className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 bg-slate-50"
                      >
                        {allOptions.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label} ({opt.subtitle.split('·')[0].trim()})
                          </option>
                        ))}
                      </select>
                      {activeSlots.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(item.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label="Remove from comparison"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 mb-3">
                      <img
                        src={item.image}
                        alt={item.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="font-display text-sm font-bold text-[#0B192C]">
                      {item.label}
                    </div>
                    <div className="text-xs font-normal text-slate-500 mt-0.5 truncate">
                      {item.subtitle}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              <tr className="bg-orange-50/40">
                <td className="p-4 font-semibold text-slate-700 bg-slate-50">Price (PKR)</td>
                {activeSlots.map((item) => (
                  <td key={item.id} className="p-4 border-l border-slate-100 font-mono font-bold text-[#EA580C] tabular-nums">
                    {formatPKR(item.pricePkr)}
                  </td>
                ))}
              </tr>
              {rows.map((row) => (
                <tr key={row.key} className="hover:bg-slate-50/70">
                  <td className="p-4 font-medium text-slate-600 bg-slate-50 text-xs">{row.label}</td>
                  {activeSlots.map((item) => (
                    <td key={item.id} className="p-4 border-l border-slate-100 text-xs sm:text-sm text-[#0B192C] tabular-nums">
                      {String(item[row.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
