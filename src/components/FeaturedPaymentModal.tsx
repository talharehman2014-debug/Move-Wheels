import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Landmark,
  Sparkles,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import { useMarketplace } from '../contexts/FirebaseContext';
import {
  FeaturedPaymentMethod,
  FeaturedPaymentRequestType,
  Vehicle,
} from '../types/marketplace';
import { uploadVehicleImagesToApi } from '../services/apiClient';
import { compressImageFile, formatPKR } from '../utils/formatters';

interface FeaturedPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: FeaturedPaymentRequestType;
  vehicle?: Vehicle | null;
  onSubmitted?: (paymentId: string, requestType: FeaturedPaymentRequestType) => void;
}

export function FeaturedPaymentModal({
  isOpen,
  onClose,
  initialMode = 'featured_ad',
  vehicle = null,
  onSubmitted,
}: FeaturedPaymentModalProps) {
  const {
    user,
    userProfile,
    myVehicles,
    siteSettings,
    featuredPayments,
    submitFeaturedPayment,
    setAuthModalOpen,
    setAuthModalMode,
    setLoginIntent,
    signInWithRole,
  } = useMarketplace();

  const featuredFee = siteSettings.featuredAdPricePkr || 3500;
  const walletBalance = userProfile?.walletBalancePkr || 0;
  const pendingVerificationTotal = featuredPayments
    .filter((p) => p.status === 'pending_verification')
    .reduce((acc, p) => acc + p.amountPkr, 0);

  const eligibleVehicles = myVehicles.filter((v) => v.status !== 'sold' && !v.isFeatured);

  const [mode, setMode] = useState<FeaturedPaymentRequestType>(initialMode);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(vehicle?.id || '');
  const [topupAmount, setTopupAmount] = useState<number>(featuredFee);
  const [paymentMethod, setPaymentMethod] = useState<FeaturedPaymentMethod>(
    walletBalance >= featuredFee && initialMode === 'featured_ad'
      ? 'Account Balance'
      : 'Bank Transfer'
  );
  const [transactionRef, setTransactionRef] = useState('');
  const [senderAccount, setSenderAccount] = useState('');
  const [proofImageUrl, setProofImageUrl] = useState('');
  const [uploadingProof, setUploadingProof] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setSelectedVehicleId(vehicle?.id || eligibleVehicles[0]?.id || '');
    setTopupAmount(featuredFee);
    setPaymentMethod(
      walletBalance >= featuredFee && initialMode === 'featured_ad'
        ? 'Account Balance'
        : 'Bank Transfer'
    );
    setTransactionRef('');
    setSenderAccount(userProfile?.phone || user?.email || '');
    setProofImageUrl('');
    setError(null);
    setSuccessId(null);
  }, [isOpen, initialMode, vehicle?.id]);

  if (!isOpen) return null;

  const selectedVehicle =
    vehicle || eligibleVehicles.find((v) => v.id === selectedVehicleId) || null;
  const amountPkr = mode === 'featured_ad' ? featuredFee : Math.max(500, Number(topupAmount) || 0);

  const handleReceiptUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingProof(true);
    setError(null);
    try {
      const file = files[0];
      try {
        const uploaded = await uploadVehicleImagesToApi([file]);
        if (uploaded[0]?.url) {
          setProofImageUrl(uploaded[0].url);
          return;
        }
      } catch {
        // Fallback to client-side compression if upload API is offline
      }
      const compressed = await compressImageFile(file);
      setProofImageUrl(compressed);
    } catch (err: any) {
      setError(err?.message || 'Could not process receipt image.');
    } finally {
      setUploadingProof(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'featured_ad' && !selectedVehicle) {
      setError('Please select one of your vehicle advertisements to feature.');
      return;
    }

    if (mode === 'featured_ad' && paymentMethod === 'Account Balance' && walletBalance < amountPkr) {
      setError(
        `Your verified account balance (${formatPKR(walletBalance)}) is lower than ${formatPKR(amountPkr)}. Please pay into the company account or deposit funds first.`
      );
      return;
    }

    const finalRef =
      paymentMethod === 'Account Balance' && !transactionRef.trim()
        ? `WALLET-${Date.now().toString().slice(-6)}`
        : transactionRef.trim();
    const finalSender =
      paymentMethod === 'Account Balance' && !senderAccount.trim()
        ? user?.email || 'Move Wheels Wallet'
        : senderAccount.trim();

    if (finalRef.length < 4) {
      setError('Please enter your transaction reference / TID number (at least 4 characters).');
      return;
    }
    if (finalSender.length < 3) {
      setError('Please enter the sender account title or mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const paymentId = await submitFeaturedPayment({
        requestType: mode,
        vehicleId: mode === 'featured_ad' ? selectedVehicle?.id : undefined,
        vehicleTitle:
          mode === 'featured_ad' && selectedVehicle
            ? `${selectedVehicle.year} ${selectedVehicle.title}`
            : undefined,
        packageName:
          mode === 'featured_ad'
            ? 'Featured Ad — 14 Days Priority Placement'
            : 'Account Balance Deposit',
        amountPkr,
        paymentMethod,
        transactionRef: finalRef,
        senderAccount: finalSender,
        proofImageUrl: proofImageUrl || undefined,
      });
      setSuccessId(paymentId);
      onSubmitted?.(paymentId, mode);
    } catch (err: any) {
      setError(err?.message || 'Failed to submit payment details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="featured-payment-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-5 bg-[#0B192C] text-white flex items-center justify-between gap-4">
          <div>
            <h2 id="featured-payment-title" className="font-display text-lg sm:text-xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#EA580C]" />
              Featured Ad & Company Account Payment
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Pay into the Move Wheels company account. Requests go directly to the Administrator for approval; once approved, funds credit to your account balance.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close payment modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Wallet & Fee Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                <Wallet className="w-3.5 h-3.5 text-[#EA580C]" />
                Your Account Balance
              </div>
              <div className="font-mono text-base font-bold text-[#0B192C] mt-0.5 tabular-nums">
                {formatPKR(walletBalance)}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-medium text-slate-500">
                Pending Verification
              </div>
              <div className="font-mono text-base font-bold text-amber-700 mt-0.5 tabular-nums">
                {formatPKR(pendingVerificationTotal)}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-orange-50/60 border border-orange-200">
              <div className="text-[11px] font-medium text-[#EA580C]">
                Featured Ad Fee
              </div>
              <div className="font-mono text-base font-bold text-[#0B192C] mt-0.5 tabular-nums">
                {formatPKR(featuredFee)}
              </div>
            </div>
          </div>

          {!user ? (
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
              <Wallet className="w-10 h-10 text-[#EA580C] mx-auto" />
              <h3 className="font-display text-lg font-bold text-[#0B192C]">
                Sign In or Register to Add Funds
              </h3>
              <p className="text-sm text-slate-600">
                Log in with your Move Wheels username & password (or optionally with your Google ID) to add funds and send requests directly to the Administrator for approval.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setLoginIntent('user');
                    setAuthModalMode('login');
                    setAuthModalOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#0B192C] text-white text-xs font-semibold cursor-pointer"
                >
                  Login / Register
                </button>
                <button
                  type="button"
                  onClick={() => signInWithRole('user')}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-[#0B192C] text-xs font-semibold cursor-pointer"
                >
                  Continue with Google (Optional)
                </button>
              </div>
            </div>
          ) : successId ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
              <h3 className="font-display text-lg font-bold text-[#0B192C]">
                Sent Directly to Administrator for Approval
              </h3>
              <p className="text-sm text-slate-700">
                Your payment reference ({formatPKR(amountPkr)}) has been submitted ({successId}). Once the Move Wheels Administrator approves the transfer,{' '}
                {mode === 'featured_ad'
                  ? 'your vehicle advertisement will automatically go live as a Featured Ad.'
                  : 'the full amount will be credited to your account wallet balance.'}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-[#0B192C] text-white text-sm font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Mode Switch */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setMode('featured_ad');
                    setError(null);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                    mode === 'featured_ad'
                      ? 'bg-white text-[#0B192C] shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Promote Ad to Featured
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('wallet_topup');
                    if (paymentMethod === 'Account Balance') setPaymentMethod('Bank Transfer');
                    setError(null);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                    mode === 'wallet_topup'
                      ? 'bg-white text-[#0B192C] shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Add Funds to Account
                </button>
              </div>

              {/* Company Account Procedure Box */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0B192C]">
                  <Landmark className="w-4 h-4 text-[#EA580C]" />
                  Step 1: Pay Amount to Move Wheels Company Account
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 bg-white p-3 rounded-lg border border-slate-200">
                  <div>
                    <span className="text-slate-500">Bank:</span>{' '}
                    <strong>{siteSettings.companyBankName || 'Meezan Bank Limited'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Title:</span>{' '}
                    <strong>{siteSettings.companyAccountTitle || 'Move Wheels Pakistan (Pvt) Ltd'}</strong>
                  </div>
                  <div className="sm:col-span-2 font-mono">
                    <span className="font-sans text-slate-500">Account / IBAN:</span>{' '}
                    <strong>{siteSettings.companyAccountNumber || 'PK42 MEZN 0002 1401 0589 4321'}</strong>
                  </div>
                  <div className="sm:col-span-2 font-mono">
                    <span className="font-sans text-slate-500">Easypaisa / JazzCash / Raast:</span>{' '}
                    <strong>{siteSettings.companyEasypaisaNumber || '0300-1234567 (Move Wheels Official)'}</strong>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600">
                  Procedure: Transfer <strong>{formatPKR(amountPkr)}</strong> to the company account above (or pay using your verified account balance), submit your TID below, and Move Wheels Admin will verify and activate your Featured Ad.
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {mode === 'featured_ad' ? (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Select Advertisement to Feature *
                  </label>
                  {vehicle ? (
                    <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-[#0B192C] flex items-center justify-between gap-2">
                      <span>
                        {vehicle.year} {vehicle.title} ({vehicle.city})
                      </span>
                      <span className="font-mono text-xs text-[#EA580C]">
                        {formatPKR(featuredFee)}
                      </span>
                    </div>
                  ) : eligibleVehicles.length === 0 ? (
                    <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-xs text-amber-800">
                      You have no eligible non-featured ads right now. Post an ad first or add funds to your account wallet.
                    </div>
                  ) : (
                    <select
                      value={selectedVehicleId}
                      onChange={(e) => setSelectedVehicleId(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                    >
                      {eligibleVehicles.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.year} {v.title} — {v.city} ({v.status.toUpperCase()})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Deposit Amount (PKR) *
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {[featuredFee, featuredFee * 2, 15000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setTopupAmount(preset)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                          topupAmount === preset
                            ? 'border-[#EA580C] bg-orange-50 text-[#EA580C]'
                            : 'border-slate-200 text-slate-700'
                        }`}
                      >
                        {formatPKR(preset)}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min={500}
                    max={500000}
                    step={100}
                    required
                    value={topupAmount}
                    onChange={(e) => setTopupAmount(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 font-mono text-sm font-semibold tabular-nums"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Payment Method *
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as FeaturedPaymentMethod)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="Bank Transfer">Bank Transfer (Company IBAN)</option>
                    <option value="Easypaisa">Easypaisa</option>
                    <option value="JazzCash">JazzCash</option>
                    <option value="Raast">Raast Instant Payment</option>
                    {mode === 'featured_ad' && (
                      <option value="Account Balance">
                        Use My Account Balance ({formatPKR(walletBalance)})
                      </option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    {paymentMethod === 'Account Balance'
                      ? 'Wallet Reference (Auto or Custom)'
                      : 'Transaction ID / Reference (TID) *'}
                  </label>
                  <input
                    type="text"
                    required={paymentMethod !== 'Account Balance'}
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder={
                      paymentMethod === 'Account Balance'
                        ? 'Optional reference note'
                        : 'e.g. TID-98431209 / IBAN Ref'
                    }
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Sender Account Title / Mobile Number *
                  </label>
                  <input
                    type="text"
                    required={paymentMethod !== 'Account Balance'}
                    value={senderAccount}
                    onChange={(e) => setSenderAccount(e.target.value)}
                    placeholder="e.g. Ali Raza — 0300-1234567"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Payment Receipt Screenshot (Optional)
                  </label>
                  <label className="h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <Upload className="w-4 h-4 text-[#EA580C]" />
                    {uploadingProof
                      ? 'Uploading...'
                      : proofImageUrl
                      ? 'Receipt Attached'
                      : 'Attach Transfer Receipt'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleReceiptUpload(e.target.files)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100">
                <div className="text-xs text-slate-600 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  Goes directly to Administrator approval & updates your balance automatically.
                </div>
                <div className="flex items-center gap-2 justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || (mode === 'featured_ad' && !selectedVehicle)}
                    className="px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {submitting
                      ? 'Submitting...'
                      : `Submit ${formatPKR(amountPkr)} for Verification`}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
