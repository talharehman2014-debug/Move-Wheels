import { z } from 'zod';

const pkPhoneRegex = /^(\+92|0)[0-9\- ]{8,18}$/;

export const listingValidationSchema = z.object({
  title: z.string().trim().min(4).max(120),
  make: z.string().trim().min(2).max(40),
  model: z.string().trim().min(1).max(50),
  variant: z.string().trim().max(60).optional().default(''),
  year: z.number().int().min(1960).max(2027),
  regYear: z.number().int().min(1960).max(2027),
  pricePkr: z.number().int().min(50000).max(500000000),
  negotiable: z.boolean(),
  mileageKm: z.number().int().min(0).max(2000000),
  engineCc: z.number().int().min(0).max(10000),
  transmission: z.enum(['Automatic', 'Manual', 'CVT', 'DCT']),
  fuelType: z.enum(['Petrol', 'Hybrid', 'Electric', 'Diesel', 'CNG']),
  bodyType: z.enum(['Sedan', 'Hatchback', 'SUV', 'Crossover', 'Pickup', 'MPV', 'Coupe']),
  assembly: z.enum(['Local', 'Imported']),
  color: z.string().trim().min(2).max(30),
  city: z.string().trim().min(2).max(40),
  regCity: z.string().trim().min(2).max(40),
  description: z.string().trim().min(10).max(2500),
  sellerName: z.string().trim().min(2).max(80),
  sellerPhone: z.string().trim().regex(pkPhoneRegex, 'Invalid Pakistani mobile number (+92 or 03)'),
  images: z.array(z.string().min(1).max(500000)).min(1).max(10),
});

export const comparisonAnalyzeSchema = z.object({
  vehicles: z
    .array(
      z.object({
        id: z.string().min(1).max(128),
        label: z.string().min(1).max(140),
        pricePkr: z.number().nonnegative(),
        engineCc: z.number().nonnegative().optional().default(0),
        airbags: z.number().int().nonnegative().optional().default(2),
        groundClearanceMm: z.number().nonnegative().optional().default(165),
        fuelType: z.string().optional().default('Petrol'),
      })
    )
    .min(2)
    .max(4),
});

export const notificationDispatchSchema = z.object({
  type: z.enum([
    'listing_submitted',
    'listing_approved',
    'listing_rejected',
    'buyer_inquiry',
    'dealer_verification',
    'support_ticket',
    'featured_payment',
  ]),
  recipientEmail: z.string().email().max(120),
  recipientName: z.string().trim().min(1).max(80),
  subject: z.string().trim().min(3).max(140),
  message: z.string().trim().min(5).max(1500),
});

export const masterQuerySchema = z.object({
  make: z.string().trim().max(40).optional(),
  model: z.string().trim().max(50).optional(),
});

const usernameSchema = z
  .string()
  .trim()
  .min(3, 'Username must be at least 3 characters')
  .max(32, 'Username must be 32 characters or fewer')
  .regex(/^[a-zA-Z0-9_.-]+$/, 'Username may only contain letters, numbers, underscores, dots, or hyphens');

export const registerAccountSchema = z.object({
  username: usernameSchema,
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  accountType: z.enum(['user', 'dealer']),
  displayName: z.string().trim().min(2).max(80),
  showroomName: z.string().trim().max(100).optional().default(''),
  phone: z.string().trim().regex(pkPhoneRegex, 'Invalid Pakistani mobile number (+92 or 03)').optional().default('+923001234567'),
  city: z.string().trim().min(2).max(40).optional().default('Lahore'),
  email: z.string().trim().email().max(120).optional().or(z.literal('')).default(''),
});

export const loginAccountSchema = z.object({
  username: usernameSchema,
  password: z.string().min(1).max(128),
  expectedRole: z.enum(['user', 'dealer', 'admin']).optional(),
});

export const adminSetupSchema = z.object({
  username: usernameSchema.optional(),
  password: z.string().min(5, 'Admin password must be at least 5 characters').max(128),
});

export const adminAccountUpdateSchema = z.object({
  disabled: z.boolean().optional(),
  canPostAds: z.boolean().optional(),
  role: z.enum(['buyer', 'seller', 'dealer', 'admin', 'super_admin']).optional(),
  walletBalancePkr: z.number().int().min(0).max(100000000).optional(),
  newPassword: z.string().min(6).max(128).optional(),
});

export const serverVehicleSaveSchema = listingValidationSchema.extend({
  id: z.string().trim().max(128).optional(),
  status: z.enum(['draft', 'pending', 'active', 'rejected', 'sold']).optional(),
  isFeatured: z.boolean().optional(),
  sellerType: z.enum(['individual', 'dealer']).optional(),
  condition: z
    .object({
      accidentHistory: z.enum(['None', 'Minor Touchup', 'Major Accident']),
      engine: z.number().int().min(1).max(10),
      exterior: z.number().int().min(1).max(10),
      interior: z.number().int().min(1).max(10),
      previousOwners: z.number().int().min(0).max(20),
    })
    .optional(),
});

export const serverVehiclePatchSchema = z.object({
  title: z.string().trim().min(4).max(120).optional(),
  make: z.string().trim().min(2).max(40).optional(),
  model: z.string().trim().min(1).max(50).optional(),
  variant: z.string().trim().max(60).optional(),
  year: z.number().int().min(1960).max(2027).optional(),
  regYear: z.number().int().min(1960).max(2027).optional(),
  pricePkr: z.number().int().min(50000).max(500000000).optional(),
  negotiable: z.boolean().optional(),
  mileageKm: z.number().int().min(0).max(2000000).optional(),
  engineCc: z.number().int().min(0).max(10000).optional(),
  transmission: z.enum(['Automatic', 'Manual', 'CVT', 'DCT']).optional(),
  fuelType: z.enum(['Petrol', 'Hybrid', 'Electric', 'Diesel', 'CNG']).optional(),
  bodyType: z.enum(['Sedan', 'Hatchback', 'SUV', 'Crossover', 'Pickup', 'MPV', 'Coupe']).optional(),
  assembly: z.enum(['Local', 'Imported']).optional(),
  color: z.string().trim().min(2).max(30).optional(),
  city: z.string().trim().min(2).max(40).optional(),
  regCity: z.string().trim().min(2).max(40).optional(),
  description: z.string().trim().min(10).max(2500).optional(),
  images: z.array(z.string().min(1).max(500000)).min(1).max(10).optional(),
  condition: z
    .object({
      accidentHistory: z.enum(['None', 'Minor Touchup', 'Major Accident']),
      engine: z.number().int().min(1).max(10),
      exterior: z.number().int().min(1).max(10),
      interior: z.number().int().min(1).max(10),
      previousOwners: z.number().int().min(0).max(20),
    })
    .optional(),
  status: z.enum(['draft', 'pending', 'active', 'rejected', 'sold']).optional(),
  rejectionReason: z.string().trim().max(300).optional(),
  isFeatured: z.boolean().optional(),
  featuredStatus: z.enum(['none', 'pending_payment', 'featured', 'rejected']).optional(),
  sellerId: z.string().trim().min(1).max(128).optional(),
  sellerName: z.string().trim().min(2).max(80).optional(),
  sellerPhone: z.string().trim().regex(pkPhoneRegex).optional(),
  sellerType: z.enum(['individual', 'dealer']).optional(),
  dealerId: z.string().trim().max(128).optional(),
  assignedNote: z.string().trim().max(200).optional(),
  baseSnapshot: z.record(z.string(), z.any()).optional(),
});

export const forgotPasswordSchema = z.object({
  usernameOrEmail: z.string().trim().min(3, 'Enter your username or email address').max(120),
});

export const resetPasswordSchema = z.object({
  usernameOrEmail: z.string().trim().min(3).max(120),
  resetCode: z.string().trim().min(6).max(32),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(128),
});

export const serverPaymentCreateSchema = z.object({
  requestType: z.enum(['featured_ad', 'wallet_topup']),
  vehicleId: z.string().trim().max(128).optional(),
  vehicleTitle: z.string().trim().max(120).optional(),
  packageName: z.string().trim().min(2).max(80),
  amountPkr: z.number().int().min(500).max(500000),
  paymentMethod: z.enum(['Bank Transfer', 'Easypaisa', 'JazzCash', 'Raast', 'Account Balance']),
  transactionRef: z.string().trim().min(4).max(80),
  senderAccount: z.string().trim().min(3).max(80),
  proofImageUrl: z.string().max(495000).optional(),
});

export const serverPaymentVerifySchema = z.object({
  decision: z.enum(['verified', 'rejected']),
  adminNote: z.string().trim().max(300).optional(),
});

