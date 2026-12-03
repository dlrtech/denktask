package org.denktask.allocation;

import java.util.Arrays;

/**
 * Bir hanenin bir haftalık dağıtım girdisi. Aynı iş türünün her tekrarı ayrı bir iştir.
 */
public final class WeeklyInstance {
    private final double[] effort;
    private final double[][] cost;

    /**
     * @param effort  w(c), her iş için efor puanı
     * @param dislike r_i(c), [üye][iş]; gerekiyorsa önceden {@link Normalizer} ile ölçeklenmiş olmalı
     */
    public WeeklyInstance(double[] effort, double[][] dislike) {
        if (dislike.length == 0) {
            throw new IllegalArgumentException("En az bir üye gerekir");
        }
        this.effort = effort.clone();
        for (double w : this.effort) {
            requirePositive(w);
        }
        this.cost = new double[dislike.length][effort.length];
        for (int i = 0; i < dislike.length; i++) {
            if (dislike[i].length != effort.length) {
                throw new IllegalArgumentException("Üye " + i + " için puan sayısı iş sayısına eşit değil");
            }
            for (int c = 0; c < effort.length; c++) {
                requirePositive(dislike[i][c]);
                cost[i][c] = effort[c] * dislike[i][c];
            }
        }
    }

    private static void requirePositive(double value) {
        if (!(value > 0) || Double.isInfinite(value)) {
            throw new IllegalArgumentException("Puanlar pozitif ve sonlu olmalı: " + value);
        }
    }

    public int members() {
        return cost.length;
    }

    public int chores() {
        return effort.length;
    }

    public double effort(int chore) {
        return effort[chore];
    }

    /** z_i(c) = w(c) · r_i(c) */
    public double cost(int member, int chore) {
        return cost[member][chore];
    }

    @Override
    public String toString() {
        return "WeeklyInstance{effort=" + Arrays.toString(effort) + ", cost=" + Arrays.deepToString(cost) + "}";
    }
}
