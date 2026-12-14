package org.denktask.allocation;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

/** 14-20 Aralık görevi: girdi doğrulama, normalizasyon, A2, sanal iş, EF1 ve seed testleri. */
class AllocationCoverageTest {

    private static WeeklyInstance uniformCost(int members, int chores) {
        double[] effort = new double[chores];
        Arrays.fill(effort, 1);
        double[][] dislike = new double[members][chores];
        for (double[] row : dislike) {
            Arrays.fill(row, 1);
        }
        return new WeeklyInstance(effort, dislike);
    }

    // ---- Girdi doğrulama ----

    @Test
    void invalidScoresAreRejected() {
        double[][] ok = {{1, 1}};
        assertThrows(IllegalArgumentException.class, () -> new WeeklyInstance(new double[] {Double.NaN, 1}, ok));
        assertThrows(IllegalArgumentException.class, () -> new WeeklyInstance(new double[] {-1, 1}, ok));
        assertThrows(IllegalArgumentException.class, () -> new WeeklyInstance(new double[] {0, 1}, ok));
        assertThrows(IllegalArgumentException.class,
                () -> new WeeklyInstance(new double[] {Double.POSITIVE_INFINITY, 1}, ok));
        assertThrows(IllegalArgumentException.class,
                () -> new WeeklyInstance(new double[] {1, 1}, new double[][] {{1, Double.NaN}}));
        assertThrows(IllegalArgumentException.class,
                () -> new WeeklyInstance(new double[] {1, 1}, new double[][] {{1, -2}}));
    }

    @Test
    void missingScoresAndMembersAreRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> new WeeklyInstance(new double[] {1, 1}, new double[][] {{1}}));
        assertThrows(IllegalArgumentException.class,
                () -> new WeeklyInstance(new double[] {1, 1}, new double[][] {}));
    }

    @Test
    void costIsEffortTimesDislike() {
        WeeklyInstance instance = new WeeklyInstance(new double[] {2, 4}, new double[][] {{3, 5}, {1, 2}});
        assertEquals(6, instance.cost(0, 0), 1e-12);
        assertEquals(20, instance.cost(0, 1), 1e-12);
        assertEquals(2, instance.cost(1, 0), 1e-12);
        assertEquals(8, instance.cost(1, 1), 1e-12);
    }

    @Test
    void ownerArrayMustCoverEveryChoreWithValidMember() {
        WeeklyInstance instance = uniformCost(2, 3);
        assertThrows(IllegalArgumentException.class, () -> Fairness.loads(instance, new int[] {0, 1}));
        assertThrows(IllegalArgumentException.class, () -> Fairness.loads(instance, new int[] {0, 1, 2}));
        assertThrows(IllegalArgumentException.class, () -> Fairness.loads(instance, new int[] {0, -1, 1}));
        assertThrows(IllegalArgumentException.class, () -> Fairness.isEf1(instance, new int[] {0, 1}));
    }

    @Test
    void negativeWeekIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> Method.B1_ROTATION.allocate(
                uniformCost(3, 4), -1, new double[3], new Random(1)));
    }

    // ---- Normalizasyon ----

    @Test
    void normalizedMeanIsThreeAndRatiosArePreserved() {
        double[][] raw = {{1, 2, 3, 4}, {5, 5, 1, 1}};
        double[][] result = Normalizer.normalize(raw);
        for (int i = 0; i < raw.length; i++) {
            assertEquals(3.0, Arrays.stream(result[i]).average().getAsDouble(), 1e-12);
            assertEquals(raw[i][1] / raw[i][0], result[i][1] / result[i][0], 1e-12);
        }
    }

    @Test
    void normalizedValuesAreNotClippedToRawRange() {
        double[][] result = Normalizer.normalize(new double[][] {{1, 1, 1, 1, 5}});
        assertTrue(result[0][4] > 5, "5'in üzerine çıkabilir, kırpılmamalı: " + result[0][4]);
    }

    @Test
    void normalizerRejectsNanAndNonPositiveSum() {
        assertThrows(IllegalArgumentException.class, () -> Normalizer.normalize(new double[][] {{Double.NaN, 1}}));
        assertThrows(IllegalArgumentException.class, () -> Normalizer.normalize(new double[][] {{0, 0}}));
    }

    // ---- A2: birikimli yük, ilk hafta, eşitlik ----

    @Test
    void a2FirstWeekOrderIsPermutationAndTiesReachEveryMember() {
        Set<Integer> firsts = new HashSet<>();
        Random random = new Random(123);
        for (int trial = 0; trial < 200; trial++) {
            int[] order = RoundRobin.orderByLoad(new double[4], random);
            assertEquals(4, Arrays.stream(order).distinct().count());
            firsts.add(order[0]);
        }
        assertEquals(4, firsts.size(), "Eşit yükte ilk sıra rastgele olmalı");
    }

    @Test
    void a2OrderIsDeterministicForSameSeedAndTiesOnlyAmongEquals() {
        double[] loads = {5, 9, 5, 1};
        assertArrayEquals(RoundRobin.orderByLoad(loads, new Random(11)), RoundRobin.orderByLoad(loads, new Random(11)));
        for (long seed = 0; seed < 50; seed++) {
            int[] order = RoundRobin.orderByLoad(loads, new Random(seed));
            assertEquals(1, order[0]);
            assertEquals(3, order[3]);
        }
    }

    @Test
    void a2UsesCarriedLoadToDecideWhoPicksFirst() {
        // İki üye de 0. işi seviyor (maliyet 1 < 5); ilk seçen o işi alır.
        WeeklyInstance instance = new WeeklyInstance(new double[] {1, 1}, new double[][] {{1, 5}, {1, 5}});
        int[] memberOneHeavy = Method.A2_CUMULATIVE_ROUND_ROBIN.allocate(instance, 1, new double[] {0, 100}, new Random(1));
        int[] memberZeroHeavy = Method.A2_CUMULATIVE_ROUND_ROBIN.allocate(instance, 1, new double[] {100, 0}, new Random(1));
        assertEquals(1, memberOneHeavy[0]);
        assertEquals(0, memberZeroHeavy[0]);
    }

    @Test
    void multiWeekRunCarriesCumulativeLoadAndMatchesSumOfWeeklyLoads() {
        WeeklyInstance instance = AllocationTest.randomInstance(4, 15, new Random(21));
        List<WeeklyInstance> weeks = Collections.nCopies(4, instance);
        MultiWeekRun.Result result = MultiWeekRun.run(Method.A2_CUMULATIVE_ROUND_ROBIN, weeks, 5);
        double[] expected = new double[4];
        for (int[] owner : result.allocations()) {
            double[] loads = Fairness.loads(instance, owner);
            for (int i = 0; i < 4; i++) {
                expected[i] += loads[i];
            }
        }
        assertArrayEquals(expected, result.cumulativeLoad(), 1e-9);
    }

    @Test
    void multiWeekRunRejectsEmptyOrChangingMembers() {
        assertThrows(IllegalArgumentException.class,
                () -> MultiWeekRun.run(Method.B1_ROTATION, List.of(), 1));
        assertThrows(IllegalArgumentException.class,
                () -> MultiWeekRun.run(Method.B1_ROTATION, List.of(uniformCost(3, 4), uniformCost(4, 4)), 1));
    }

    // ---- Sanal iş: atlanan seçim hakkı ----

    @Test
    void firstInOrderSkipTheirFirstTurnWhenChoresDoNotDivide() {
        // 3 üye, 4 iş: 2 sanal iş; sıradaki ilk iki kişi bir gerçek iş alır, sonuncu iki.
        WeeklyInstance instance = AllocationTest.randomInstance(3, 4, new Random(30));
        int[] order = {2, 0, 1};
        int[] counts = countsOf(RoundRobin.pick(instance, order, new Random(1)), 3);
        assertEquals(1, counts[2]);
        assertEquals(1, counts[0]);
        assertEquals(2, counts[1]);
    }

    @Test
    void oneDummyMeansOnlyTheFirstInOrderGetsOneChore() {
        // 3 üye, 5 iş: 1 sanal iş.
        WeeklyInstance instance = AllocationTest.randomInstance(3, 5, new Random(31));
        int[] order = {1, 2, 0};
        int[] counts = countsOf(RoundRobin.pick(instance, order, new Random(2)), 3);
        assertEquals(1, counts[1]);
        assertEquals(2, counts[2]);
        assertEquals(2, counts[0]);
    }

    @Test
    void noDummyWhenChoresDivideEvenly() {
        WeeklyInstance instance = AllocationTest.randomInstance(3, 6, new Random(32));
        assertArrayEquals(new int[] {2, 2, 2}, countsOf(RoundRobin.pick(instance, new int[] {0, 1, 2}, new Random(3)), 3));
    }

    @Test
    void firstPickerWithoutDummyGetsOwnCheapestChore() {
        WeeklyInstance instance = new WeeklyInstance(new double[] {1, 1, 1, 1},
                new double[][] {{4, 1, 3, 2}, {1, 4, 2, 3}});
        int[] owner = RoundRobin.pick(instance, new int[] {0, 1}, new Random(1));
        assertEquals(0, owner[1]);
        assertEquals(1, owner[0]);
    }

    // ---- EF1 ----

    @Test
    void ef1RemovesOwnLargestChoreByOwnCost() {
        // Üye 0'ın paketi {0,2}: kendi maliyeti 1+10=11; en büyüğü (10) çıkınca 1 ≤ diğer paket (1).
        WeeklyInstance instance = new WeeklyInstance(new double[] {1, 1, 1},
                new double[][] {{1, 1, 10}, {1, 1, 1}});
        assertTrue(Fairness.isEf1(instance, new int[] {0, 1, 0}));
        // Hepsi üye 0'da: 12 - 10 = 2 > 0.
        assertFalse(Fairness.isEf1(instance, new int[] {0, 0, 0}));
    }

    @Test
    void ef1ComparesOtherBundleWithEvaluatorsOwnCosts() {
        // Üye 0 için iş 1 çok pahalı (9): üye 1'in paketi {1}, üye 0'a göre 9; kıskançlık yok.
        // Üye 1 için üye 0'ın paketi {0}: 1; kendi paketi {1} = 1; kıskançlık yok.
        WeeklyInstance instance = new WeeklyInstance(new double[] {1, 1},
                new double[][] {{1, 9}, {1, 1}});
        assertTrue(Fairness.isEf1(instance, new int[] {0, 1}));
        // Ters atama: üye 0 iş 1'i alırsa 9, üye 1 iş 0'ı alırsa 1; çıkarınca 0 ≤ 1.
        assertTrue(Fairness.isEf1(instance, new int[] {1, 0}));
    }

    @Test
    void ef1ViolationIsCountedPerWeekAndMatchesRecheck() {
        WeeklyInstance instance = AllocationTest.randomInstance(4, 15, new Random(40));
        List<WeeklyInstance> weeks = Collections.nCopies(4, instance);
        MultiWeekRun.Result result = MultiWeekRun.run(Method.B1_ROTATION, weeks, 9);
        long recount = result.allocations().stream().filter(o -> !Fairness.isEf1(instance, o)).count();
        assertEquals(recount, result.ef1ViolationWeeks());
    }

    // ---- Haftalık EF1 / 4 haftalık Gini ayrımı, ölçütler ----

    @Test
    void fourWeekGiniIsNotMeanOfWeeklyGini() {
        double[] week1 = {10, 0};
        double[] week2 = {0, 10};
        double meanOfWeekly = (Fairness.gini(week1) + Fairness.gini(week2)) / 2;
        double cumulativeGini = Fairness.gini(new double[] {10, 10});
        assertEquals(0.5, meanOfWeekly, 1e-12);
        assertEquals(0, cumulativeGini, 1e-12);
    }

    @Test
    void totalMaxSpreadOfKnownLoads() {
        double[] loads = {2, 5, 11};
        assertEquals(18, Fairness.total(loads), 1e-12);
        assertEquals(11, Fairness.max(loads), 1e-12);
        assertEquals(9, Fairness.spread(loads), 1e-12);
    }

    @Test
    void giniIsScaleInvariant() {
        assertEquals(Fairness.gini(new double[] {1, 2, 6}), Fairness.gini(new double[] {10, 20, 60}), 1e-12);
    }

    // ---- Seed ve yöntem sırası ----

    @Test
    void methodRunOrderDoesNotChangeResults() {
        WeeklyInstance instance = AllocationTest.randomInstance(5, 20, new Random(50));
        List<WeeklyInstance> weeks = Collections.nCopies(4, instance);
        Method[] all = Method.values();
        List<int[]> forward = new ArrayList<>();
        for (Method m : all) {
            forward.addAll(MultiWeekRun.run(m, weeks, 42).allocations());
        }
        List<int[]> backward = new ArrayList<>();
        for (int k = all.length - 1; k >= 0; k--) {
            backward.addAll(0, MultiWeekRun.run(all[k], weeks, 42).allocations());
        }
        assertEquals(forward.size(), backward.size());
        for (int k = 0; k < forward.size(); k++) {
            assertArrayEquals(forward.get(k), backward.get(k));
        }
    }

    @ParameterizedTest
    @EnumSource(Method.class)
    void allocationsAreCompleteAndUniqueForAllScenarioSizes(Method method) {
        Random random = new Random(60);
        for (int members = 3; members <= 6; members++) {
            for (int chores : new int[] {10, 15, 20, 25}) {
                WeeklyInstance instance = AllocationTest.randomInstance(members, chores, random);
                MultiWeekRun.Result result = MultiWeekRun.run(method, Collections.nCopies(4, instance), 7);
                for (int[] owner : result.allocations()) {
                    assertEquals(chores, owner.length);
                    assertEquals(chores, Arrays.stream(countsOf(owner, members)).sum());
                }
            }
        }
    }

    private static int[] countsOf(int[] owner, int members) {
        int[] counts = new int[members];
        for (int member : owner) {
            counts[member]++;
        }
        return counts;
    }
}
