package org.denktask.simulation;

import org.denktask.allocation.Method;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.TimeUnit;

/** Çalışmanın konfig, tohum, kod sürümü ve komutunu kaydeden manifest.json dosyasını yazar. */
public final class ManifestWriter {
    private ManifestWriter() {
    }

    public static void write(SimulationConfig config, String[] args, ExperimentRunner.Stats stats,
                             List<String> validationErrors) throws IOException {
        StringBuilder sb = new StringBuilder();
        sb.append("{\n");
        field(sb, "label", label(config), true);
        field(sb, "dataset_type", config.datasetType(), true);
        field(sb, "run_id", config.runId(), true);
        field(sb, "created_at", OffsetDateTime.now().toString(), true);
        field(sb, "git_commit", git("rev-parse", "HEAD"), true);
        field(sb, "git_dirty", String.valueOf(!git("status", "--porcelain", "--", ".", ":(exclude)simulation/output").isEmpty()), false);
        field(sb, "command", "java -cp allocation-core/target/classes;simulation/target/classes "
                + "org.denktask.simulation.Main " + String.join(" ", args), true);
        field(sb, "base_seed", String.valueOf(config.baseSeed()), false);
        field(sb, "seed_rule", "örnek tohumu = SplitMix64(base_seed, n, m, round(rho*1000), replicate_id); "
                + "yöntem tohumu = SplitMix64(örnek tohumu, yöntem sırası+1)", true);
        field(sb, "replicates", String.valueOf(config.replicates()), false);
        field(sb, "weeks", String.valueOf(config.weeks()), false);
        field(sb, "members", config.members().toString(), false);
        field(sb, "chores", config.chores().toString(), false);
        field(sb, "rhos", config.rhos().toString(), false);
        field(sb, "conditions", String.valueOf(config.conditions()), false);
        field(sb, "weekly_rows", stats.weeklyRows() + " (beklenen " + stats.expectedWeeklyRows() + ")", true);
        field(sb, "summary_rows", stats.summaryRows() + " (beklenen " + stats.expectedSummaryRows() + ")", true);
        field(sb, "assumptions", "yuvarlama Math.round; normalizasyon tüm iş örnekleri üzerinden; "
                + "4 hafta aynı profil ve iş listesi; sanal iş sıranın başında atlanır; hepsi danışman onayı bekliyor", true);

        sb.append("  \"ef1_violation_share_d1\": {\n");
        long violations = 0;
        long total = 0;
        List<String> rows = new ArrayList<>();
        for (Method method : Method.values()) {
            long[] c = stats.ef1(method);
            violations += c[0];
            total += c[1];
            rows.add(String.format(Locale.US, "    \"%s\": {\"violating_method_weeks\": %d, \"method_weeks\": %d, \"share\": %.6f}",
                    method, c[0], c[1], c[1] == 0 ? 0.0 : (double) c[0] / c[1]));
        }
        sb.append(String.join(",\n", rows)).append("\n  },\n");
        field(sb, "ef1_violation_share_all_methods", String.format(Locale.US, "%.6f", total == 0 ? 0.0 : (double) violations / total), false);
        field(sb, "validation", validationErrors.isEmpty() ? "geçti" : "başarısız: " + validationErrors, true, true);
        sb.append("}\n");
        Files.writeString(config.outDir().resolve("manifest.json"), sb.toString(), StandardCharsets.UTF_8);
    }

    private static String label(SimulationConfig config) {
        return config.datasetType().equals(SimulationConfig.PILOT_TYPE)
                ? "teknik pilot — keşfedici, nihai hipotez testi değil; sentetik veri, gerçek katılımcı verisi değil"
                : "sentetik veri; gerçek katılımcı verisi değil";
    }

    private static void field(StringBuilder sb, String key, String value, boolean quote) {
        field(sb, key, value, quote, false);
    }

    private static void field(StringBuilder sb, String key, String value, boolean quote, boolean last) {
        sb.append("  \"").append(key).append("\": ");
        String safe = value.replace("\\", "\\\\").replace("\"", "\\\"").replace("\r", "").replace("\n", " ");
        sb.append(quote ? "\"" + safe + "\"" : value);
        sb.append(last ? "\n" : ",\n");
    }

    private static String git(String... args) {
        try {
            List<String> command = new ArrayList<>();
            command.add("git");
            command.addAll(List.of(args));
            Process process = new ProcessBuilder(command).redirectErrorStream(true).start();
            String out = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8).trim();
            process.waitFor(10, TimeUnit.SECONDS);
            return process.exitValue() == 0 ? out : "unknown";
        } catch (IOException | InterruptedException | IllegalThreadStateException e) {
            return "unknown";
        }
    }
}
