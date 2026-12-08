import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Lock,
  Save,
  Send,
  Sparkles,
  Store,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useMarketplace } from '../contexts/FirebaseContext';
import {
  CAR_IMAGES,
  PAKISTAN_CITIES,
  PAKISTAN_MAKES_MODELS,
} from '../data/pakistanCatalog';
import {
  AccidentHistory,
  AssemblyType,
  BodyType,
  FuelType,
  TransmissionType,
  Vehicle,
} from '../types/marketplace';
import {
  uploadVehicleImagesToApi,
  validateListingOnServer,
} from '../services/apiClient';
import {
  compressImageFile,
  formatPKR,
  formatShortPKR,
  isValidPakistanPhone,
} from '../utils/formatters';

interface SellCarPageProps {
  editingVehicle?: Vehicle | null;
  onComplete: (
    vehicleId: string,
    status: 'draft' | 'pending' | 'active',
    requestFeatured?: boolean
  ) => void;
  onCancel: () => void;
}

const STEPS = [
  'Vehicle Info',
  'Condition',
  'Pricing',
  'Photos',
  'Seller Details',
  'Preview & Publish',
];

const PHOTO_SLOTS = [
  'Front View',
  'Rear View',
  'Side View',
  'Interior',
  'Dashboard',
  'Engine Bay',
];

export function SellCarPage({ editingVehicle, onComplete, onCancel }: SellCarPageProps) {
  const {
    user,
    userProfile,
    isAdmin,
    myDealer,
    siteSettings,
    signInWithRole,
    setAuthModalOpen,
    setAuthModalMode,
    setLoginIntent,
    saveVehicleAd,
  } = useMarketplace();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requestFeatured, setRequestFeatured] = useState(false);

  // Step 1
  const [make, setMake] = useState(editingVehicle?.make || 'Toyota');
  const [model, setModel] = useState(editingVehicle?.model || 'Corolla');
  const [variant, setVariant] = useState(editingVehicle?.variant || 'Altis Grande X 1.8');
  const [year, setYear] = useState(editingVehicle?.year || 2022);
  const [regYear, setRegYear] = useState(editingVehicle?.regYear || 2022);
  const [engineCc, setEngineCc] = useState(editingVehicle?.engineCc ?? 1800);
  const [transmission, setTransmission] = useState<TransmissionType>(
    editingVehicle?.transmission || 'CVT'
  );
  const [fuelType, setFuelType] = useState<FuelType>(editingVehicle?.fuelType || 'Petrol');
  const [bodyType, setBodyType] = useState<BodyType>(editingVehicle?.bodyType || 'Sedan');
  const [assembly, setAssembly] = useState<AssemblyType>(editingVehicle?.assembly || 'Local');
  const [mileageKm, setMileageKm] = useState(editingVehicle?.mileageKm ?? 32000);
  const [color, setColor] = useState(editingVehicle?.color || 'Pearl White');
  const [city, setCity] = useState(editingVehicle?.city || userProfile?.city || 'Lahore');
  const [regCity, setRegCity] = useState(editingVehicle?.regCity || 'Lahore');

  // Step 2
  const [accidentHistory, setAccidentHistory] = useState<AccidentHistory>(
    editingVehicle?.condition.accidentHistory || 'None'
  );
  const [engineRating, setEngineRating] = useState(editingVehicle?.condition.engine || 9);
  const [exteriorRating, setExteriorRating] = useState(editingVehicle?.condition.exterior || 9);
  const [interiorRating, setInteriorRating] = useState(editingVehicle?.condition.interior || 9);
  const [previousOwners, setPreviousOwners] = useState(
    editingVehicle?.condition.previousOwners ?? 1
  );

  // Step 3
  const [pricePkr, setPricePkr] = useState(editingVehicle?.pricePkr || 5500000);
  const [negotiable, setNegotiable] = useState(editingVehicle?.negotiable ?? true);
  const [description, setDescription] = useState(
    editingVehicle?.description ||
      'Well maintained single-owner vehicle in genuine paint condition with complete dealership service history and verified smart card.'
  );

  // Step 4
  const [images, setImages] = useState<string[]>(
    editingVehicle?.images?.length ? editingVehicle.images : [CAR_IMAGES.corolla]
  );
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  // Step 5
  const [sellerName, setSellerName] = useState(
    editingVehicle?.sellerName || userProfile?.displayName || user?.displayName || ''
  );
  const [sellerPhone, setSellerPhone] = useState(
    editingVehicle?.sellerPhone || userProfile?.phone || '+923001234567'
  );
  const [sellerEmail, setSellerEmail] = useState(user?.email || '');

  const modelsForMake = PAKISTAN_MAKES_MODELS[make] || [];
  const generatedTitle = `${make} ${model}${variant ? ` ${variant}` : ''}`.slice(0, 120);

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setUploadingSlot('uploading');
    try {
      const selected = Array.from(files).slice(0, 10 - images.length);
      if (user) {
        try {
          const uploadedMeta = await uploadVehicleImagesToApi(selected);
          const urls = uploadedMeta.map((item) => item.url);
          setImages((prev) => [...prev, ...urls].slice(0, 10));
          return;
        } catch {
          // Fallback to client-side compressed data URLs if upload API is unavailable
        }
      }
      const uploaded: string[] = [];
      for (const file of selected) {
        const compressed = await compressImageFile(file);
        uploaded.push(compressed);
      }
      setImages((prev) => [...prev, ...uploaded].slice(0, 10));
    } catch (err: any) {
      setError(err?.message || 'Could not process selected image.');
    } finally {
      setUploadingSlot(null);
    }
  };

  const validateStep = (targetStep: number): boolean => {
    setError(null);
    if (step === 0 && targetStep > 0) {
      if (!make || !model || !color.trim()) {
        setError('Please enter make, model, and exterior color.');
        return false;
      }
    }
    if (step === 2 && targetStep > 2) {
      if (pricePkr < 50000) {
        setError('Asking price must be at least Rs. 50,000.');
        return false;
      }
      if (description.trim().length < 10) {
        setError('Please write at least 10 characters describing your vehicle.');
        return false;
      }
    }
    if (step === 3 && targetStep > 3) {
      if (images.length === 0) {
        setError('Please include at least one vehicle photograph.');
        return false;
      }
    }
    if (step === 4 && targetStep > 4) {
      if (sellerName.trim().length < 2) {
        setError('Please enter seller full name.');
        return false;
      }
      if (!isValidPakistanPhone(sellerPhone)) {
        setError('Please enter a valid Pakistani mobile number starting with +92 or 03.');
        return false;
      }
    }
    return true;
  };

  const handleStepChange = (nextStep: number) => {
    if (nextStep < step || validateStep(nextStep)) {
      setStep(nextStep);
    }
  };

  const handleSubmit = async (publishMode: 'draft' | 'publish') => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (!validateStep(5)) return;

    setSubmitting(true);
    setError(null);
    try {
      let sanitizedTitle = generatedTitle;
      let sanitizedDescription = description.trim();
      try {
        const validated = await validateListingOnServer({
          title: generatedTitle,
          make,
          model,
          variant: variant.trim(),
          year: Number(year),
          regYear: Number(regYear),
          pricePkr: Number(pricePkr),
          negotiable,
          mileageKm: Number(mileageKm),
          engineCc: Number(engineCc),
          transmission,
          fuelType,
          bodyType,
          assembly,
          color: color.trim(),
          city,
          regCity,
          description: description.trim(),
          sellerName: sellerName.trim(),
          sellerPhone: sellerPhone.trim(),
          images,
        });
        sanitizedTitle = validated.sanitizedTitle || generatedTitle;
        sanitizedDescription = validated.sanitizedDescription || description.trim();
      } catch (validationErr: any) {
        // Re-throw explicit API validation errors; fall back only when API endpoint is unavailable
        if (validationErr?.message && !String(validationErr.message).includes('JSON')) {
          // Check if server returned a structured 4xx validation message vs missing endpoint
          const msg = String(validationErr.message);
          if (!msg.includes('404') && !msg.includes('Failed to fetch')) {
            throw validationErr;
          }
        }
      }

      const targetStatus =
        publishMode === 'draft' ? 'draft' : isAdmin ? 'active' : 'pending';
      const id = await saveVehicleAd(
        {
          sellerName: sellerName.trim(),
          sellerType: myDealer?.verificationStatus === 'verified' ? 'dealer' : 'individual',
          sellerPhone: sellerPhone.trim(),
          title: sanitizedTitle,
          make,
          model,
          variant: variant.trim(),
          year: Number(year),
          regYear: Number(regYear),
          pricePkr: Number(pricePkr),
          negotiable,
          mileageKm: Number(mileageKm),
          engineCc: Number(engineCc),
          transmission,
          fuelType,
          bodyType,
          assembly,
          color: color.trim(),
          city,
          regCity,
          description: sanitizedDescription,
          images,
          condition: {
            accidentHistory,
            engine: Number(engineRating),
            exterior: Number(exteriorRating),
            interior: Number(interiorRating),
            previousOwners: Number(previousOwners),
          },
          status: targetStatus,
          featuredStatus:
            publishMode === 'publish' && requestFeatured ? 'pending_payment' : 'none',
        },
        editingVehicle?.id
      );
      onComplete(id, targetStatus, publishMode === 'publish' && requestFeatured);
    } catch (err: any) {
      setError(err?.message || 'Failed to save advertisement. Please check your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-slate-50 min-h-[75vh] py-14 px-4 flex items-center justify-center">
        <div className="max-w-xl w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-xs space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#EA580C] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0B192C]">
              Registration & Login Required to Post an Ad
            </h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Without registration and signing in, no user can enter or post an advertisement. Create your Move Wheels account (you will receive a Welcome email), log in with your username & password, or optionally continue with Google.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setLoginIntent('user');
                setAuthModalMode('register');
                setAuthModalOpen(true);
              }}
              className="py-3 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <User className="w-4 h-4" />
              Register to Post
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginIntent('user');
                setAuthModalMode('login');
                setAuthModalOpen(true);
              }}
              className="py-3 px-4 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              User Login
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginIntent('dealer');
                setAuthModalMode('login');
                setAuthModalOpen(true);
              }}
              className="py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-[#0B192C] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Store className="w-4 h-4 text-[#EA580C]" />
              Dealer Login
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500 pt-1">
            <button
              type="button"
              onClick={() => signInWithRole('user')}
              className="font-semibold text-[#0B192C] hover:underline cursor-pointer"
            >
              Continue with Google ID (Optional)
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => {
                setLoginIntent('admin');
                setAuthModalMode('login');
                setAuthModalOpen(true);
              }}
              className="font-semibold text-slate-700 hover:underline cursor-pointer"
            >
              Administrator Login
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={onCancel}
              className="hover:text-[#0B192C] cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if ((userProfile?.disabled || userProfile?.canPostAds === false) && !isAdmin) {
    return (
      <div className="bg-slate-50 min-h-[75vh] py-14 px-4 flex items-center justify-center">
        <div className="max-w-lg w-full bg-white border border-red-200 rounded-2xl p-8 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
          <h1 className="font-display text-xl font-bold text-[#0B192C]">
            {userProfile?.disabled
              ? 'Account Disabled by Administrator'
              : 'Ad Posting Permission Restricted'}
          </h1>
          <p className="text-sm text-slate-600">
            {userProfile?.disabled
              ? 'Your username and password access has been disabled by Move Wheels Administration.'
              : 'Your account does not currently have permission to post new advertisements. Please contact Move Wheels Administration to restore posting rights.'}
          </p>
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl bg-[#0B192C] text-white text-sm font-semibold cursor-pointer"
          >
            Return to Homepage
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
              {editingVehicle ? 'Edit Vehicle Advertisement' : 'Sell Your Car on Move Wheels'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Reach verified buyers across Karachi, Lahore, Islamabad, and all major cities of Pakistan.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-sm font-medium text-slate-600 hover:text-[#0B192C] cursor-pointer"
          >
            Cancel
          </button>
        </div>

        {/* Stepper */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 overflow-x-auto">
          <div className="flex items-center justify-between min-w-[540px] gap-2">
            {STEPS.map((label, idx) => {
              const active = idx === step;
              const done = idx < step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => handleStepChange(idx)}
                  className="flex items-center gap-2 text-left cursor-pointer group"
                >
                  <span
                    className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${
                      active
                        ? 'bg-[#EA580C] text-white'
                        : done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                  </span>
                  <span
                    className={`text-xs font-medium whitespace-nowrap ${
                      active ? 'text-[#0B192C] font-semibold' : 'text-slate-500'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Surface */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          {error && (
            <div className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: Vehicle Info */}
          {step === 0 && (
            <div className="space-y-5">
              <h2 className="font-display text-lg font-bold text-[#0B192C]">
                Step 1: Vehicle Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Make *</label>
                  <select
                    value={make}
                    onChange={(e) => {
                      const nextMake = e.target.value;
                      setMake(nextMake);
                      setModel((PAKISTAN_MAKES_MODELS[nextMake] || [''])[0]);
                    }}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {Object.keys(PAKISTAN_MAKES_MODELS).map((mk) => (
                      <option key={mk} value={mk}>{mk}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Model *</label>
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {modelsForMake.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Variant / Trim</label>
                  <input
                    type="text"
                    value={variant}
                    onChange={(e) => setVariant(e.target.value)}
                    placeholder="e.g. VXL AGS, Altis Grande"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Mfg. Year *</label>
                  <input
                    type="number"
                    min={1980}
                    max={2027}
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Reg. Year *</label>
                  <input
                    type="number"
                    min={1980}
                    max={2027}
                    value={regYear}
                    onChange={(e) => setRegYear(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Engine (CC)</label>
                  <input
                    type="number"
                    min={0}
                    max={8000}
                    value={engineCc}
                    onChange={(e) => setEngineCc(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Mileage (km) *</label>
                  <input
                    type="number"
                    min={0}
                    max={1500000}
                    value={mileageKm}
                    onChange={(e) => setMileageKm(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Transmission</label>
                  <select
                    value={transmission}
                    onChange={(e) => setTransmission(e.target.value as TransmissionType)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {['Automatic', 'CVT', 'DCT', 'Manual'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Fuel Type</label>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value as FuelType)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {['Petrol', 'Hybrid', 'Electric', 'Diesel', 'CNG'].map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Body Type</label>
                  <select
                    value={bodyType}
                    onChange={(e) => setBodyType(e.target.value as BodyType)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {['Sedan', 'Hatchback', 'SUV', 'Crossover', 'Pickup', 'MPV', 'Coupe'].map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Assembly</label>
                  <select
                    value={assembly}
                    onChange={(e) => setAssembly(e.target.value as AssemblyType)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="Local">Local</option>
                    <option value="Imported">Imported</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Exterior Color *</label>
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="e.g. Pearl White, Silver"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Car City *</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Registration City *</label>
                  <select
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Condition */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="font-display text-lg font-bold text-[#0B192C]">
                Step 2: Vehicle Condition
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Accident History
                  </label>
                  <select
                    value={accidentHistory}
                    onChange={(e) => setAccidentHistory(e.target.value as AccidentHistory)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="None">None (Bumper-to-Bumper Genuine)</option>
                    <option value="Minor Touchup">Minor Touchup (Cosmetic Paint)</option>
                    <option value="Major Accident">Major Accident Repaired</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Previous Owners
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    value={previousOwners}
                    onChange={(e) => setPreviousOwners(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
                <div>
                  <div className="flex justify-between text-xs font-medium mb-2">
                    <span className="text-slate-600">Engine Condition</span>
                    <span className="font-mono font-bold text-[#0B192C]">{engineRating}/10</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={engineRating}
                    onChange={(e) => setEngineRating(Number(e.target.value))}
                    className="w-full accent-[#EA580C]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-2">
                    <span className="text-slate-600">Exterior Paint & Body</span>
                    <span className="font-mono font-bold text-[#0B192C]">{exteriorRating}/10</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={exteriorRating}
                    onChange={(e) => setExteriorRating(Number(e.target.value))}
                    className="w-full accent-[#EA580C]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-2">
                    <span className="text-slate-600">Interior & Electronics</span>
                    <span className="font-mono font-bold text-[#0B192C]">{interiorRating}/10</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={interiorRating}
                    onChange={(e) => setInteriorRating(Number(e.target.value))}
                    className="w-full accent-[#EA580C]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Pricing */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-display text-lg font-bold text-[#0B192C]">
                Step 3: Asking Price & Description
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Asking Price (PKR) *
                  </label>
                  <input
                    type="number"
                    min={50000}
                    max={500000000}
                    step={25000}
                    value={pricePkr}
                    onChange={(e) => setPricePkr(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 font-mono text-base font-semibold tabular-nums"
                  />
                  <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                    Formatted: <strong className="text-[#0B192C]">{formatPKR(pricePkr)}</strong> ({formatShortPKR(pricePkr)})
                  </p>
                </div>

                <div className="flex items-center gap-3 h-11 px-4 rounded-xl border border-slate-200 bg-slate-50">
                  <input
                    id="negotiable-check"
                    type="checkbox"
                    checked={negotiable}
                    onChange={(e) => setNegotiable(e.target.checked)}
                    className="w-4 h-4 accent-[#EA580C]"
                  />
                  <label htmlFor="negotiable-check" className="text-sm font-medium text-slate-800 cursor-pointer">
                    Price is negotiable on spot
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Vehicle Description *
                </label>
                <textarea
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={2500}
                  placeholder="Describe service records, tyre condition, token tax status, and inspection details..."
                  className="w-full p-3.5 rounded-xl border border-slate-200 text-sm leading-relaxed focus:outline-none focus:border-[#EA580C]"
                />
                <p className="text-xs text-slate-400 mt-1 text-right tabular-nums">
                  {description.length}/2500
                </p>
              </div>
            </div>
          )}

          {/* STEP 4: Upload Images */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B192C]">
                    Step 4: Upload Vehicle Photographs
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add up to 10 clear photos (Front, Rear, Side, Interior, Dashboard, Engine).
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap">
                  <Upload className="w-4 h-4" />
                  {uploadingSlot ? 'Processing...' : 'Upload Photos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleImageUpload(e.target.files)}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {images.map((imgUrl, index) => (
                  <div
                    key={index}
                    className="relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group"
                  >
                    <img
                      src={imgUrl}
                      alt={PHOTO_SLOTS[index] || `Vehicle photo ${index + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 text-white text-[11px] font-medium">
                      {PHOTO_SLOTS[index] || `Extra ${index + 1}`}
                    </span>
                    {images.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== index))}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 text-red-600 hover:bg-white cursor-pointer"
                        aria-label="Remove photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}

                {images.length < 6 && (
                  <label className="aspect-[4/3] rounded-xl border-2 border-dashed border-slate-300 hover:border-[#EA580C] bg-slate-50 flex flex-col items-center justify-center text-slate-500 cursor-pointer transition-colors p-4 text-center">
                    <Camera className="w-6 h-6 mb-1.5 text-slate-400" />
                    <span className="text-xs font-medium">
                      Add {PHOTO_SLOTS[images.length] || 'Photo'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e.target.files)}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Quick verified sample studio shots */}
              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs font-medium text-slate-500 mb-2">
                  Or attach sample studio angle:
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(CAR_IMAGES).map(([key, url]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        if (!images.includes(url) && images.length < 10) {
                          setImages((prev) => [...prev, url]);
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 hover:border-[#EA580C] cursor-pointer capitalize"
                    >
                      + {key}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Seller Details */}
          {step === 4 && (
            <div className="space-y-5">
              <h2 className="font-display text-lg font-bold text-[#0B192C]">
                Step 5: Seller Contact Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Seller Name *
                  </label>
                  <input
                    type="text"
                    value={sellerName}
                    onChange={(e) => setSellerName(e.target.value)}
                    placeholder="Full Name or Showroom"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Pakistani Mobile / WhatsApp (+92) *
                  </label>
                  <input
                    type="tel"
                    value={sellerPhone}
                    onChange={(e) => setSellerPhone(e.target.value)}
                    placeholder="+923001234567"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Contact City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={sellerEmail}
                    onChange={(e) => setSellerEmail(e.target.value)}
                    placeholder="you@example.pk"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm bg-slate-50"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: Preview & Publish */}
          {step === 5 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#0B192C]">
                  Step 6: Review & Publish Advertisement
                </h2>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  Ready to submit
                </span>
              </div>

              <div className="border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-5 aspect-[4/3] bg-slate-100">
                  <img
                    src={images[0]}
                    alt={generatedTitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="md:col-span-7 p-5 space-y-3">
                  <div className="text-xs text-slate-500">
                    {year} · {city} · Registered in {regCity}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#0B192C]">
                    {generatedTitle}
                  </h3>
                  <p className="font-mono text-xl font-bold text-[#EA580C] tabular-nums">
                    {formatPKR(pricePkr)}{' '}
                    <span className="text-xs font-sans font-normal text-slate-500">
                      ({negotiable ? 'Negotiable' : 'Fixed Price'})
                    </span>
                  </p>
                  <p className="text-xs text-slate-600 tabular-nums">
                    {mileageKm.toLocaleString()} km · {transmission} · {fuelType} · {engineCc} cc · {assembly}
                  </p>
                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {description}
                  </p>
                  <p className="text-xs font-medium text-slate-700 pt-1">
                    Seller: {sellerName} · {sellerPhone}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-orange-200 bg-orange-50/50 space-y-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requestFeatured}
                    onChange={(e) => setRequestFeatured(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-[#EA580C]"
                  />
                  <div>
                    <span className="text-sm font-bold text-[#0B192C] inline-flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#EA580C]" />
                      Promote as Featured Ad (+{formatPKR(siteSettings.featuredAdPricePkr || 3500)})
                    </span>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Pay the featured amount from your verified account balance or transfer to Move Wheels Company Account. After company verification, your ad is promoted as Featured.
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSubmit('draft')}
                  className="px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  Save as Draft
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSubmit('publish')}
                  className="px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  {submitting
                    ? 'Submitting...'
                    : user
                    ? isAdmin
                      ? 'Publish Listing Now'
                      : 'Submit for Approval'
                    : 'Sign In & Publish'}
                </button>
              </div>
            </div>
          )}

          {/* Step Footer Controls */}
          <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => handleStepChange(step - 1)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </button>

            {step < STEPS.length - 1 && (
              <button
                type="button"
                onClick={() => handleStepChange(step + 1)}
                className="px-5 py-2.5 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                Next Step
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
