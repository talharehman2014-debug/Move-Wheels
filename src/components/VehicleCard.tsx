import { useState } from 'react';
import { CarFront, CheckCircle2, Heart, MapPin, Scale } from 'lucide-react';
import { Vehicle } from '../types/marketplace';
import { formatEngineCc, formatKm, formatPKR, formatShortPKR } from '../utils/formatters';

interface VehicleCardProps {
  vehicle: Vehicle;
  isFavorite?: boolean;
  isCompared?: boolean;
  onViewDetails: (vehicle: Vehicle) => void;
  onToggleFavorite?: (vehicle: Vehicle) => void;
  onToggleCompare?: (vehicle: Vehicle) => void;
}

export function VehicleCard({
  vehicle,
  isFavorite = false,
  isCompared = false,
  onViewDetails,
  onToggleFavorite,
  onToggleCompare,
}: VehicleCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="group bg-white border border-slate-200 rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col">
      {/* Image Zone (4:3) */}
      <div
        onClick={() => onViewDetails(vehicle)}
        className="relative aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer"
      >
        {!imgError && vehicle.images[0] ? (
          <img
            src={vehicle.images[0]}
            alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500 p-4 text-center">
            <CarFront className="w-10 h-10 mb-2 text-slate-400" />
            <span className="text-xs font-medium">{vehicle.title}</span>
          </div>
        )}

        {/* Top-left subtle single text tag if Featured */}
        {vehicle.isFeatured && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#0B192C]/90 text-white text-xs font-medium tracking-tight">
            Featured
          </span>
        )}

        {/* Top-right action icons */}
        <div
          className="absolute top-3 right-3 flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(vehicle)}
              title={isCompared ? 'Remove from comparison' : 'Add to compare'}
              aria-label={isCompared ? 'Remove from comparison' : 'Add to compare'}
              className={`p-2 rounded-lg backdrop-blur transition-colors cursor-pointer ${
                isCompared
                  ? 'bg-[#EA580C] text-white'
                  : 'bg-white/90 text-slate-700 hover:bg-white'
              }`}
            >
              <Scale className="w-4 h-4" />
            </button>
          )}
          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(vehicle)}
              title={isFavorite ? 'Remove from saved cars' : 'Save car'}
              aria-label={isFavorite ? 'Remove from saved cars' : 'Save car'}
              className={`p-2 rounded-lg backdrop-blur transition-colors cursor-pointer ${
                isFavorite
                  ? 'bg-red-50 text-red-600'
                  : 'bg-white/90 text-slate-700 hover:bg-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-xs text-slate-500 mb-1 flex items-center gap-1.5">
            <span>{vehicle.make}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{vehicle.year}</span>
            <span aria-hidden="true">·</span>
            <span>{vehicle.assembly}</span>
          </div>

          <h3
            onClick={() => onViewDetails(vehicle)}
            className="font-display text-base font-semibold text-[#0B192C] leading-snug line-clamp-1 cursor-pointer hover:text-[#EA580C] transition-colors"
          >
            {vehicle.title}
          </h3>

          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono text-lg font-bold text-[#0B192C] tabular-nums">
              {formatPKR(vehicle.pricePkr)}
            </span>
            <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
              {formatShortPKR(vehicle.pricePkr)}
            </span>
          </div>

          {/* Unboxed Specs Line (Zero-Pill Discipline) */}
          <p className="mt-2.5 text-xs text-slate-600 tabular-nums truncate">
            {formatKm(vehicle.mileageKm)} · {vehicle.transmission} · {vehicle.fuelType} · {formatEngineCc(vehicle.engineCc, vehicle.fuelType)}
          </p>
        </div>

        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-xs text-slate-600">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{vehicle.city}</span>
            </div>
            {vehicle.sellerVerified && (
              <div className="flex items-center gap-1 text-xs text-emerald-700 font-medium mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Verified Seller</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onViewDetails(vehicle)}
            className="px-3.5 py-2 rounded-lg bg-[#0B192C] hover:bg-[#EA580C] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  );
}
