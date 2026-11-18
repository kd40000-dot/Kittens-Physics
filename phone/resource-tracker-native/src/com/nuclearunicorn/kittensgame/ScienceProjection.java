package com.nuclearunicorn.kittensgame;

import org.json.JSONObject;

/** Display-only projection of Kittens 1.6.1 offline astronomical science.
 * Actual game state is authoritative; pending offline values are estimates.
 */
public final class ScienceProjection {
    public static final class Result {
        public final double value;
        public final boolean projected;
        Result(double value, boolean projected) {
            this.value = value;
            this.projected = projected;
        }
    }
    private ScienceProjection() {}

    private static double finite(JSONObject o, String key, double fallback) {
        double value = o.optDouble(key, fallback);
        return Double.isFinite(value) ? value : fallback;
    }
    private static double cap(double value, double max) {
        value = Math.max(0, value);
        return max > 0 ? Math.min(value, max) : value;
    }
    static long events(double credit, double probabilityPerDay, long days) {
        if (days < 3 || !Double.isFinite(credit) || !Double.isFinite(probabilityPerDay)) return 0;
        credit = Math.max(0, Math.min(1, credit));
        double expected = Math.max(0, probabilityPerDay) * days;
        return Math.max(0L, (long)Math.floor(credit + expected + 0.5)
                - (long)Math.floor(credit + 0.5));
    }
    public static Result compute(double base, double cap, double rate,
                                 long elapsedMillis, String json) {
        double seconds = Math.max(0, elapsedMillis / 1000.0);
        double ordinary = cap(base + rate * seconds, cap);
        if (json == null || json.isEmpty()) return new Result(ordinary, false);
        try {
            JSONObject o = new JSONObject(json);
            if (!o.optBoolean("enabled", false)) return new Result(ordinary, false);
            long days = Math.round(Math.max(0, elapsedMillis) / 2000.0);
            long maxDays = Math.max(0, Math.min(16000,
                    o.optLong("maxOfflineDays", 4000)));
            days = Math.min(days, maxDays);
            if (days < 3) return new Result(ordinary, false);
            long astronomy = events(finite(o, "astronomyCredit", 0),
                    finite(o, "astronomyRate", 0), days);
            long meteors = events(finite(o, "meteorCredit", 0),
                    finite(o, "meteorRate", 0), days);
            double award = astronomy * Math.max(0, finite(o, "sciencePerAstronomy", 0))
                    + meteors * Math.max(0, finite(o, "sciencePerMeteor", 0));
            return new Result(cap(ordinary + award, cap), true);
        } catch (Exception ignored) {
            return new Result(ordinary, false);
        }
    }
}
