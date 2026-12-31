package org.denktask.simulation;

import org.denktask.allocation.Fairness;
import org.denktask.allocation.Method;
import org.denktask.allocation.MultiWeekRun;
import org.denktask.allocation.WeeklyInstance;

import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Collections;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Her (n, m, rho, tekrar) için örneği bir kez üretir, aynı girdiyi beş yönteme verir ve
 * haftalık ile dört haftalık birikimli ölçütleri ayrı CSV dosyalarına yazar.
 */
public final class ExperimentRunner {
    public static final String WEEKLY_HEADER = "dataset_type,run_id,scenario_id,n,m,rho,replicate_id,seed,method,"
            + "week,total,gini,max,spread,ef1_pass,person_loads";
    public static final String SUMMARY_HEADER = "dataset_type,run_id,scenario_id,n,m,rho,replicate_id,seed,method,"
            + "weeks,total,gini,max,spread,ef1_violation_weeks,person_loads";

    /** Çalışma sonucu sayaçları; manifest ve doğrulama için. */
    public record Stats(long weeklyRows, long summaryRows, long expectedWeeklyRows, long expectedSummaryRows,
                        Map<Method, long[]> ef1ByMethod) {
        /** @return yöntem başına {ihlal eden yöntem-hafta, toplam yöntem-hafta} */
        public long[] ef1(Method method) {
            return ef1ByMethod.get(method);
        }
    }

    private ExperimentRunner() {
    }

    public static String scenarioId(int n, int m, double rho) {
        return String.format(Locale.US, "n%d_m%d_rho%s", n, m, trim(rho));
    }

    public static Stats run(SimulationConfig config) throws IOException {
        Files.createDirectories(config.outDir());
        Map<Method, long[]> ef1 = new EnumMap<>(Method.class);
        for (Method method : Method.values()) {
            ef1.put(method, new long[2]);
        }
        long weeklyRows = 0;
        long summaryRows = 0;

        try (BufferedWriter weekly = Files.newBufferedWriter(config.outDir().resolve("weekly.csv"), StandardCharsets.UTF_8);
             BufferedWriter summary = Files.newBufferedWriter(config.outDir().resolve("summary4w.csv"), StandardCharsets.UTF_8)) {
            weekly.write(WEEKLY_HEADER);
            weekly.newLine();
            summary.write(SUMMARY_HEADER);
            summary.newLine();

            for (int n : config.members()) {
                for (int m : config.chores()) {
                    for (double rho : config.rhos()) {
                        String scenario = scenarioId(n, m, rho);
                        for (int rep = 0; rep < config.replicates(); rep++) {
                            long seed = SyntheticGenerator.derive(config.baseSeed(), n, m, Math.round(rho * 1000), rep);
                            WeeklyInstance instance = SyntheticGenerator.generate(n, m, rho, seed).instance();
                            List<WeeklyInstance> weeks = Collections.nCopies(config.weeks(), instance);
                            String prefix = String.join(",", config.datasetType(), config.runId(), scenario,
                                    String.valueOf(n), String.valueOf(m), trim(rho), String.valueOf(rep),
                                    String.valueOf(seed));

                            for (Method method : Method.values()) {
                                MultiWeekRun.Result result = MultiWeekRun.run(method, weeks, methodSeed(seed, method));
                                for (int w = 0; w < config.weeks(); w++) {
                                    int[] owner = result.allocations().get(w);
                                    double[] loads = Fairness.loads(instance, owner);
                                    boolean pass = Fairness.isEf1(instance, owner);
                                    long[] counter = ef1.get(method);
                                    counter[1]++;
                                    if (!pass) {
                                        counter[0]++;
                                    }
                                    weekly.write(prefix + "," + method + "," + (w + 1) + "," + metrics(loads)
                                            + "," + pass + "," + people(loads));
                                    weekly.newLine();
                                    weeklyRows++;
                                }
                                double[] cumulative = result.cumulativeLoad();
                                summary.write(prefix + "," + method + "," + config.weeks() + "," + metrics(cumulative)
                                        + "," + result.ef1ViolationWeeks() + "," + people(cumulative));
                                summary.newLine();
                                summaryRows++;
                            }
                        }
                    }
                }
            }
        }
        long runs = (long) config.conditions() * config.replicates() * Method.values().length;
        return new Stats(weeklyRows, summaryRows, runs * config.weeks(), runs, ef1);
    }

    /** Her yöntemin rastgele akışı kendi tohumundan türer; yöntem sırası sonucu değiştirmez. */
    public static long methodSeed(long instanceSeed, Method method) {
        return SyntheticGenerator.derive(instanceSeed, method.ordinal() + 1L);
    }

    private static String metrics(double[] loads) {
        return num(Fairness.total(loads)) + "," + num(Fairness.gini(loads)) + ","
                + num(Fairness.max(loads)) + "," + num(Fairness.spread(loads));
    }

    private static String people(double[] loads) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < loads.length; i++) {
            if (i > 0) {
                sb.append('|');
            }
            sb.append(num(loads[i]));
        }
        return sb.toString();
    }

    private static String num(double value) {
        if (Double.isNaN(value) || Double.isInfinite(value)) {
            throw new IllegalStateException("Sonlu olmayan ölçüt değeri üretildi");
        }
        return String.format(Locale.US, "%.6f", value);
    }

    private static String trim(double rho) {
        return rho == Math.rint(rho) ? String.valueOf((long) rho) : String.valueOf(rho);
    }
}
