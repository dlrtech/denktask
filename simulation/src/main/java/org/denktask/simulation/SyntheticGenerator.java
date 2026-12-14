package org.denktask.simulation;

import org.denktask.allocation.Normalizer;
import org.denktask.allocation.WeeklyInstance;

import java.util.Random;

/**
 * Sentetik hane örneği (TÜBİTAK önerisi s.5-6): w(c), g(c), u_i(c) bağımsız 1-5 düzgün tamsayı;
 * r_i(c) = round(rho·g(c) + (1-rho)·u_i(c)). rho bir karışım ağırlığıdır, ölçülmüş korelasyon değildir.
 *
 * <p>Varsayımlar (danışman onayı bekliyor): yuvarlama yarım yukarı (Math.round); normalizasyon
 * üyenin tüm iş örnekleri üzerinden yapılır; aynı profil ve iş listesi 4 hafta boyunca kullanılır.
 */
public final class SyntheticGenerator {
    private SyntheticGenerator() {
    }

    /** Ham ve normalize edilmiş değerleri birlikte tutar (denetim için). */
    public record Sample(double[] effort, double[][] rawDislike, WeeklyInstance instance) {
    }

    public static Sample generate(int members, int chores, double rho, long seed) {
        Random random = new Random(seed);
        double[] effort = new double[chores];
        double[] common = new double[chores];
        for (int c = 0; c < chores; c++) {
            effort[c] = 1 + random.nextInt(5);
            common[c] = 1 + random.nextInt(5);
        }
        double[][] raw = new double[members][chores];
        for (int i = 0; i < members; i++) {
            for (int c = 0; c < chores; c++) {
                double own = 1 + random.nextInt(5);
                raw[i][c] = Math.round(rho * common[c] + (1 - rho) * own);
            }
        }
        return new Sample(effort, raw, new WeeklyInstance(effort, Normalizer.normalize(raw)));
    }

    /** SplitMix64 ile alt tohum türetir; sıra ve çalışma biçiminden bağımsız, tekrarlanabilir. */
    public static long derive(long base, long... parts) {
        long state = base;
        for (long part : parts) {
            state = mix(state + 0x9E3779B97F4A7C15L + part * 0xBF58476D1CE4E5B9L);
        }
        return state;
    }

    private static long mix(long z) {
        z = (z ^ (z >>> 30)) * 0xBF58476D1CE4E5B9L;
        z = (z ^ (z >>> 27)) * 0x94D049BB133111EBL;
        return z ^ (z >>> 31);
    }
}
