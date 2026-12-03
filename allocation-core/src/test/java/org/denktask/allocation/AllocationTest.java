package org.denktask.allocation;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

class AllocationTest {

    static WeeklyInstance randomInstance(int members, int chores, Random random) {
        double[] effort = new double[chores];
        double[][] dislike = new double[members][chores];
        for (int c = 0; c < chores; c++) {
            effort[c] = 1 + random.nextInt(5);
            for (int i = 0; i < members; i++) {
                dislike[i][c] = 1 + random.nextInt(5);
            }
        }
        return new WeeklyInstance(effort, Normalizer.normalize(dislike));
    }

    @ParameterizedTest
    @EnumSource(Method.class)
    void everyChoreGetsExactlyOneValidOwner(Method method) {
        Random random = new Random(1);
        for (int members = 3; members <= 6; members++) {
            for (int chores : new int[] {10, 15, 20, 25}) {
                WeeklyInstance instance = randomInstance(members, chores, random);
                int[] owner = method.allocate(instance, 2, new double[members], random);
                assertEquals(chores, owner.length);
                for (int member : owner) {
                    assertTrue(member >= 0 && member < members);
                }
            }
        }
    }

    @ParameterizedTest
    @EnumSource(Method.class)
    void sameSeedGivesSameResult(Method method) {
        WeeklyInstance instance = randomInstance(4, 15, new Random(2));
        List<WeeklyInstance> weeks = Collections.nCopies(4, instance);
        MultiWeekRun.Result first = MultiWeekRun.run(method, weeks, 42);
        MultiWeekRun.Result second = MultiWeekRun.run(method, weeks, 42);
        for (int week = 0; week < 4; week++) {
            assertArrayEquals(first.allocations().get(week), second.allocations().get(week));
        }
    }

    @ParameterizedTest
    @EnumSource(names = {"A1_ROUND_ROBIN", "A2_CUMULATIVE_ROUND_ROBIN"})
    void roundRobinIsAlwaysEf1(Method method) {
        Random random = new Random(3);
        for (int trial = 0; trial < 5000; trial++) {
            int members = 3 + random.nextInt(4);
            int chores = 1 + random.nextInt(25);
            List<WeeklyInstance> weeks = Collections.nCopies(4, randomInstance(members, chores, random));
            assertEquals(0, MultiWeekRun.run(method, weeks, trial).ef1ViolationWeeks(), weeks.get(0).toString());
        }
    }

    @ParameterizedTest
    @EnumSource(names = {"B1_ROTATION", "B2_RANDOM_BALANCED", "A1_ROUND_ROBIN", "A2_CUMULATIVE_ROUND_ROBIN"})
    void choreCountsDifferByAtMostOneRealOrDummy(Method method) {
        Random random = new Random(4);
        WeeklyInstance instance = randomInstance(4, 15, random);
        int[] count = new int[4];
        for (int member : method.allocate(instance, 0, new double[4], random)) {
            count[member]++;
        }
        assertEquals(1, Arrays.stream(count).max().getAsInt() - Arrays.stream(count).min().getAsInt());
    }

    @Test
    void rotationShiftsByOneMemberEachWeek() {
        WeeklyInstance instance = randomInstance(3, 4, new Random(5));
        assertArrayEquals(new int[] {0, 1, 2, 0},
                Method.B1_ROTATION.allocate(instance, 0, new double[3], new Random()));
        assertArrayEquals(new int[] {1, 2, 0, 1},
                Method.B1_ROTATION.allocate(instance, 1, new double[3], new Random()));
    }

    @Test
    void mostLoadedMemberPicksFirst() {
        assertArrayEquals(new int[] {1, 2, 0},
                RoundRobin.orderByLoad(new double[] {5, 30, 12}, new Random(6)));
    }

    @Test
    void pickerTakesOwnCheapestChore() {
        WeeklyInstance instance = new WeeklyInstance(
                new double[] {1, 1},
                new double[][] {{5, 1}, {1, 5}});
        assertArrayEquals(new int[] {1, 0}, RoundRobin.pick(instance, new int[] {0, 1}, new Random(7)));
    }

    @Test
    void earlyPickerGetsTheDummyAndSoFewerChores() {
        WeeklyInstance instance = randomInstance(3, 4, new Random(8));
        int[] owner = RoundRobin.pick(instance, new int[] {2, 0, 1}, new Random(8));
        assertEquals(1, Arrays.stream(owner).filter(m -> m == 2).count());
    }

    @Test
    void effortBalancingBalancesEffort() {
        WeeklyInstance instance = new WeeklyInstance(
                new double[] {5, 3, 2, 4, 1, 3},
                new double[][] {{1, 1, 1, 1, 1, 1}, {1, 1, 1, 1, 1, 1}, {1, 1, 1, 1, 1, 1}});
        double[] loads = Fairness.loads(instance,
                Method.B3_EFFORT_BALANCING.allocate(instance, 0, new double[3], new Random(9)));
        assertArrayEquals(new double[] {6, 6, 6}, loads, 1e-9);
    }

    @Test
    void ef1CheckerDetectsViolation() {
        WeeklyInstance instance = new WeeklyInstance(
                new double[] {1, 1, 1},
                new double[][] {{1, 1, 1}, {1, 1, 1}});
        assertFalse(Fairness.isEf1(instance, new int[] {0, 0, 0}));
        assertTrue(Fairness.isEf1(instance, new int[] {0, 0, 1}));
    }

    @Test
    void giniOfKnownDistributions() {
        assertEquals(0, Fairness.gini(new double[] {4, 4, 4}), 1e-12);
        assertEquals(2.0 / 3, Fairness.gini(new double[] {0, 0, 9}), 1e-12);
        assertEquals(0, Fairness.gini(new double[] {0, 0}), 1e-12);
    }

    @Test
    void normalizationEqualizesTotals() {
        double[][] result = Normalizer.normalize(new double[][] {{1, 2, 3}, {5, 5, 5}});
        assertEquals(9, Arrays.stream(result[0]).sum(), 1e-12);
        assertEquals(9, Arrays.stream(result[1]).sum(), 1e-12);
    }

    @Test
    void invalidInputIsRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> new WeeklyInstance(new double[] {1}, new double[][] {{0}}));
        assertThrows(IllegalArgumentException.class,
                () -> Method.A2_CUMULATIVE_ROUND_ROBIN.allocate(
                        randomInstance(3, 5, new Random()), 0, new double[2], new Random()));
    }
}
