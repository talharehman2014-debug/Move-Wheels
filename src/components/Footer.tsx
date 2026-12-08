import { AppPage } from '../types/marketplace';
import { BrandLogo } from './BrandLogo';
import { PAKISTAN_CITIES } from '../data/pakistanCatalog';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
  onSearchCity: (city: string) => void;
}

export function Footer({ onNavigate, onSearchCity }: FooterProps) {
  return (
    <footer className="bg-[#0B192C] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="cursor-pointer mb-4 block"
            >
              <BrandLogo light />
            </button>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Pakistan’s modern automotive marketplace connecting verified private sellers, trusted showrooms, and informed car buyers from Karachi to Islamabad.
            </p>
            <div className="mt-5 flex items-center gap-4 text-xs text-slate-400">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                Facebook
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                Instagram
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                YouTube
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Marketplace</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('buy')} className="hover:text-white transition-colors cursor-pointer">
                  Buy Used Cars
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('sell')} className="hover:text-white transition-colors cursor-pointer">
                  Sell Your Car
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('new-cars')} className="hover:text-white transition-colors cursor-pointer">
                  New Cars in Pakistan
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('compare')} className="hover:text-white transition-colors cursor-pointer">
                  Car Comparison
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('news')} className="hover:text-white transition-colors cursor-pointer">
                  Reviews & Automotive News
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Cars by City</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {PAKISTAN_CITIES.slice(0, 8).map((city) => (
                <li key={city}>
                  <button
                    type="button"
                    onClick={() => onSearchCity(city)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Cars in {city}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Company & Partners</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-white transition-colors cursor-pointer">
                  About Move Wheels
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('dealer-portal')} className="hover:text-white transition-colors cursor-pointer">
                  Dealer Registration
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white transition-colors cursor-pointer">
                  Advertising & Contact Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('privacy')} className="hover:text-white transition-colors cursor-pointer">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('terms')} className="hover:text-white transition-colors cursor-pointer">
                  Terms and Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Move Wheels Pakistan. All prices in PKR.</p>
          <p>Right-hand-drive specifications · Karachi · Lahore · Islamabad</p>
        </div>
      </div>
    </footer>
  );
}
