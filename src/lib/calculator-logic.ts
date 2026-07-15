// Math and solver logic for the Multi-Platform Sales Price Calculator

export type RoundingMode = 'none' | 'integer' | 'nine' | 'five_nine';
export type FeeVersion = '2025' | '2026';

export interface ProductCategory {
  id: string;
  name: string;
  shopeeRate: number;      // Shopee commission rate (including VAT)
  lazadaRate: number;      // Lazada commission rate (including VAT)
  tiktokCommRate: number;  // TikTok Shop commission rate (including VAT)
  tiktokGrowthRate: number;// TikTok Shop growth rate (including VAT)
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: 'books',
    name: 'หนังสือ สื่อการเรียนรู้ และเครื่องเขียน',
    shopeeRate: 0.0749,
    lazadaRate: 0.0856,
    tiktokCommRate: 0.0535,
    tiktokGrowthRate: 0.0803
  },
  {
    id: 'fashion',
    name: 'สินค้าแฟชั่น เสื้อผ้า และเครื่องประดับ',
    shopeeRate: 0.0749,
    lazadaRate: 0.1391,
    tiktokCommRate: 0.0535,
    tiktokGrowthRate: 0.0803
  },
  {
    id: 'beauty',
    name: 'ความงามและของใช้ส่วนตัว',
    shopeeRate: 0.0856,
    lazadaRate: 0.1391,
    tiktokCommRate: 0.0535,
    tiktokGrowthRate: 0.0803
  },
  {
    id: 'fmcg',
    name: 'สินค้าอุปโภคบริโภค อาหาร และเครื่องดื่ม',
    shopeeRate: 0.0749,
    lazadaRate: 0.1391,
    tiktokCommRate: 0.0535,
    tiktokGrowthRate: 0.0803
  },
  {
    id: 'electronics',
    name: 'สินค้าอิเล็กทรอนิกส์ มือถือ คอมพิวเตอร์ และอุปกรณ์ไอที',
    shopeeRate: 0.0535,
    lazadaRate: 0.0696,
    tiktokCommRate: 0.0428,
    tiktokGrowthRate: 0.0696
  },
  {
    id: 'general',
    name: 'สินค้าทั่วไป บ้านและสวน ของเล่น และของใช้ในบ้าน',
    shopeeRate: 0.0749,
    lazadaRate: 0.1391,
    tiktokCommRate: 0.0535,
    tiktokGrowthRate: 0.0803
  }
];

export interface CalculationResult {
  listingPrice: number;       // S (Product price to list in system)
  priceBeforeDiscount: number; // S (same as listingPrice)
  priceAfterDiscount: number;  // S - D
  orderTotalForFees: number;   // P = S - D + F_fee
  fees: {
    commission: number;        // Commission fee
    service: number;           // Service fee (or Growth fee for TikTok 2026)
    transaction: number;       // Transaction/Payment fee
    vat?: number;              // VAT separate (specifically for LINE Shopping)
    flat?: number;             // Flat infrastructure fee per order (Shopee/TikTok 2026)
    total: number;             // Total fees
  };
  netPayout: number;           // Payout from platform to shop (P - total fees)
  pocketMoney: number;         // Payout - F_actual (actual net money in pocket)
}

// Helpers for rounding
export function roundTo2(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function roundTo3(num: number): number {
  return Math.round((num + Number.EPSILON) * 1000) / 1000;
}

// Apply the rounding mode to a calculated price S
export function applyRoundingMode(price: number, mode: RoundingMode): number {
  if (mode === 'none') {
    return roundTo2(price);
  }
  
  const integerPrice = Math.ceil(price);
  if (mode === 'integer') {
    return integerPrice;
  }
  
  if (mode === 'nine') {
    const lastDigit = integerPrice % 10;
    const diff = (9 - lastDigit + 10) % 10;
    return integerPrice + diff;
  }
  
  if (mode === 'five_nine') {
    let possiblePrice = integerPrice;
    while (true) {
      const digit = possiblePrice % 10;
      if (digit === 5 || digit === 9) {
        return possiblePrice;
      }
      possiblePrice++;
    }
  }
  
  return price;
}

// ----------------------------------------------------
// 1. LINE SHOPPING
// ----------------------------------------------------
export function forwardLineShopping(
  S: number,
  D: number,
  F_fee: number,
  F_actual: number,
  includeTx: boolean,
  includeSv: boolean
): CalculationResult {
  const priceAfterDiscount = Math.max(0, S - D);
  const orderTotalForFees = priceAfterDiscount + F_fee;
  
  const txRate = includeTx ? 0.03 : 0.0;
  const svRate = includeSv ? 0.03 : 0.0;
  
  const transaction = roundTo2(orderTotalForFees * txRate);
  const service = roundTo2(orderTotalForFees * svRate);
  const vat = roundTo2((transaction + service) * 0.07);
  const totalFees = roundTo2(transaction + service + vat);
  
  const netPayout = roundTo2(orderTotalForFees - totalFees);
  const pocketMoney = roundTo2(netPayout - F_actual);
  
  return {
    listingPrice: S,
    priceBeforeDiscount: S,
    priceAfterDiscount,
    orderTotalForFees,
    fees: {
      commission: 0,
      service,
      transaction,
      vat,
      total: totalFees,
    },
    netPayout,
    pocketMoney,
  };
}

export function solveLineShopping(
  C: number,
  D: number,
  F_fee: number,
  F_actual: number,
  includeTx: boolean,
  includeSv: boolean,
  roundingMode: RoundingMode
): CalculationResult {
  const txRate = includeTx ? 0.03 : 0.0;
  const svRate = includeSv ? 0.03 : 0.0;
  const R_fee = (txRate + svRate) * 1.07;
  
  let S_guess = (C + F_actual) / (1 - R_fee) - F_fee + D;
  if (S_guess < 0) S_guess = 0;
  
  let bestS = S_guess;
  for (let s = Math.max(0, S_guess - 5); s <= S_guess + 10; s += 0.01) {
    const res = forwardLineShopping(s, D, F_fee, F_actual, includeTx, includeSv);
    if (res.pocketMoney >= C - 0.0001) {
      bestS = s;
      break;
    }
  }
  
  const roundedS = applyRoundingMode(bestS, roundingMode);
  return forwardLineShopping(roundedS, D, F_fee, F_actual, includeTx, includeSv);
}

// ----------------------------------------------------
// 2. SHOPEE
// ----------------------------------------------------
export function forwardShopee(
  S: number,
  D: number,
  F_fee: number,
  F_actual: number,
  serviceFeeRate: number, // 0.0, 0.0535, 0.0749
  feeVersion: FeeVersion,
  commRate?: number
): CalculationResult {
  const priceAfterDiscount = Math.max(0, S - D);
  const orderTotalForFees = priceAfterDiscount + F_fee;
  
  const actualCommRate = commRate !== undefined ? commRate : 0.0749;
  const commission = roundTo3(priceAfterDiscount * actualCommRate);
  const service = roundTo3(priceAfterDiscount * serviceFeeRate);
  const transaction = roundTo3(orderTotalForFees * 0.0321);
  const flatFee = feeVersion === '2026' ? 1.07 : 0.0; // 1.07 Baht Platform Infrastructure Fee in 2026
  
  const totalFees = roundTo3(commission + service + transaction + flatFee);
  const netPayout = roundTo3(orderTotalForFees - totalFees);
  const pocketMoney = roundTo3(netPayout - F_actual);
  
  return {
    listingPrice: S,
    priceBeforeDiscount: S,
    priceAfterDiscount,
    orderTotalForFees,
    fees: {
      commission,
      service,
      transaction,
      flat: flatFee,
      total: totalFees,
    },
    netPayout,
    pocketMoney,
  };
}

export function solveShopee(
  C: number,
  D: number,
  F_fee: number,
  F_actual: number,
  serviceFeeRate: number,
  roundingMode: RoundingMode,
  feeVersion: FeeVersion,
  commRate?: number
): CalculationResult {
  const R_comm = commRate !== undefined ? commRate : 0.0749;
  const R_serv = serviceFeeRate;
  const R_tx = 0.0321;
  const F_flat = feeVersion === '2026' ? 1.07 : 0.0;
  
  // S = (C + F_actual + F_flat - F_fee * (1 - R_tx)) / (1 - R_comm - R_serv - R_tx) + D
  let S_guess = (C + F_actual + F_flat - F_fee * (1 - R_tx)) / (1 - R_comm - R_serv - R_tx) + D;
  if (S_guess < 0) S_guess = 0;
  
  let bestS = S_guess;
  for (let s = Math.max(0, S_guess - 5); s <= S_guess + 10; s += 0.01) {
    const res = forwardShopee(s, D, F_fee, F_actual, serviceFeeRate, feeVersion, commRate);
    if (res.pocketMoney >= C - 0.0001) {
      bestS = s;
      break;
    }
  }
  
  const roundedS = applyRoundingMode(bestS, roundingMode);
  return forwardShopee(roundedS, D, F_fee, F_actual, serviceFeeRate, feeVersion, commRate);
}

// ----------------------------------------------------
// 3. LAZADA
// ----------------------------------------------------
export function forwardLazada(
  S: number,
  D: number,
  F_fee: number,
  F_actual: number,
  feeVersion: FeeVersion,
  commRate?: number
): CalculationResult {
  const priceAfterDiscount = Math.max(0, S - D);
  const orderTotalForFees = priceAfterDiscount + F_fee;
  
  const actualCommRate = commRate !== undefined ? commRate : (feeVersion === '2026' ? 0.0856 : 0.0749);
  const commission = roundTo3(priceAfterDiscount * actualCommRate);
  const transaction = roundTo3(orderTotalForFees * 0.0321);
  const totalFees = roundTo3(commission + transaction);
  
  const netPayout = roundTo3(orderTotalForFees - totalFees);
  const pocketMoney = roundTo3(netPayout - F_actual);
  
  return {
    listingPrice: S,
    priceBeforeDiscount: S,
    priceAfterDiscount,
    orderTotalForFees,
    fees: {
      commission,
      service: 0,
      transaction,
      total: totalFees,
    },
    netPayout,
    pocketMoney,
  };
}

export function solveLazada(
  C: number,
  D: number,
  F_fee: number,
  F_actual: number,
  roundingMode: RoundingMode,
  feeVersion: FeeVersion,
  commRate?: number
): CalculationResult {
  const R_comm = commRate !== undefined ? commRate : (feeVersion === '2026' ? 0.0856 : 0.0749);
  const R_tx = 0.0321;
  
  let S_guess = (C + F_actual - F_fee * (1 - R_tx)) / (1 - R_comm - R_tx) + D;
  if (S_guess < 0) S_guess = 0;
  
  let bestS = S_guess;
  for (let s = Math.max(0, S_guess - 5); s <= S_guess + 10; s += 0.01) {
    const res = forwardLazada(s, D, F_fee, F_actual, feeVersion, commRate);
    if (res.pocketMoney >= C - 0.0001) {
      bestS = s;
      break;
    }
  }
  
  const roundedS = applyRoundingMode(bestS, roundingMode);
  return forwardLazada(roundedS, D, F_fee, F_actual, feeVersion, commRate);
}

// ----------------------------------------------------
// 4. TIKTOK SHOP
// ----------------------------------------------------
export function forwardTikTok(
  S: number,
  D: number,
  F_fee: number,
  F_actual: number,
  feeVersion: FeeVersion,
  commRate?: number,
  growthRate?: number
): CalculationResult {
  const priceAfterDiscount = Math.max(0, S - D);
  const orderTotalForFees = priceAfterDiscount + F_fee;
  
  const actualCommRate = commRate !== undefined ? commRate : 0.0535;
  const commission = roundTo3(priceAfterDiscount * actualCommRate);
  
  const actualGrowthRate = growthRate !== undefined ? growthRate : (feeVersion === '2026' ? 0.0803 : 0.0);
  const service = roundTo3(priceAfterDiscount * actualGrowthRate); // mapping growth fee here
  
  const transaction = roundTo3(orderTotalForFees * 0.0321);
  const flatFee = feeVersion === '2026' ? 1.07 : 0.0; // 1.07 Baht Infrastructure Fee in 2026
  
  const totalFees = roundTo3(commission + service + transaction + flatFee);
  const netPayout = roundTo3(orderTotalForFees - totalFees);
  const pocketMoney = roundTo3(netPayout - F_actual);
  
  return {
    listingPrice: S,
    priceBeforeDiscount: S,
    priceAfterDiscount,
    orderTotalForFees,
    fees: {
      commission,
      service, // mapped to growth fee for v2026
      transaction,
      flat: flatFee,
      total: totalFees,
    },
    netPayout,
    pocketMoney,
  };
}

export function solveTikTok(
  C: number,
  D: number,
  F_fee: number,
  F_actual: number,
  roundingMode: RoundingMode,
  feeVersion: FeeVersion,
  commRate?: number,
  growthRate?: number
): CalculationResult {
  const R_comm = commRate !== undefined ? commRate : 0.0535;
  const R_growth = growthRate !== undefined ? growthRate : (feeVersion === '2026' ? 0.0803 : 0.0);
  const R_tx = 0.0321;
  const F_flat = feeVersion === '2026' ? 1.07 : 0.0;
  
  // S = (C + F_actual + F_flat - F_fee * (1 - R_tx)) / (1 - R_comm - R_growth - R_tx) + D
  let S_guess = (C + F_actual + F_flat - F_fee * (1 - R_tx)) / (1 - R_comm - R_growth - R_tx) + D;
  if (S_guess < 0) S_guess = 0;
  
  let bestS = S_guess;
  for (let s = Math.max(0, S_guess - 5); s <= S_guess + 10; s += 0.01) {
    const res = forwardTikTok(s, D, F_fee, F_actual, feeVersion, commRate, growthRate);
    if (res.pocketMoney >= C - 0.0001) {
      bestS = s;
      break;
    }
  }
  
  const roundedS = applyRoundingMode(bestS, roundingMode);
  return forwardTikTok(roundedS, D, F_fee, F_actual, feeVersion, commRate, growthRate);
}
