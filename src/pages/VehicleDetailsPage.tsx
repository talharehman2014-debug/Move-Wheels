import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CarFront,
  CheckCircle2,
  Flag,
  Fuel,
  Gauge,
  Heart,
  MapPin,
  MessageSquare,
  Phone,
  Scale,
  Settings2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useMarketplace } from '../contexts/FirebaseContext';
import { Vehicle } from '../types/marketplace';
import {
  buildWhatsAppUrl,
  formatDateDisplay,
  formatEngineCc,
  formatKm,
  formatPKR,
  formatShortPKR,
} from '../utils/formatters';
import { VehicleCard } from '../components/VehicleCard';
import { SeoHead } from '../components/SeoHead';

interface VehicleDetailsPageProps {
  vehicle: Vehicle;
  onBack: () => void;
  onViewVehicle: (vehicle: Vehicle) => void;
  compareIds: string[];
  onToggleCompareVehicle: (vehicle: Vehicle) => void;
}

export function VehicleDetailsPage({
  vehicle,
  onBack,
  onViewVehicle,
  compareIds,
  onToggleCompareVehicle,
}: VehicleDetailsPageProps) {
  const {
    vehicles,
    favorites,
    toggleFavorite,
    sendInquiry,
    submitReport,
    user,
    userProfile,
    signInWithGoogle,
  } = useMarketplace();

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [showPhone, setShowPhone] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const [senderName, setSenderName] = useState(userProfile?.displayName || user?.displayName || '');
  const [senderPhone, setSenderPhone] = useState(userProfile?.phone || '+923001234567');
  const [message, setMessage] = useState(
    `Assalam-o-Alaikum, I am interested in your ${vehicle.year} ${vehicle.title} listed on Move Wheels. Is it still available?`
  );
  const [inquirySent, setInquirySent] = useState(false);
  const [sendingInquiry, setSendingInquiry] = useState(false);

  const [reportReason, setReportReason] = useState('Incorrect Price or Mileage');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSent, setReportSent] = useState(false);

  const isFavorite = favorites.some((f) => f.vehicleId === vehicle.id);
  const isCompared = compareIds.includes(vehicle.id);

  const similarVehicles = vehicles
    .filter((v) => v.id !== vehicle.id && v.status === 'active' && (v.bodyType === vehicle.bodyType || v.make === vehicle.make))
    .slice(0, 3);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSendingInquiry(true);
    try {
      await sendInquiry({
        vehicleId: vehicle.id,
        vehicleTitle: vehicle.title,
        recipientId: vehicle.sellerId,
        senderName: senderName || user.displayName || 'Buyer',
        senderPhone,
        senderEmail: user.email || 'buyer@movewheels.pk',
        message,
      });
      setInquirySent(true);
      setTimeout(() => {
        setInquiryOpen(false);
        setInquirySent(false);
      }, 1500);
    } finally {
      setSendingInquiry(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    await submitReport({
      vehicleId: vehicle.id,
      vehicleTitle: vehicle.title,
      reason: reportReason,
      details: reportDetails || reportReason,
    });
    setReportSent(true);
    setTimeout(() => {
      setReportOpen(false);
      setReportSent(false);
      setReportDetails('');
    }, 1500);
  };

  const handleFavorite = async () => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    await toggleFavorite(vehicle);
  };

  const waUrl = buildWhatsAppUrl(
    vehicle.sellerPhone,
    `Assalam-o-Alaikum, I saw your ${vehicle.year} ${vehicle.title} (${formatPKR(vehicle.pricePkr)}) on Move Wheels.`
  );

  return (
    <div className="bg-slate-50 min-h-screen pb-24 lg:pb-14 pt-6">
      <SeoHead
        title={`${vehicle.year} ${vehicle.title} for Sale in ${vehicle.city} — Move Wheels`}
        description={`${vehicle.year} ${vehicle.title} in ${vehicle.city}. ${formatPKR(vehicle.pricePkr)}, ${formatKm(vehicle.mileageKm)}, ${vehicle.transmission}, ${vehicle.fuelType}.`}
        canonicalPath={`/cars/${vehicle.id}`}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Vehicle',
          name: `${vehicle.year} ${vehicle.title}`,
          brand: vehicle.make,
          model: vehicle.model,
          vehicleModelDate: vehicle.year,
          mileageFromOdometer: {
            '@type': 'QuantitativeValue',
            value: vehicle.mileageKm,
            unitCode: 'KMT',
          },
          fuelType: vehicle.fuelType,
          vehicleTransmission: vehicle.transmission,
          offers: {
            '@type': 'Offer',
            price: vehicle.pricePkr,
            priceCurrency: 'PKR',
            availability: 'https://schema.org/InStock',
          },
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B192C] mb-5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to listings
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Main Content */}
          <div className="lg:col-span-8 space-y-6">
            {/* Gallery */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="aspect-[16/10] bg-slate-100 relative">
                {vehicle.images[activeImgIdx] ? (
                  <img
                    src={vehicle.images[activeImgIdx]}
                    alt={`${vehicle.title} view ${activeImgIdx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <CarFront className="w-16 h-16" />
                  </div>
                )}
              </div>

              {vehicle.images.length > 1 && (
                <div className="p-3 border-t border-slate-100 flex items-center gap-2.5 overflow-x-auto">
                  {vehicle.images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImgIdx(i)}
                      className={`w-20 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                        activeImgIdx === i ? 'border-[#EA580C]' : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt={`Thumbnail ${i + 1}`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Key Overview */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span>{vehicle.make}</span>
                    <span aria-hidden="true">·</span>
                    <span>{vehicle.assembly} Assembly</span>
                    <span aria-hidden="true">·</span>
                    <span>Posted {formatDateDisplay(vehicle.createdAt)}</span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C] mt-1">
                    {vehicle.year} {vehicle.title}
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-600 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    {vehicle.city} (Registered in {vehicle.regCity})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleFavorite}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      isFavorite
                        ? 'border-red-200 bg-red-50 text-red-600'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                    {isFavorite ? 'Saved' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleCompareVehicle(vehicle)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      isCompared
                        ? 'border-[#EA580C] bg-orange-50 text-[#EA580C]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Scale className="w-4 h-4" />
                    {isCompared ? 'Compared' : 'Compare'}
                  </button>
                </div>
              </div>

              {/* Quick Spec Strip */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-slate-100">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-slate-400 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">Model Year</div>
                    <div className="text-sm font-semibold text-[#0B192C] tabular-nums">{vehicle.year}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Gauge className="w-5 h-5 text-slate-400 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">Mileage</div>
                    <div className="text-sm font-semibold text-[#0B192C] tabular-nums">{formatKm(vehicle.mileageKm)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Fuel className="w-5 h-5 text-slate-400 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">Fuel Type</div>
                    <div className="text-sm font-semibold text-[#0B192C]">{vehicle.fuelType}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Settings2 className="w-5 h-5 text-slate-400 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">Transmission</div>
                    <div className="text-sm font-semibold text-[#0B192C]">{vehicle.transmission}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Full Specifications Table */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="font-display text-lg font-bold text-[#0B192C] mb-4">
                Vehicle Specifications & Condition
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
                {[
                  ['Registered In', vehicle.regCity],
                  ['Registration Year', String(vehicle.regYear)],
                  ['Color', vehicle.color],
                  ['Body Type', vehicle.bodyType],
                  ['Engine Capacity', formatEngineCc(vehicle.engineCc, vehicle.fuelType)],
                  ['Assembly', vehicle.assembly],
                  ['Accident History', vehicle.condition.accidentHistory],
                  ['Previous Owners', String(vehicle.condition.previousOwners)],
                  ['Engine Rating', `${vehicle.condition.engine} / 10`],
                  ['Exterior Rating', `${vehicle.condition.exterior} / 10`],
                  ['Interior Rating', `${vehicle.condition.interior} / 10`],
                  ['Drive Side', 'Right-Hand Drive (Pakistan Spec)'],
                ].map(([label, val]) => (
                  <div key={label} className="flex items-center justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500">{label}</span>
                    <span className="font-semibold text-[#0B192C] tabular-nums">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Seller Description */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="font-display text-lg font-bold text-[#0B192C] mb-3">
                Seller Remarks
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {vehicle.description}
              </p>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">Ad Reference: {vehicle.id}</span>
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600 cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Report this listing
                </button>
              </div>
            </div>
          </div>

          {/* Right Sticky Purchase & Contact Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-22 space-y-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="text-xs font-medium text-slate-500">
                {vehicle.negotiable ? 'Asking Price (Negotiable)' : 'Fixed Asking Price'}
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-bold text-[#0B192C] mt-1 tabular-nums">
                {formatPKR(vehicle.pricePkr)}
              </div>
              <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {formatShortPKR(vehicle.pricePkr)}
              </div>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setShowPhone((s) => !s)}
                  className="w-full py-3 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Phone className="w-4 h-4" />
                  {showPhone ? vehicle.sellerPhone : 'Show Seller Phone Number'}
                </button>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  WhatsApp Inquiry
                </a>

                <button
                  type="button"
                  onClick={() => setInquiryOpen(true)}
                  className="w-full py-3 px-4 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  Message Seller
                </button>
              </div>

              {/* Seller Profile Card */}
              <div className="mt-6 pt-5 border-t border-slate-100">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-slate-500">
                      {vehicle.sellerType === 'dealer' ? 'Verified Showroom' : 'Private Seller'}
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#0B192C] mt-0.5">
                      {vehicle.sellerName}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">{vehicle.city}, Pakistan</p>
                  </div>
                  {vehicle.sellerVerified && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      Verified
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#0B192C] shrink-0 mt-0.5" />
                <span>
                  Always inspect the vehicle in daylight and verify Excise smart card & biometric transfer before making payment.
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* Similar Vehicles */}
        {similarVehicles.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-2xl font-bold text-[#0B192C] mb-6">
              Similar Vehicles in Pakistan
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {similarVehicles.map((sim) => (
                <VehicleCard
                  key={sim.id}
                  vehicle={sim}
                  isFavorite={favorites.some((f) => f.vehicleId === sim.id)}
                  isCompared={compareIds.includes(sim.id)}
                  onViewDetails={onViewVehicle}
                  onToggleFavorite={handleFavorite}
                  onToggleCompare={onToggleCompareVehicle}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Bar (<= 15% height) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 px-4 py-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="font-mono text-sm font-bold text-[#0B192C] tabular-nums truncate">
            {formatPKR(vehicle.pricePkr)}
          </div>
          <div className="text-[11px] text-slate-500 truncate">{vehicle.city}</div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold"
          >
            WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setInquiryOpen(true)}
            className="px-3.5 py-2.5 rounded-lg bg-[#EA580C] text-white text-xs font-semibold cursor-pointer"
          >
            Contact
          </button>
        </div>
      </div>

      {/* Inquiry Modal */}
      {inquiryOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#0B192C]">Message Seller</h3>
              <button type="button" onClick={() => setInquiryOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {inquirySent ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                <p className="font-semibold text-[#0B192C]">Inquiry sent to {vehicle.sellerName}</p>
                <p className="text-xs text-slate-500 mt-1">Track replies in your Account Dashboard.</p>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Mobile (+92)</label>
                  <input
                    type="tel"
                    required
                    value={senderPhone}
                    onChange={(e) => setSenderPhone(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sendingInquiry}
                  className="w-full py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
                >
                  {user ? (sendingInquiry ? 'Sending...' : 'Send Inquiry') : 'Sign In with Google & Send'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#0B192C]">Report Listing</h3>
              <button type="button" onClick={() => setReportOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            {reportSent ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                <p className="font-semibold text-[#0B192C]">Report submitted to moderation team</p>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Reason</label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    <option>Incorrect Price or Mileage</option>
                    <option>Vehicle Already Sold</option>
                    <option>Suspected Fraud or Duplicate Ad</option>
                    <option>Inappropriate Photos or Description</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Details</label>
                  <textarea
                    rows={3}
                    required
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Provide brief details for our moderators..."
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
                >
                  {user ? 'Submit Report' : 'Sign In & Report'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
