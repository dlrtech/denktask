package org.denktask.allocation;

import java.util.Arrays;
import java.util.Comparator;
import java.util.Random;

final class Baselines {
    private Baselines() {
    }

    static int[] rotation(WeeklyInstance instance, int week, double[] cumulativeLoad, Random random) {
        int[] owner = new int[instance.chores()];
        for (int c = 0; c < owner.length; c++) {
            owner[c] = (c + week) % instance.members();
        }
        return owner;
    }

    static int[] randomBalanced(WeeklyInstance instance, int week, double[] cumulativeLoad, Random random) {
        int[] chores = Shuffles.permutation(instance.chores(), random);
        int[] members = Shuffles.permutation(instance.members(), random);
        int[] owner = new int[chores.length];
        for (int k = 0; k < chores.length; k++) {
            owner[chores[k]] = members[k % members.length];
        }
        return owner;
    }

    static int[] effortBalancing(WeeklyInstance instance, int week, double[] cumulativeLoad, Random random) {
        // Önce karıştır, sonra kararlı sıralama: eşit eforlu işlerin sırası rastgele kalır.
        Integer[] chores = Arrays.stream(Shuffles.permutation(instance.chores(), random))
                .boxed()
                .toArray(Integer[]::new);
        Arrays.sort(chores, Comparator.comparingDouble((Integer c) -> instance.effort(c)).reversed());

        double[] total = new double[instance.members()];
        int[] owner = new int[instance.chores()];
        for (int chore : chores) {
            int best = -1;
            for (int member : Shuffles.permutation(instance.members(), random)) {
                if (best < 0 || total[member] < total[best] - Fairness.EPSILON) {
                    best = member;
                }
            }
            owner[chore] = best;
            total[best] += instance.effort(chore);
        }
        return owner;
    }
}
