package org.denktask.simulation;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Üretilen CSV dosyalarını satır sayısı, boş alan ve eşleştirme anahtarı açısından denetler. */
public final class CsvValidator {
    private CsvValidator() {
    }

    /** @return hata mesajları; boşsa denetim geçti */
    public static List<String> validate(Path outDir, ExperimentRunner.Stats stats) throws IOException {
        List<String> errors = new java.util.ArrayList<>();
        List<String> weekly = Files.readAllLines(outDir.resolve("weekly.csv"));
        List<String> summary = Files.readAllLines(outDir.resolve("summary4w.csv"));

        if (weekly.size() - 1 != stats.expectedWeeklyRows()) {
            errors.add("weekly.csv satır sayısı " + (weekly.size() - 1) + ", beklenen " + stats.expectedWeeklyRows());
        }
        if (summary.size() - 1 != stats.expectedSummaryRows()) {
            errors.add("summary4w.csv satır sayısı " + (summary.size() - 1) + ", beklenen " + stats.expectedSummaryRows());
        }
        check(weekly, 16, "weekly.csv", errors);
        check(summary, 16, "summary4w.csv", errors);

        // Eşleştirme anahtarı: (scenario_id, replicate_id, method) özet dosyasında tekil olmalı.
        Set<String> keys = new HashSet<>();
        for (String line : summary.subList(1, summary.size())) {
            String[] f = line.split(",", -1);
            if (!keys.add(f[2] + "/" + f[6] + "/" + f[8])) {
                errors.add("Yinelenen eşleştirme anahtarı: " + f[2] + "/" + f[6] + "/" + f[8]);
            }
        }
        // Haftalık anahtar: (scenario_id, replicate_id, method, week).
        Set<String> weeklyKeys = new HashSet<>();
        for (String line : weekly.subList(1, weekly.size())) {
            String[] f = line.split(",", -1);
            if (!weeklyKeys.add(f[2] + "/" + f[6] + "/" + f[8] + "/" + f[9])) {
                errors.add("Yinelenen haftalık anahtar: " + f[2] + "/" + f[6] + "/" + f[8] + "/" + f[9]);
            }
        }
        return errors;
    }

    private static void check(List<String> lines, int columns, String name, List<String> errors) {
        for (int k = 1; k < lines.size(); k++) {
            String[] f = lines.get(k).split(",", -1);
            if (f.length != columns) {
                errors.add(name + " satır " + (k + 1) + ": " + f.length + " sütun");
                continue;
            }
            for (String value : f) {
                if (value.isBlank() || value.equals("NaN") || value.equals("null") || value.endsWith("Infinity")) {
                    errors.add(name + " satır " + (k + 1) + ": boş/NaN/null/Infinity alan");
                    break;
                }
            }
        }
    }
}
