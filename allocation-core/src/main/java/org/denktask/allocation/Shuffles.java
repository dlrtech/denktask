package org.denktask.allocation;

import java.util.Random;

final class Shuffles {
    private Shuffles() {
    }

    /** 0..size-1 sayılarının tohumlu rastgele sıralaması (Fisher-Yates). */
    static int[] permutation(int size, Random random) {
        int[] values = new int[size];
        for (int i = 0; i < size; i++) {
            values[i] = i;
        }
        for (int i = size - 1; i > 0; i--) {
            int j = random.nextInt(i + 1);
            int tmp = values[i];
            values[i] = values[j];
            values[j] = tmp;
        }
        return values;
    }
}
