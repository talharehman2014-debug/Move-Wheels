export interface ComparisonCandidate {
  id: string;
  label: string;
  pricePkr: number;
  engineCc: number;
  airbags: number;
  groundClearanceMm: number;
  fuelType: string;
}

export function analyzeVehicleComparison(items: ComparisonCandidate[]) {
  const bestValue = [...items].sort((a, b) => a.pricePkr - b.pricePkr)[0];
  const highestSafety = [...items].sort((a, b) => b.airbags - a.airbags)[0];
  const bestClearance = [...items].sort(
    (a, b) => b.groundClearanceMm - a.groundClearanceMm
  )[0];
  const ecoPick =
    items.find((i) => i.fuelType === 'Electric') ||
    items.find((i) => i.fuelType === 'Hybrid') ||
    items[0];

  return {
    count: items.length,
    highlights: {
      mostAffordableId: bestValue.id,
      mostAffordableLabel: bestValue.label,
      mostAirbagsId: highestSafety.id,
      mostAirbagsLabel: highestSafety.label,
      highestGroundClearanceId: bestClearance.id,
      highestGroundClearanceLabel: bestClearance.label,
      mostEfficientId: ecoPick.id,
      mostEfficientLabel: ecoPick.label,
    },
  };
}
