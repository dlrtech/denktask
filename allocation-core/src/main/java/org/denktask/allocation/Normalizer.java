package org.denktask.allocation;

import java.util.Arrays;

/**
 * Hoşlanmama puanlarını, her üyenin verilen listedeki ortalaması aynı olacak şekilde ölçekler.
 * Gerçek tercih verisinde liste görev türleridir (her tür bir kez): önce ölçeklenir, sonra
 * işlerin tekrarlarına aynı puan kopyalanır.
 */
public final class Normalizer {
    public static final double TARGET_MEAN = 3.0;

    private Normalizer() {
    }

    public static double[][] normalize(double[][] raw) {
        double[][] result = new double[raw.length][];
        for (int i = 0; i < raw.length; i++) {
            double sum = Arrays.stream(raw[i]).sum();
            if (!(sum > 0)) {
                throw new IllegalArgumentException("Üye " + i + " için puan toplamı pozitif olmalı");
            }
            double factor = TARGET_MEAN * raw[i].length / sum;
            result[i] = Arrays.stream(raw[i]).map(r -> r * factor).toArray();
        }
        return result;
    }
}
