package org.denktask.allocation;

import java.util.Arrays;
import java.util.Comparator;
import java.util.Random;

final class RoundRobin {
    private RoundRobin() {
    }

    static int[] weekly(WeeklyInstance instance, int week, double[] cumulativeLoad, Random random) {
        return pick(instance, Shuffles.permutation(instance.members(), random), random);
    }

    static int[] cumulative(WeeklyInstance instance, int week, double[] cumulativeLoad, Random random) {
        return pick(instance, orderByLoad(cumulativeLoad, random), random);
    }

    /** Birikimli yükü en yüksek üye ilk sırada; eşit yükler rastgele sıralanır. */
    static int[] orderByLoad(double[] cumulativeLoad, Random random) {
        Integer[] order = Arrays.stream(Shuffles.permutation(cumulativeLoad.length, random))
                .boxed()
                .toArray(Integer[]::new);
        Arrays.sort(order, Comparator.comparingDouble((Integer m) -> cumulativeLoad[m]).reversed());
        return Arrays.stream(order).mapToInt(Integer::intValue).toArray();
    }

    /** Verilen sırayla herkes kalan işlerden kendisine en az zahmetli olanı seçer. */
    static int[] pick(WeeklyInstance instance, int[] order, Random random) {
        int members = instance.members();
        int[] owner = new int[instance.chores()];
        Arrays.fill(owner, -1);

        // Sıfır maliyetli sanal işler her gerçek işten ucuzdur, bu yüzden ilk sıradakiler alır.
        int dummies = (members - instance.chores() % members) % members;
        int remaining = instance.chores();
        for (int turn = dummies; remaining > 0; turn++, remaining--) {
            int member = order[turn % members];
            int best = -1;
            int ties = 0;
            for (int c = 0; c < owner.length; c++) {
                if (owner[c] >= 0) {
                    continue;
                }
                double cost = instance.cost(member, c);
                if (best < 0 || cost < instance.cost(member, best) - Fairness.EPSILON) {
                    best = c;
                    ties = 1;
                } else if (cost <= instance.cost(member, best) + Fairness.EPSILON
                        && random.nextInt(++ties) == 0) {
                    best = c;
                }
            }
            owner[best] = member;
        }
        return owner;
    }
}
