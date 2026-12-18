const DEFAULT_RATES = { rateAbove20Pax: 1800, rate15to19Pax: 2000, rateBelow15Pax: 1800 };

export function calculatePricing(pax, nights = 1, rates = DEFAULT_RATES) {
  const safeRates = rates || DEFAULT_RATES;
  const safePax = Math.max(0, Number(pax) || 0);
  const safeNights = Math.max(1, Number(nights) || 1);
  let ratePerPerson, allocationMessage;

  if (safePax >= 20) {
    ratePerPerson = safeRates.rateAbove20Pax ?? 1800;
    allocationMessage = "Four rooms will be allotted. Enjoy Private villa.";
  } else if (safePax >= 15) {
    ratePerPerson = safeRates.rate15to19Pax ?? 2000;
    allocationMessage = "Room allotment depends on number of pax.";
  } else {
    ratePerPerson = safeRates.rateBelow15Pax ?? 1800;
    allocationMessage = "Rooms will be allotted as per no. of pax; need to share villa. " +
      "No private villa for less than 15 pax on weekends. If a private villa " +
      "is needed, please contact us for rates.";
  }

  const totalPerNight = ratePerPerson * safePax;
  const total = totalPerNight * safeNights;
  return { pax: safePax, nights: safeNights, ratePerPerson, totalPerNight, total, allocationMessage };
}