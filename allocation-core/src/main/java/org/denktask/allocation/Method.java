package org.denktask.allocation;

import java.util.Random;

/** Araştırmada karşılaştırılan beş yöntem. */
public enum Method implements Allocator {
    /** B1: dönüşümlü dağıtım. */
    B1_ROTATION(Baselines::rotation),
    /** B2: rastgele dengeli dağıtım. */
    B2_RANDOM_BALANCED(Baselines::randomBalanced),
    /** B3: genel çaba dengeleme. */
    B3_EFFORT_BALANCING(Baselines::effortBalancing),
    /** A1: haftalık sıralı seçim. */
    A1_ROUND_ROBIN(RoundRobin::weekly),
    /** A2: birikimli yüke dayalı sıralı seçim. */
    A2_CUMULATIVE_ROUND_ROBIN(RoundRobin::cumulative);

    private final Allocator allocator;

    Method(Allocator allocator) {
        this.allocator = allocator;
    }

    @Override
    public int[] allocate(WeeklyInstance instance, int week, double[] cumulativeLoad, Random random) {
        if (cumulativeLoad.length != instance.members()) {
            throw new IllegalArgumentException("Birikimli yük sayısı üye sayısına eşit olmalı");
        }
        if (week < 0) {
            throw new IllegalArgumentException("Hafta numarası negatif olamaz");
        }
        return allocator.allocate(instance, week, cumulativeLoad, random);
    }
}
