package org.denktask.allocation;

import java.util.Arrays;

/** Adalet denetimi ve yük ölçütleri. */
public final class Fairness {
    static final double EPSILON = 1e-9;

    private Fairness() {
    }

    /** İşler için EF1: herkes, kendi paketinden tek bir iş çıkarınca kimseyi kıskanmamalı. */
    public static boolean isEf1(WeeklyInstance instance, int[] owner) {
        requireComplete(instance, owner);
        for (int i = 0; i < instance.members(); i++) {
            double[] bundle = new double[instance.members()];
            double largestOwn = 0;
            for (int c = 0; c < owner.length; c++) {
                bundle[owner[c]] += instance.cost(i, c);
                if (owner[c] == i) {
                    largestOwn = Math.max(largestOwn, instance.cost(i, c));
                }
            }
            for (int j = 0; j < instance.members(); j++) {
                if (j != i && bundle[i] - largestOwn > bundle[j] + EPSILON) {
                    return false;
                }
            }
        }
        return true;
    }

    /** Her üyenin kendi değerlendirmesiyle haftalık yükü. */
    public static double[] loads(WeeklyInstance instance, int[] owner) {
        requireComplete(instance, owner);
        double[] loads = new double[instance.members()];
        for (int c = 0; c < owner.length; c++) {
            loads[owner[c]] += instance.cost(owner[c], c);
        }
        return loads;
    }

    public static double total(double[] loads) {
        return Arrays.stream(loads).sum();
    }

    public static double max(double[] loads) {
        return Arrays.stream(loads).max().orElse(0);
    }

    public static double spread(double[] loads) {
        return max(loads) - Arrays.stream(loads).min().orElse(0);
    }

    /** Gini katsayısı: 0 tam eşitlik. */
    public static double gini(double[] loads) {
        double sum = total(loads);
        if (sum == 0) {
            return 0;
        }
        double differences = 0;
        for (double x : loads) {
            for (double y : loads) {
                differences += Math.abs(x - y);
            }
        }
        return differences / (2 * loads.length * sum);
    }

    private static void requireComplete(WeeklyInstance instance, int[] owner) {
        if (owner.length != instance.chores()) {
            throw new IllegalArgumentException("Her iş için bir atama gerekir");
        }
        for (int member : owner) {
            if (member < 0 || member >= instance.members()) {
                throw new IllegalArgumentException("Geçersiz üye numarası: " + member);
            }
        }
    }
}
