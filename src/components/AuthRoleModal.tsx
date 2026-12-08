import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Store,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useMarketplace } from '../contexts/FirebaseContext';
import { PAKISTAN_CITIES } from '../data/pakistanCatalog';
import { LoginRoleIntent } from '../types/marketplace';
import { MOVE_WHEELS_LOGO_URL } from './BrandLogo';

export function AuthRoleModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    authModalMode,
    loginIntent,
    authSetupStatus,
    signInWithRole,
    loginWithCredentials,
    registerWithCredentials,
    forgotPassword,
    resetPassword,
    setupInitialAdminCredentials,
    authLoading,
    authError,
  } = useMarketplace();

  const [activeRole, setActiveRole] = useState<LoginRoleIntent>('user');
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Login fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Admin setup fields
  const [adminSetupPassword, setAdminSetupPassword] = useState('');

  // Registration fields
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regDisplayName, setRegDisplayName] = useState('');
  const [regShowroomName, setRegShowroomName] = useState('');
  const [regCity, setRegCity] = useState('Lahore');
  const [regPhone, setRegPhone] = useState('+923001234567');
  const [regEmail, setRegEmail] = useState('');

  // Password reset fields
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'confirm'>('request');
  const [resetCode, setResetCode] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');

  useEffect(() => {
    if (!authModalOpen) return;
    const targetRole: LoginRoleIntent = loginIntent || 'user';
    setActiveRole(targetRole);
    setMode(targetRole === 'admin' ? 'login' : authModalMode || 'login');
    setLocalError(null);
    setStatusNotice(null);
    setShowPassword(false);
    setResetStep('request');
    setResetCode('');
    setResetNewPassword('');
    if (targetRole === 'admin') {
      setUsername(authSetupStatus.adminUsername || 'administrator');
      setPassword('');
    } else {
      setUsername('');
      setPassword('');
    }
  }, [authModalOpen, authModalMode, loginIntent, authSetupStatus.adminUsername]);

  if (!authModalOpen) return null;

  const handleTabChange = (nextRole: LoginRoleIntent) => {
    setActiveRole(nextRole);
    setMode('login');
    setLocalError(null);
    setStatusNotice(null);
    setShowPassword(false);
    setPassword('');
    setResetStep('request');
    setUsername(nextRole === 'admin' ? authSetupStatus.adminUsername || 'administrator' : '');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setStatusNotice(null);
    try {
      await loginWithCredentials({
        username: username.trim(),
        password,
        expectedRole: activeRole,
      });
    } catch (err: any) {
      setLocalError(err?.message || 'Could not sign in.');
    }
  };

  const handleAdminSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (adminSetupPassword.length < 6) {
      setLocalError('Administrator password must be at least 6 characters.');
      return;
    }
    try {
      await setupInitialAdminCredentials(
        adminSetupPassword,
        authSetupStatus.adminUsername || 'administrator'
      );
      setAdminSetupPassword('');
    } catch (err: any) {
      setLocalError(err?.message || 'Could not configure administrator password.');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setStatusNotice(null);
    if (activeRole === 'admin') return;
    if (activeRole === 'dealer' && regShowroomName.trim().length < 2) {
      setLocalError('Please enter your Showroom / Dealership name.');
      return;
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      setLocalError('A valid email address is required so Move Wheels can send your Welcome & password reset emails.');
      return;
    }
    try {
      await registerWithCredentials({
        username: regUsername.trim(),
        password: regPassword,
        accountType: activeRole,
        displayName: regDisplayName.trim(),
        showroomName: activeRole === 'dealer' ? regShowroomName.trim() : undefined,
        phone: regPhone.trim(),
        city: regCity,
        email: regEmail.trim(),
      });
    } catch (err: any) {
      setLocalError(err?.message || 'Registration failed.');
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setStatusNotice(null);
    try {
      const res = await forgotPassword(resetIdentifier.trim());
      setStatusNotice(res.message);
      setResetStep('confirm');
    } catch (err: any) {
      setLocalError(err?.message || 'Could not send reset code.');
    }
  };

  const handleResetConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setStatusNotice(null);
    try {
      await resetPassword({
        usernameOrEmail: resetIdentifier.trim(),
        resetCode: resetCode.trim(),
        newPassword: resetNewPassword,
      });
      setStatusNotice(
        'Password updated! A confirmation email has been sent to your registered email address. You can now log in.'
      );
      setMode('login');
      setPassword('');
    } catch (err: any) {
      setLocalError(err?.message || 'Invalid or expired reset code.');
    }
  };

  const displayError = localError || authError;

  const roleTabs: { id: LoginRoleIntent; label: string; icon: typeof User }[] = [
    { id: 'user', label: 'Normal User', icon: User },
    { id: 'dealer', label: 'Dealer', icon: Store },
    { id: 'admin', label: 'Administrator', icon: ShieldCheck },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-role-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 bg-[#0B192C] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={MOVE_WHEELS_LOGO_URL}
              alt="Move Wheels"
              className="h-12 w-12 rounded-xl bg-white p-1 object-contain shrink-0"
            />
            <div>
              <h2 id="auth-role-modal-title" className="font-display text-lg font-bold leading-tight">
                Move Wheels Account Access
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Register, sign in, or optionally continue with your Google account
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close login dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Role Switcher */}
          <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-slate-100">
            {roleTabs.map((item) => {
              const Icon = item.icon;
              const selected = activeRole === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabChange(item.id)}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#0B192C] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#0B192C]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {displayError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {displayError}
            </div>
          )}

          {statusNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
              <span>{statusNotice}</span>
            </div>
          )}

          {/* Normal User & Dealer Forms */}
          {activeRole !== 'admin' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  {activeRole === 'dealer' ? 'Dealer Portal Account' : 'Single / Normal User Account'}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setLocalError(null);
                      setStatusNotice(null);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      mode === 'login'
                        ? 'bg-orange-50 text-[#EA580C]'
                        : 'text-slate-500 hover:text-[#0B192C]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setLocalError(null);
                      setStatusNotice(null);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                      mode === 'register'
                        ? 'bg-orange-50 text-[#EA580C]'
                        : 'text-slate-500 hover:text-[#0B192C]'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Register
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setResetStep('request');
                      setLocalError(null);
                      setStatusNotice(null);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      mode === 'reset'
                        ? 'bg-orange-50 text-[#EA580C]'
                        : 'text-slate-500 hover:text-[#0B192C]'
                    }`}
                  >
                    Reset Password
                  </button>
                </div>
              </div>

              {mode === 'login' && (
                <form onSubmit={handleLoginSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {activeRole === 'dealer' ? 'Dealer Username' : 'User Username'}
                    </label>
                    <input
                      type="text"
                      required
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder={activeRole === 'dealer' ? 'e.g. lahore_motors' : 'e.g. ahmed_khan'}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('reset');
                          setResetStep('request');
                          setResetIdentifier(username);
                          setLocalError(null);
                        }}
                        className="text-[11px] font-semibold text-[#EA580C] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full h-10 pl-3 pr-10 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className={`w-full py-2.5 px-4 rounded-xl text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                      activeRole === 'dealer'
                        ? 'bg-[#EA580C] hover:bg-[#C2410C]'
                        : 'bg-[#0B192C] hover:bg-slate-800'
                    }`}
                  >
                    {authLoading
                      ? 'Signing in...'
                      : activeRole === 'dealer'
                      ? 'Login to Dealer Portal'
                      : 'Login to Post & Buy Cars'}
                  </button>
                </form>
              )}

              {mode === 'register' && (
                <form onSubmit={handleRegisterSubmit} className="space-y-3 max-h-[46vh] overflow-y-auto pr-1">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#EA580C] shrink-0" />
                    <span>
                      Registration sends a <strong>Welcome to Move Wheels</strong> confirmation directly to your email address.
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Username *
                      </label>
                      <input
                        type="text"
                        required
                        minLength={3}
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        placeholder={activeRole === 'dealer' ? 'dealer_username' : 'user_username'}
                        className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Password *
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Min 6 characters"
                          className="w-full h-10 pl-3 pr-9 rounded-xl border border-slate-200 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div className={activeRole === 'dealer' ? '' : 'sm:col-span-2'}>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={regDisplayName}
                        onChange={(e) => setRegDisplayName(e.target.value)}
                        placeholder="Owner / Seller full name"
                        className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    {activeRole === 'dealer' && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Showroom Name *
                        </label>
                        <input
                          type="text"
                          required
                          minLength={2}
                          value={regShowroomName}
                          onChange={(e) => setRegShowroomName(e.target.value)}
                          placeholder="e.g. Capital Motors"
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        City *
                      </label>
                      <select
                        value={regCity}
                        onChange={(e) => setRegCity(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                      >
                        {PAKISTAN_CITIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Mobile (+92 / 03) *
                      </label>
                      <input
                        type="tel"
                        required
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="+923001234567"
                        className="w-full h-10 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Email Address (For Welcome & Password Reset Emails) *
                      </label>
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="yourname@gmail.com"
                        className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {authLoading
                      ? 'Creating Account...'
                      : activeRole === 'dealer'
                      ? 'Register Dealer Account'
                      : 'Register & Sign In'}
                  </button>
                </form>
              )}

              {mode === 'reset' && (
                <div className="space-y-3">
                  {resetStep === 'request' ? (
                    <form onSubmit={handleForgotSubmit} className="space-y-3">
                      <p className="text-xs text-slate-600">
                        Enter your Move Wheels username or registered email address. We will send a 6-digit password reset code directly to your email inbox.
                      </p>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Username or Registered Email *
                        </label>
                        <input
                          type="text"
                          required
                          value={resetIdentifier}
                          onChange={(e) => setResetIdentifier(e.target.value)}
                          placeholder="e.g. ahmed_khan or name@gmail.com"
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={authLoading}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {authLoading ? 'Sending Reset Code...' : 'Send Password Reset Code to Email'}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleResetConfirmSubmit} className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Username or Email *
                        </label>
                        <input
                          type="text"
                          required
                          value={resetIdentifier}
                          onChange={(e) => setResetIdentifier(e.target.value)}
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            6-Digit Email Code *
                          </label>
                          <input
                            type="text"
                            required
                            minLength={6}
                            value={resetCode}
                            onChange={(e) => setResetCode(e.target.value)}
                            placeholder="e.g. 482910"
                            className="w-full h-10 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            New Password *
                          </label>
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            value={resetNewPassword}
                            onChange={(e) => setResetNewPassword(e.target.value)}
                            placeholder="Min 6 characters"
                            className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setResetStep('request')}
                          className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Back
                        </button>
                        <button
                          type="submit"
                          disabled={authLoading}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                        >
                          {authLoading ? 'Updating Password...' : 'Confirm Password Reset'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </>
          )}

          {/* Administrator Tab */}
          {activeRole === 'admin' && (
            <div className="space-y-3">
              {!authSetupStatus.adminConfigured ? (
                <form
                  onSubmit={handleAdminSetupSubmit}
                  className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <KeyRound className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-bold text-[#0B192C]">
                        First-Run Administrator Setup
                      </h3>
                      <p className="text-xs text-slate-700 mt-1">
                        Set the password for username{' '}
                        <strong className="font-mono">{authSetupStatus.adminUsername}</strong>{' '}
                        (or configure <code className="font-mono">ADMIN_DEFAULT_PASSWORD</code> in server Secrets).
                      </p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Administrator Username
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={authSetupStatus.adminUsername}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white font-mono text-xs text-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Set Initial Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={adminSetupPassword}
                        onChange={(e) => setAdminSetupPassword(e.target.value)}
                        placeholder="Enter administrator password"
                        className="w-full h-10 pl-3 pr-10 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {authLoading ? 'Activating Administrator...' : 'Activate & Sign In as Administrator'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLoginSubmit} className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#0B192C] shrink-0" />
                    <span>
                      Administrator privileges include approving wallet fund deposits, enabling/disabling user accounts, and editing, featuring, or deleting advertisements.
                    </span>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Administrator Username
                    </label>
                    <input
                      type="text"
                      required
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder={authSetupStatus.adminUsername || 'administrator'}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Administrator Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter administrator password"
                        className="w-full h-10 pl-3 pr-10 rounded-xl border border-slate-200 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {authLoading ? 'Verifying...' : 'Sign In to Admin Console'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Divider + Optional Google Login Option */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="shrink mx-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Google Login (Optional)
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <button
            type="button"
            disabled={authLoading}
            onClick={() => signInWithRole(activeRole)}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-sm font-semibold text-[#0B192C] inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            {activeRole === 'admin'
              ? 'Continue with Authorized Google Admin'
              : activeRole === 'dealer'
              ? 'Continue with Google ID (Dealer)'
              : 'Continue with Google ID (Optional)'}
          </button>
        </div>
      </div>
    </div>
  );
}
