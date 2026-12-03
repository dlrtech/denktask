package org.denktask.allocation;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/** Bir yöntemi ardışık haftalarda çalıştırır ve birikimli yükü taşır. */
public final class MultiWeekRun {
    private MultiWeekRun() {
    }

    public record Result(List<int[]> allocations, double[] cumulativeLoad, int ef1ViolationWeeks) {
    }

    public static Result run(Allocator method, List<WeeklyInstance> weeks, long seed) {
        if (weeks.isEmpty()) {
            throw new IllegalArgumentException("En az bir hafta gerekir");
        }
        Random random = new Random(seed);
        double[] cumulative = new double[weeks.get(0).members()];
        List<int[]> allocations = new ArrayList<>();
        int violations = 0;
        for (int week = 0; week < weeks.size(); week++) {
            WeeklyInstance instance = weeks.get(week);
            if (instance.members() != cumulative.length) {
                throw new IllegalArgumentException("Üye sayısı haftalar arasında değişemez");
            }
            int[] owner = method.allocate(instance, week, cumulative.clone(), random);
            double[] loads = Fairness.loads(instance, owner);
            for (int i = 0; i < cumulative.length; i++) {
                cumulative[i] += loads[i];
            }
            if (!Fairness.isEf1(instance, owner)) {
                violations++;
            }
            allocations.add(owner);
        }
        return new Result(allocations, cumulative, violations);
    }
}
