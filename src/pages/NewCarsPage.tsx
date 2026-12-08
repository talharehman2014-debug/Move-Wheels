import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  MinusCircle,
  PlusCircle,
  Scale,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useMarketplace } from '../contexts/FirebaseContext';
import { NewCar } from '../types/marketplace';
import { formatDateDisplay, formatEngineCc, formatPKR, formatShortPKR } from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';

interface NewCarsPageProps {
  selectedCar: NewCar | null;
  onSelectCar: (car: NewCar | null) => void;
  onAddToCompare: (carId: string) => void;
}

export function NewCarsPage({ selectedCar, onSelectCar, onAddToCompare }: NewCarsPageProps) {
  const { newCars, newCarReviews, submitNewCarReview, user, signInWithGoogle } = useMarketplace();
  const [makeFilter, setMakeFilter] = useState('');
  const [bodyFilter, setBodyFilter] = useState('');
  const [fuelFilter, setFuelFilter] = useState('');

  // Review form state
  const [rating, setRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  const makes = useMemo(() => Array.from(new Set(newCars.map((c) => c.make))), [newCars]);

  const filteredCars = useMemo(() => {
    return newCars.filter((c) => {
      if (makeFilter && c.make !== makeFilter) return false;
      if (bodyFilter && c.bodyType !== bodyFilter) return false;
      if (fuelFilter && c.fuelType !== fuelFilter) return false;
      return true;
    });
  }, [newCars, makeFilter, bodyFilter, fuelFilter]);

  if (selectedCar) {
    const carReviews = newCarReviews.filter((r) => r.carId === selectedCar.id);
    const avgRating = carReviews.length
      ? (carReviews.reduce((acc, r) => acc + r.rating, 0) / carReviews.length).toFixed(1)
      : '4.7';

    const handleReviewSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user) {
        await signInWithGoogle();
        return;
      }
      setSubmittingRev(true);
      try {
        await submitNewCarReview({
          carId: selectedCar.id,
          rating,
          title: revTitle,
          comment: revComment,
        });
        setRevTitle('');
        setRevComment('');
      } finally {
        setSubmittingRev(false);
      }
    };

    return (
      <div className="bg-slate-50 min-h-screen py-8">
        <SeoHead
          title={`${selectedCar.year} ${selectedCar.make} ${selectedCar.model} Price in Pakistan & Specs — Move Wheels`}
          description={`Explore ${selectedCar.year} ${selectedCar.make} ${selectedCar.model} ${selectedCar.variant} price (${formatPKR(selectedCar.pricePkr)}), specs, features, pros & cons, and owner reviews.`}
          canonicalPath={`/new-cars/${selectedCar.id}`}
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onSelectCar(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B192C] mb-5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            All New Cars in Pakistan
          </button>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto bg-slate-100">
              <img
                src={selectedCar.image}
                alt={`${selectedCar.make} ${selectedCar.model}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="text-xs text-slate-500 flex items-center gap-2">
                  <span>{selectedCar.year} Model</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-emerald-700">{selectedCar.availability}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {avgRating} ({carReviews.length} reviews)
                  </span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C] mt-1.5">
                  {selectedCar.make} {selectedCar.model}
                </h1>
                <p className="text-sm text-slate-600 mt-0.5">{selectedCar.variant}</p>

                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="text-xs text-slate-500">Ex-Factory Price (Pakistan)</div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-[#EA580C] tabular-nums mt-0.5">
                    {formatPKR(selectedCar.pricePkr)}
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums">{formatShortPKR(selectedCar.pricePkr)}</div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50">
                    <div className="text-slate-500">Engine / Power</div>
                    <div className="font-semibold text-[#0B192C] mt-0.5">{selectedCar.horsepower}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <div className="text-slate-500">Fuel Economy</div>
                    <div className="font-semibold text-[#0B192C] mt-0.5">{selectedCar.fuelEconomyKmpl}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <div className="text-slate-500">Transmission</div>
                    <div className="font-semibold text-[#0B192C] mt-0.5">{selectedCar.transmission}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <div className="text-slate-500">Warranty</div>
                    <div className="font-semibold text-[#0B192C] mt-0.5">{selectedCar.warranty}</div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onAddToCompare(selectedCar.id)}
                  className="px-5 py-3 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Scale className="w-4 h-4" />
                  Compare with Other Cars
                </button>
              </div>
            </div>
          </div>

          {/* Full Spec Sheet + Pros & Cons */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="font-display text-lg font-bold text-[#0B192C] mb-4">
                Technical Specifications
              </h2>
              <div className="divide-y divide-slate-100 text-sm">
                {[
                  ['Body Type', selectedCar.bodyType],
                  ['Fuel System', selectedCar.fuelType],
                  ['Displacement', formatEngineCc(selectedCar.engineCc, selectedCar.fuelType)],
                  ['Max Power', selectedCar.horsepower],
                  ['Max Torque', selectedCar.torqueNm],
                  ['Transmission', selectedCar.transmission],
                  ['Dimensions (L×W×H)', selectedCar.dimensions],
                  ['Ground Clearance', `${selectedCar.groundClearanceMm} mm`],
                  ['Airbags', `${selectedCar.airbags} Airbags`],
                  ['Infotainment', selectedCar.infotainment],
                ].map(([k, v]) => (
                  <div key={k} className="py-2.5 flex justify-between gap-4">
                    <span className="text-slate-500">{k}</span>
                    <span className="font-semibold text-[#0B192C] text-right tabular-nums">{v}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-600 mb-2">Key Safety Features</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                  {selectedCar.safetyFeatures.map((feat) => (
                    <li key={feat} className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-[#0B192C] mb-4">Pros & Cons</h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xs font-semibold text-emerald-700 mb-2">What We Like</h3>
                    <ul className="space-y-2 text-sm text-slate-700">
                      {selectedCar.pros.map((p) => (
                        <li key={p} className="flex items-start gap-2">
                          <PlusCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-3 border-t border-slate-100">
                    <h3 className="text-xs font-semibold text-amber-700 mb-2">Things to Consider</h3>
                    <ul className="space-y-2 text-sm text-slate-700">
                      {selectedCar.cons.map((c) => (
                        <li key={c} className="flex items-start gap-2">
                          <MinusCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* User Reviews */}
          <div className="mt-6 bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-[#0B192C] mb-4">
              Owner & User Reviews
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                {carReviews.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4">
                    No owner reviews posted yet for this variant. Be the first to share your ownership experience.
                  </p>
                ) : (
                  carReviews.map((rev) => (
                    <div key={rev.id} className="pb-4 border-b border-slate-100 last:border-b-0">
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span className="font-semibold text-[#0B192C]">{rev.userName}</span>
                        <span>{formatDateDisplay(rev.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-1 text-amber-500 mb-1">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                      <h4 className="text-sm font-semibold text-[#0B192C]">{rev.title}</h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleReviewSubmit} className="lg:col-span-5 bg-slate-50 rounded-xl p-5 space-y-3">
                <h3 className="font-display text-sm font-bold text-[#0B192C]">Write a Review</h3>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Rating</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm"
                  >
                    <option value={5}>5 Stars — Excellent</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Average</option>
                    <option value={2}>2 Stars — Below Average</option>
                    <option value={1}>1 Star — Poor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Review Title</label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                    placeholder="e.g. Smooth city drive & solid AC"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Your Experience</label>
                  <textarea
                    rows={3}
                    required
                    minLength={10}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Share fuel average, comfort, and service experience..."
                    className="w-full p-3 rounded-lg border border-slate-200 bg-white text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingRev}
                  className="w-full py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold cursor-pointer"
                >
                  {user ? (submittingRev ? 'Submitting...' : 'Post Review') : 'Sign In with Google to Post'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <SeoHead
        title="New Cars in Pakistan 2026 — Prices, Specs & Reviews | Move Wheels"
        description="Explore latest new car prices in PKR, official specifications, variants, and owner reviews across Toyota, Honda, Suzuki, Kia, Hyundai, Haval, and BYD in Pakistan."
        canonicalPath="/new-cars"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
              New Cars in Pakistan
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Ex-factory prices, technical specifications, and verified owner reviews
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <select
              value={makeFilter}
              onChange={(e) => setMakeFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
            >
              <option value="">All Brands</option>
              {makes.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select
              value={bodyFilter}
              onChange={(e) => setBodyFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
            >
              <option value="">All Body Types</option>
              <option value="Sedan">Sedan</option>
              <option value="Hatchback">Hatchback</option>
              <option value="SUV">SUV</option>
              <option value="Crossover">Crossover</option>
            </select>
            <select
              value={fuelFilter}
              onChange={(e) => setFuelFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
            >
              <option value="">All Fuels</option>
              <option value="Petrol">Petrol</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Electric">Electric</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCars.map((car) => (
            <article
              key={car.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all flex flex-col"
            >
              <div
                onClick={() => onSelectCar(car)}
                className="aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer"
              >
                <img
                  src={car.image}
                  alt={`${car.make} ${car.model}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <span>{car.make}</span>
                    <span aria-hidden="true">·</span>
                    <span>{car.bodyType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {car.availability}
                    </span>
                  </div>
                  <h2
                    onClick={() => onSelectCar(car)}
                    className="mt-1 font-display text-lg font-bold text-[#0B192C] cursor-pointer hover:text-[#EA580C]"
                  >
                    {car.make} {car.model}
                  </h2>
                  <p className="text-xs text-slate-500">{car.variant}</p>
                  <div className="mt-3 font-mono text-lg font-bold text-[#0B192C] tabular-nums">
                    {formatPKR(car.pricePkr)}
                  </div>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    {formatEngineCc(car.engineCc, car.fuelType)} · {car.fuelType} · {car.fuelEconomyKmpl}
                  </p>
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectCar(car)}
                    className="flex-1 py-2.5 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    Specs & Reviews
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddToCompare(car.id)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-[#EA580C] text-slate-700 hover:text-[#EA580C] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Scale className="w-3.5 h-3.5" />
                    Compare
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
