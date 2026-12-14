package org.denktask.simulation;

import org.denktask.allocation.Fairness;
import org.denktask.allocation.Method;
import org.denktask.allocation.MultiWeekRun;
import org.denktask.allocation.Normalizer;
import org.denktask.allocation.WeeklyInstance;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Random;

public class Main {

    public static void main(String[] args) throws IOException {
        if (args.length == 0 || args[0].equals("example")) {
            legacyExample();
            return;
        }
        SimulationConfig config = SimulationConfig.parse(args);
        ExperimentRunner.Stats stats = ExperimentRunner.run(config);
        List<String> errors = CsvValidator.validate(config.outDir(), stats);
        ManifestWriter.write(config, args, stats, errors);
        System.out.println("Koşul sayısı: " + config.conditions() + ", tekrar: " + config.replicates()
                + ", haftalık satır: " + stats.weeklyRows() + ", özet satır: " + stats.summaryRows());
        System.out.println("Çıktı dizini: " + config.outDir());
        if (!errors.isEmpty()) {
            errors.forEach(System.err::println);
            System.exit(1);
        }
        System.out.println("CSV doğrulaması geçti.");
    }

    /** İlk prototip: seed=42, 3 kişi × 10 iş × 4 hafta; davranışı değiştirilmedi. */
    private static void legacyExample() throws IOException {
        int members = 3;
        int chores = 10;
        int weeks = 4;
        long seed = 42;

        WeeklyInstance instance = randomInstance(members, chores, new Random(seed));
        List<WeeklyInstance> allWeeks = Collections.nCopies(weeks, instance);

        List<String> lines = new ArrayList<>();
        lines.add("method,total,max,spread,gini,ef1_violation_weeks");

        for (Method method : Method.values()) {
            MultiWeekRun.Result result = MultiWeekRun.run(method, allWeeks, seed);
            double[] loads = result.cumulativeLoad();
            lines.add(String.format(Locale.US, "%s,%.3f,%.3f,%.3f,%.4f,%d",
                    method,
                    Fairness.total(loads),
                    Fairness.max(loads),
                    Fairness.spread(loads),
                    Fairness.gini(loads),
                    result.ef1ViolationWeeks()));
        }

        Path output = Path.of("simulation", "target", "ornek.csv");
        Files.createDirectories(output.getParent());
        Files.write(output, lines);

        lines.forEach(System.out::println);
        System.out.println("CSV yazildi: " + output);
    }

    /** Rastgele efor ve hoslanmama puanlari (1-5) ile bir haftalik girdi uretir. */
    private static WeeklyInstance randomInstance(int members, int chores, Random random) {
        double[] effort = new double[chores];
        for (int c = 0; c < chores; c++) {
            effort[c] = 1 + random.nextInt(5);
        }
        double[][] dislike = new double[members][chores];
        for (int i = 0; i < members; i++) {
            for (int c = 0; c < chores; c++) {
                dislike[i][c] = 1 + random.nextInt(5);
            }
        }
        return new WeeklyInstance(effort, Normalizer.normalize(dislike));
    }
}