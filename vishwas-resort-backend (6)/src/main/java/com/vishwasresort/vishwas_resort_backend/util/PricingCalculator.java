package com.vishwasresort.vishwas_resort_backend.util;

public class PricingCalculator {

    public static class PricingResult {
        public final int pax;
        public final int nights;
        public final double ratePerPerson;
        public final double totalPerNight;
        public final double total;
        public final String allocationMessage;

        public PricingResult(int pax, int nights, double ratePerPerson, double totalPerNight, double total, String allocationMessage) {
            this.pax = pax;
            this.nights = nights;
            this.ratePerPerson = ratePerPerson;
            this.totalPerNight = totalPerNight;
            this.total = total;
            this.allocationMessage = allocationMessage;
        }
    }

    // Overload for backward compatibility / fallback
    public static PricingResult calculate(int pax, int nights) {
        return calculate(pax, nights, 1800.0, 2000.0, 1800.0);
    }

    // Primary calculation engine
    public static PricingResult calculate(int pax, int nights, Double rateAbove20, Double rate15to19, Double rateBelow15) {
        int safePax = Math.max(0, pax);
        int safeNights = Math.max(1, nights);

        double ratePerPerson;
        String allocationMessage;

        if (safePax >= 20) {
            ratePerPerson = rateAbove20 != null ? rateAbove20 : 1800.0;
            allocationMessage = "Four rooms will be allotted. Enjoy Private villa.";
        } else if (safePax >= 15) {
            ratePerPerson = rate15to19 != null ? rate15to19 : 2000.0;
            allocationMessage = "Room allotment depends on number of pax.";
        } else {
            ratePerPerson = rateBelow15 != null ? rateBelow15 : 1800.0;
            allocationMessage = "Rooms will be allotted as per no. of pax; need to share villa. "
                    + "No private villa for less than 15 pax on weekends. If a private villa "
                    + "is needed, please contact us for rates.";
        }

        double totalPerNight = ratePerPerson * safePax;
        double total = totalPerNight * safeNights;
        return new PricingResult(safePax, safeNights, ratePerPerson, totalPerNight, total, allocationMessage);
    }
}
