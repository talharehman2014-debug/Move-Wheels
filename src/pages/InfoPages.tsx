import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useMarketplace } from '../contexts/FirebaseContext';
import { AppPage, SupportTicketCategory } from '../types/marketplace';
import { buildWhatsAppUrl, formatDateDisplay } from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';

export function InfoPages({ page, onNavigate }: { page: AppPage; onNavigate: (p: AppPage) => void }) {
  const { user, userProfile, siteSettings, supportTickets, submitSupportTicket, signInWithGoogle } =
    useMarketplace();
  const [contactSent, setContactSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState(userProfile?.displayName || user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(userProfile?.phone || '+923001234567');
  const [category, setCategory] = useState<SupportTicketCategory>('General');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  if (page === 'about') {
    return (
      <div className="bg-white min-h-screen py-12">
        <SeoHead
          title="About Move Wheels — Pakistan's Automotive Marketplace"
          description="Learn about Move Wheels, Pakistan's trusted platform for buying, selling, and comparing new and used cars."
          canonicalPath="/about"
        />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B192C]">
            About Move Wheels Pakistan
          </h1>
          <p className="text-base text-slate-700 leading-relaxed">
            Move Wheels was founded to bring transparency, verified documentation standards, and modern digital tools to Pakistan’s automotive market. From first-time hatchback buyers in Karachi to family SUV shoppers in Lahore and Islamabad, we connect individuals and verified dealerships on one unified platform.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="font-mono text-2xl font-bold text-[#EA580C]">11+ Cities</div>
              <p className="text-xs text-slate-600 mt-1">Active listings from Karachi and Lahore to Islamabad, Peshawar, and Multan.</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="font-mono text-2xl font-bold text-[#EA580C]">PKR Native</div>
              <p className="text-xs text-slate-600 mt-1">Clear Pakistani Rupee pricing, CC engine specs, and km/l efficiency data.</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="font-mono text-2xl font-bold text-[#EA580C]">Verified Dealers</div>
              <p className="text-xs text-slate-600 mt-1">Showrooms screened for physical presence and Excise transfer assistance.</p>
            </div>
          </div>
          <div className="pt-4">
            <button
              type="button"
              onClick={() => onNavigate('buy')}
              className="px-6 py-3 rounded-xl bg-[#0B192C] text-white text-sm font-semibold cursor-pointer"
            >
              Explore Vehicles in Pakistan
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (page === 'contact') {
    const myTickets = user ? supportTickets.filter((t) => t.userId === user.uid) : [];

    const handleSubmitTicket = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user) {
        await signInWithGoogle();
        return;
      }
      setError(null);
      setSubmitting(true);
      try {
        await submitSupportTicket({
          name: name || userProfile?.displayName || user.displayName || 'Move Wheels User',
          email: email || user.email || '',
          phone,
          category,
          subject,
          message,
        });
        setContactSent(true);
        setSubject('');
        setMessage('');
      } catch (err: any) {
        setError(err?.message || 'Could not submit support ticket.');
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="bg-slate-50 min-h-screen py-12">
        <SeoHead
          title="Contact & Support — Move Wheels"
          description="Reach Move Wheels support, dealership onboarding, and automotive advertising teams in Pakistan."
          canonicalPath="/contact"
        />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-5">
              <h1 className="font-display text-3xl font-bold text-[#0B192C]">Contact & Support Desk</h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Need assistance with a listing, dealership verification, or banner advertising on Move Wheels? Log a support ticket or reach our regional desk.
              </p>
              <div className="space-y-3 text-sm text-slate-700">
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#EA580C]" />
                  <span className="font-mono">{siteSettings.supportWhatsapp}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#EA580C]" />
                  <span>support@movewheels.pk</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#EA580C]" />
                  <span>Gulberg III, Lahore · Clifton, Karachi · F-10, Islamabad</span>
                </div>
              </div>
              <a
                href={buildWhatsAppUrl(siteSettings.supportWhatsapp, 'Assalam-o-Alaikum Move Wheels Support, I have an inquiry.')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold"
              >
                Chat on WhatsApp
              </a>
            </div>

            <div className="md:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
              {contactSent ? (
                <div className="py-10 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h2 className="font-display text-lg font-bold text-[#0B192C]">Support Ticket Logged</h2>
                  <p className="text-xs text-slate-600">
                    Your ticket has been saved and confirmed. Our Lahore & Karachi support desk will respond promptly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setContactSent(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#0B192C] cursor-pointer"
                  >
                    Submit Another Ticket
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitTicket} className="space-y-4">
                  <h2 className="font-display text-lg font-bold text-[#0B192C]">Submit a Support Ticket</h2>
                  {error && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                      {error}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Full Name"
                      className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                    />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+923001234567"
                      className="w-full h-11 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                    />
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as SupportTicketCategory)}
                      className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                    >
                      <option value="General">General</option>
                      <option value="Ad Moderation">Ad Moderation</option>
                      <option value="Dealer Verification">Dealer Verification</option>
                      <option value="Billing & Featured">Billing & Featured</option>
                      <option value="Bug Report">Bug Report</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Ticket Subject"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                  <textarea
                    rows={4}
                    required
                    minLength={10}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your request or listing ID..."
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {submitting
                      ? 'Submitting Ticket...'
                      : user
                      ? 'Submit Support Ticket'
                      : 'Sign In with Google & Submit'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {user && myTickets.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="font-display text-lg font-bold text-[#0B192C] mb-4">
                My Support Tickets ({myTickets.length})
              </h2>
              <div className="divide-y divide-slate-100">
                {myTickets.map((ticket) => (
                  <div key={ticket.id} className="py-3.5 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0B192C]">{ticket.subject}</span>
                      <span className="text-xs font-semibold uppercase text-[#EA580C]">
                        {ticket.status.replace('_', ' ')} · {ticket.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{ticket.message}</p>
                    {ticket.adminReply && (
                      <div className="mt-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800">
                        <strong>Move Wheels Support:</strong> {ticket.adminReply}
                      </div>
                    )}
                    <div className="text-[11px] text-slate-400">
                      Logged {formatDateDisplay(ticket.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen py-12">
      <SeoHead
        title={page === 'privacy' ? 'Privacy Policy — Move Wheels' : 'Terms and Conditions — Move Wheels'}
        description="Move Wheels Pakistan platform policies, user data isolation, and marketplace terms."
        canonicalPath={`/${page}`}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <h1 className="font-display text-3xl font-bold text-[#0B192C]">
          {page === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
        </h1>
        <p className="text-sm text-slate-700 leading-relaxed">
          {page === 'privacy'
            ? 'Move Wheels protects user account details using strict role-based database isolation and Google Sign-In authentication. Personal email addresses and account preferences are accessible only to the account owner and authorized platform administrators for moderation and safety compliance.'
            : 'All vehicle advertisements listed on Move Wheels must represent genuine right-hand-drive or legally imported vehicles located in Pakistan with accurate PKR pricing, mileage, and registration details. Buyers and sellers are advised to verify Excise & Taxation smart cards and perform biometric transfer before completing payment.'}
        </p>
      </div>
    </div>
  );
}
