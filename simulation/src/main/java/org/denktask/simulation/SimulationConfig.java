package org.denktask.simulation;

import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Bir simülasyon çalışmasının ayarları. Küçük deneme ve tam çalışma yalnızca bu ayarlarla ayrılır.
 *
 * @param datasetType çıktıların etiketi; teknik pilot için "technical_pilot_exploratory"
 * @param baseSeed    tüm örnek tohumlarının türetildiği ana tohum (manifestte kayıtlıdır)
 * @param replicates  her (n, m, rho) koşulu için üretilecek hane örneği sayısı
 */
public record SimulationConfig(
        String datasetType,
        String runId,
        long baseSeed,
        int replicates,
        int weeks,
        List<Integer> members,
        List<Integer> chores,
        List<Double> rhos,
        Path outDir) {

    public static final String PILOT_TYPE = "technical_pilot_exploratory";
    /** Pilot için ayrılmış ana tohum; nihai deney farklı ve açıkça verilen bir tohum kullanmalıdır. */
    public static final long DEFAULT_PILOT_SEED = 20261214L;
    /** Bunun üstündeki tekrar sayısı, danışman/OSF kararı öncesi yanlışlıkla çalıştırılmasın diye kilitlidir. */
    public static final int PILOT_MAX_REPLICATES = 100;

    public int conditions() {
        return members.size() * chores.size() * rhos.size();
    }

    public static SimulationConfig parse(String[] args) {
        String datasetType = PILOT_TYPE;
        String runId = null;
        long seed = DEFAULT_PILOT_SEED;
        int replicates = 3;
        int weeks = 4;
        List<Integer> members = List.of(3, 4, 5, 6);
        List<Integer> chores = List.of(10, 15, 20, 25);
        List<Double> rhos = List.of(0.0, 0.5, 0.8);
        Path out = null;
        boolean allowLarge = false;

        for (int k = 0; k < args.length; k++) {
            String key = args[k];
            if (key.equals("--allow-large")) {
                allowLarge = true;
                continue;
            }
            if (k + 1 >= args.length) {
                throw new IllegalArgumentException("Değer eksik: " + key);
            }
            String value = args[++k];
            switch (key) {
                case "--dataset-type" -> datasetType = value;
                case "--run-id" -> runId = value;
                case "--seed" -> seed = Long.parseLong(value);
                case "--replicates" -> replicates = Integer.parseInt(value);
                case "--weeks" -> weeks = Integer.parseInt(value);
                case "--members" -> members = ints(value);
                case "--chores" -> chores = ints(value);
                case "--rhos" -> rhos = doubles(value);
                case "--out" -> out = Path.of(value);
                default -> throw new IllegalArgumentException("Bilinmeyen seçenek: " + key);
            }
        }
        if (replicates < 1 || weeks < 1) {
            throw new IllegalArgumentException("Tekrar ve hafta sayısı en az 1 olmalı");
        }
        for (int n : members) {
            if (n < 2) {
                throw new IllegalArgumentException("Üye sayısı en az 2 olmalı: " + n);
            }
        }
        for (int m : chores) {
            if (m < 1) {
                throw new IllegalArgumentException("İş sayısı en az 1 olmalı: " + m);
            }
        }
        for (double rho : rhos) {
            if (!(rho >= 0 && rho <= 1)) {
                throw new IllegalArgumentException("rho [0,1] aralığında olmalı: " + rho);
            }
        }
        if (replicates > PILOT_MAX_REPLICATES && !allowLarge) {
            throw new IllegalArgumentException("Tekrar sayısı " + PILOT_MAX_REPLICATES + " üstünde: nihai çalışma "
                    + "danışman kararı ve OSF ön kaydı sonrası yapılır. Bilerek çalıştıracaksan --allow-large ekle.");
        }
        if (runId == null) {
            runId = String.format(Locale.US, "pilot_seed%d_rep%d", seed, replicates);
        }
        if (out == null) {
            out = Path.of("simulation", "output", runId);
        }
        return new SimulationConfig(datasetType, runId, seed, replicates, weeks, members, chores, rhos, out);
    }

    private static List<Integer> ints(String csv) {
        List<Integer> list = new ArrayList<>();
        for (String part : csv.split(",")) {
            list.add(Integer.parseInt(part.trim()));
        }
        return List.copyOf(list);
    }

    private static List<Double> doubles(String csv) {
        List<Double> list = new ArrayList<>();
        for (String part : csv.split(",")) {
            list.add(Double.parseDouble(part.trim()));
        }
        return List.copyOf(list);
    }
}
