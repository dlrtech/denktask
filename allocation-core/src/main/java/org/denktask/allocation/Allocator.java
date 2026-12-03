package org.denktask.allocation;

import java.util.Random;

/** Bir haftalık dağıtım yöntemi. */
public interface Allocator {
    /**
     * @param instance       haftanın girdisi
     * @param week           0'dan başlayan hafta numarası
     * @param cumulativeLoad üyelerin önceki haftalardan biriken kişisel yükü
     * @param random         eşitlik bozma ve karıştırma için tohumlu üreteç
     * @return her iş için atanan üyenin numarası
     */
    int[] allocate(WeeklyInstance instance, int week, double[] cumulativeLoad, Random random);
}
