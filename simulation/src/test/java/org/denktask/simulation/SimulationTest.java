package org.denktask.simulation;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.denktask.allocation.Method;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class SimulationTest {

    private static SimulationConfig config(Path dir, String... extra) {
        String[] base = {"--out", dir.toString()};
        String[] all = new String[base.length + extra.length];
        System.arraycopy(base, 0, all, 0, base.length);
        System.arraycopy(extra, 0, all, base.length, extra.length);
        return SimulationConfig.parse(all);
    }

    @Test
    void defaultStructureIs16ScenariosTimes3RhosEquals48Conditions(@TempDir Path dir) {
        SimulationConfig config = config(dir);
        assertEquals(48, config.conditions());
        assertEquals(4, config.weeks());
        assertEquals(SimulationConfig.PILOT_TYPE, config.datasetType());
    }

    @Test
    void largeReplicateCountIsLockedUnlessExplicitlyAllowed(@TempDir Path dir) {
        assertThrows(IllegalArgumentException.class, () -> config(dir, "--replicates", "1000"));
        assertEquals(1000, config(dir, "--replicates", "1000", "--allow-large").replicates());
    }

    @Test
    void invalidOptionsAreRejected(@TempDir Path dir) {
        assertThrows(IllegalArgumentException.class, () -> config(dir, "--rhos", "1.5"));
        assertThrows(IllegalArgumentException.class, () -> config(dir, "--replicates", "0"));
        assertThrows(IllegalArgumentException.class, () -> config(dir, "--bilinmeyen", "1"));
    }

    @Test
    void generatedScoresAreIntegersInRangeBeforeNormalization() {
        for (double rho : new double[] {0, 0.5, 0.8}) {
            SyntheticGenerator.Sample sample = SyntheticGenerator.generate(6, 25, rho, 99);
            for (double w : sample.effort()) {
                assertTrue(w >= 1 && w <= 5 && w == Math.rint(w));
            }
            for (double[] row : sample.rawDislike()) {
                for (double r : row) {
                    assertTrue(r >= 1 && r <= 5 && r == Math.rint(r), "r=" + r);
                }
            }
        }
    }

    @Test
    void rhoOneMakesEveryMemberShareTheCommonScore() {
        double[][] raw = SyntheticGenerator.generate(5, 20, 1.0, 7).rawDislike();
        for (int c = 0; c < 20; c++) {
            for (int i = 1; i < 5; i++) {
                assertEquals(raw[0][c], raw[i][c]);
            }
        }
    }

    @Test
    void sameSeedGivesSameSampleAndDerivedSeedsDiffer() {
        assertEquals(SyntheticGenerator.generate(4, 15, 0.5, 5).instance().toString(),
                SyntheticGenerator.generate(4, 15, 0.5, 5).instance().toString());
        assertTrue(SyntheticGenerator.derive(1, 3, 10, 500, 0) != SyntheticGenerator.derive(1, 3, 10, 500, 1));
    }

    @Test
    void methodSeedsAreDistinctPerMethod() {
        long a = ExperimentRunner.methodSeed(123, Method.A1_ROUND_ROBIN);
        long b = ExperimentRunner.methodSeed(123, Method.A2_CUMULATIVE_ROUND_ROBIN);
        assertTrue(a != b);
    }

    @Test
    void fullStructureSmokeRunHasExpectedRowCountsAndValidCsv(@TempDir Path dir) throws IOException {
        SimulationConfig config = config(dir, "--replicates", "2");
        ExperimentRunner.Stats stats = ExperimentRunner.run(config);
        // 48 koşul × 2 tekrar × 5 yöntem = 480 özet; × 4 hafta = 1920 haftalık satır
        assertEquals(480, stats.summaryRows());
        assertEquals(1920, stats.weeklyRows());
        assertEquals(List.of(), CsvValidator.validate(dir, stats));
        assertEquals(1921, Files.readAllLines(dir.resolve("weekly.csv")).size());
        assertEquals(481, Files.readAllLines(dir.resolve("summary4w.csv")).size());
    }

    @Test
    void tooSmallMemberOrChoreCountsAreRejected(@TempDir Path dir) {
        assertThrows(IllegalArgumentException.class, () -> config(dir, "--members", "1,3"));
        assertThrows(IllegalArgumentException.class, () -> config(dir, "--chores", "0"));
        assertEquals(2, config(dir, "--members", "2").members().get(0));
    }

    @Test
    void validatorCatchesInfinityAndBlankValues(@TempDir Path dir) throws IOException {
        ExperimentRunner.Stats stats = ExperimentRunner.run(config(dir, "--replicates", "1",
                "--members", "3", "--chores", "10", "--rhos", "0.5"));
        assertEquals(List.of(), CsvValidator.validate(dir, stats));
        Path weekly = dir.resolve("weekly.csv");
        List<String> lines = Files.readAllLines(weekly);
        String[] f = lines.get(1).split(",", -1);
        f[10] = "Infinity";
        lines.set(1, String.join(",", f));
        f = lines.get(2).split(",", -1);
        f[11] = "";
        lines.set(2, String.join(",", f));
        Files.write(weekly, lines);
        assertEquals(2, CsvValidator.validate(dir, stats).size());
    }

    @Test
    void manifestKeepsJsonValidWhenCommandContainsNewline(@TempDir Path dir) throws IOException {
        SimulationConfig config = config(dir, "--replicates", "1", "--members", "3", "--chores", "10", "--rhos", "0.5");
        ExperimentRunner.Stats stats = ExperimentRunner.run(config);
        ManifestWriter.write(config, new String[] {"--run-id", "a\nb"}, stats, List.of());
        String manifest = Files.readString(dir.resolve("manifest.json"));
        assertTrue(manifest.lines().noneMatch(l -> l.equals("b")), "Satır sonu JSON'u bölmemeli");
        assertTrue(manifest.contains("a b"));
    }

    @Test
    void sameConfigGivesIdenticalFilesAndA1A2WeeklyEf1Holds(@TempDir Path first, @TempDir Path second) throws IOException {
        ExperimentRunner.Stats stats = ExperimentRunner.run(config(first, "--replicates", "3", "--members", "3,4", "--chores", "10,15"));
        ExperimentRunner.run(config(second, "--replicates", "3", "--members", "3,4", "--chores", "10,15"));
        // run_id aynı (varsayılan), çıktı dizini farklı: dosya içerikleri birebir aynı olmalı.
        assertEquals(Files.readString(first.resolve("weekly.csv")), Files.readString(second.resolve("weekly.csv")));
        assertEquals(0, stats.ef1(Method.A1_ROUND_ROBIN)[0]);
        assertEquals(0, stats.ef1(Method.A2_CUMULATIVE_ROUND_ROBIN)[0]);
    }
}
