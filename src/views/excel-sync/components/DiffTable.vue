<template>
  <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden mb-6">
    <!-- Top Action Bar -->
    <div class="p-4 bg-gradient-to-l from-blue-50/70 via-white to-white border-b border-slate-200/80 flex items-center justify-between flex-wrap gap-3">
      <div class="text-xs text-slate-600 font-medium flex items-center flex-wrap gap-2">
        <span v-if="actionableCount > 0">
          <strong class="text-slate-900 font-black">{{ formatNumberFa(actionableCount) }} کالا</strong> آماده به‌روزرسانی یا ثبت در فروشگاه است.
        </span>
        <span v-else class="text-emerald-700 font-bold">
          ✓ همه کالاهای تطبیق‌یافته با فروشگاه کاملاً به‌روز هستند و تغییری برای اعمال وجود ندارد.
        </span>

        <span
          v-if="(appliedProfitPercent && appliedProfitPercent > 0) || (appliedRoundingRule && appliedRoundingRule !== 'no_rounding')"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-bold shadow-2xs"
        >
          <span>فرمول فعال:</span>
          <template v-if="appliedProfitPercent && appliedProfitPercent > 0">+{{ formatNumberFa(appliedProfitPercent) }}٪ سود</template>
          <template v-if="appliedProfitPercent && appliedProfitPercent > 0 && appliedRoundingRule && appliedRoundingRule !== 'no_rounding'"> • </template>
          <template v-if="appliedRoundingRule === 'round_1000'">رند ۱,۰۰۰ تومان</template>
          <template v-else-if="appliedRoundingRule === 'round_10000'">رند ۱۰,۰۰۰ تومان</template>
        </span>
      </div>

      <button 
        type="button" 
        class="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="isCommitting || actionableCount === 0"
        @click="$emit('commit')"
      >
        <span v-if="isCommitting">در حال اعمال روی فروشگاه...</span>
        <span v-else-if="actionableCount > 0">اعمال تغییرات روی فروشگاه ({{ formatNumberFa(actionableCount) }} کالا)</span>
        <span v-else>تغییری برای اعمال وجود ندارد</span>
      </button>
    </div>

    <!-- Filter & Search Toolbar -->
    <div class="p-4 bg-slate-50/50 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
      <!-- Search Box -->
      <div class="relative w-full sm:w-72">
        <input
          :value="searchQuery"
          type="text"
          placeholder="جستجوی نام یا کد کالا (SKU)..."
          class="w-full pl-8 pr-9 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-2xs"
          @input="setSearch(($event.target as HTMLInputElement).value)"
        />
        <Search :size="15" class="absolute right-3 top-2.5 text-slate-400" />
        <button
          v-if="searchQuery"
          type="button"
          class="absolute left-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
          @click="setSearch('')"
        >
          <X :size="14" />
        </button>
      </div>

      <!-- Filter Pills -->
      <div class="flex items-center gap-1.5 flex-wrap text-xs">
        <button
          type="button"
          class="px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5"
          :class="activeFilter === 'all' 
            ? 'bg-blue-600 text-white shadow-2xs' 
            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'"
          @click="setFilter('all')"
        >
          <span>همه کالاها</span>
          <span class="text-[11px] opacity-80">({{ formatNumberFa(allItems.length) }})</span>
        </button>

        <button
          v-if="changedCount > 0"
          type="button"
          class="px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5"
          :class="activeFilter === 'changed' 
            ? 'bg-blue-600 text-white shadow-2xs' 
            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'"
          @click="setFilter('changed')"
        >
          <span>دارای تغییر</span>
          <span class="text-[11px] opacity-80">({{ formatNumberFa(changedCount) }})</span>
        </button>

        <button
          v-if="createdCount > 0"
          type="button"
          class="px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5"
          :class="activeFilter === 'created' 
            ? 'bg-blue-600 text-white shadow-2xs' 
            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'"
          @click="setFilter('created')"
        >
          <span>کالاهای جدید</span>
          <span class="text-[11px] opacity-80">({{ formatNumberFa(createdCount) }})</span>
        </button>

        <button
          v-if="priceChangedCount > 0"
          type="button"
          class="px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5"
          :class="activeFilter === 'price_changed' 
            ? 'bg-blue-600 text-white shadow-2xs' 
            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'"
          @click="setFilter('price_changed')"
        >
          <span>تغییر قیمت</span>
          <span class="text-[11px] opacity-80">({{ formatNumberFa(priceChangedCount) }})</span>
        </button>

        <button
          v-if="outOfStockCount > 0"
          type="button"
          class="px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5"
          :class="activeFilter === 'out_of_stock' 
            ? 'bg-blue-600 text-white shadow-2xs' 
            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'"
          @click="setFilter('out_of_stock')"
        >
          <span>ناموجود</span>
          <span class="text-[11px] opacity-80">({{ formatNumberFa(outOfStockCount) }})</span>
        </button>
      </div>
    </div>

    <!-- Table Container -->
    <div class="overflow-x-auto">
      <table class="w-full text-right text-sm">
        <thead class="bg-slate-50/80 border-b border-slate-200 text-xs font-bold text-slate-600">
          <tr>
            <th class="py-3.5 px-5">نام کالا</th>
            <th class="py-3.5 px-5">قیمت قبلی</th>
            <th class="py-3.5 px-5">قیمت جدید</th>
            <th class="py-3.5 px-5">وضعیت موجودی</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr 
            v-for="item in paginatedItems" 
            :key="item.row_number"
            class="transition-colors"
            :class="item.match_type === 'created'
              ? 'bg-blue-50/60 hover:bg-blue-50 border-r-4 border-r-blue-500'
              : item.diff?.has_changes
                ? 'bg-amber-50/70 hover:bg-amber-50 border-r-4 border-r-amber-400'
                : 'bg-white hover:bg-slate-50/50'"
          >
            <!-- Column 1: نام کالا (همراه با کد یا SKU) -->
            <td class="py-3.5 px-5">
              <div class="flex items-center gap-2">
                <span class="font-bold text-slate-800">{{ item.product_name || item.excel_name }}</span>
                <span 
                  v-if="item.match_type === 'created'" 
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 shrink-0"
                >
                  کالای جدید
                </span>
                <span 
                  v-else-if="item.match_type === 'variation_match'" 
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 shrink-0"
                  title="تطبیق هوشمند رنگ و سایز تنوع"
                >
                  تنوع محصول
                </span>
                <span 
                  v-else-if="item.match_type === 'persistent_mapping'" 
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0"
                  title="نگاشت هوشمند یادگیری‌شده از قبل"
                >
                  نگاشت ذخیره‌شده
                </span>
                <span 
                  v-else-if="item.diff?.has_changes" 
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shrink-0"
                >
                  تغییر یافته
                </span>
                <span 
                  v-else 
                  class="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-500 border border-slate-200 shrink-0"
                >
                  هماهنگ
                </span>
              </div>
              <div class="text-[11px] text-slate-400 font-mono">{{ item.excel_sku }}</div>
            </td>

            <!-- Column 2: قیمت قبلی -->
            <td class="py-3.5 px-5 whitespace-nowrap">
              <span 
                v-if="item.diff?.changes?.regular_price" 
                class="line-through text-slate-400 text-xs"
              >
                {{ formatNumberFa(item.diff.changes.regular_price.old || '—') }} تومان
              </span>
              <span v-else class="text-slate-500 text-xs">
                {{ formatNumberFa(item.current_price || '—') }} تومان
              </span>
            </td>

            <!-- Column 3: قیمت جدید -->
            <td class="py-3.5 px-5 whitespace-nowrap">
              <div v-if="item.diff?.changes?.regular_price" class="inline-flex items-center gap-2 flex-wrap">
                <span class="font-bold text-emerald-600 text-sm">
                  {{ formatNumberFa(item.diff.changes.regular_price.new) }} تومان
                </span>
                <span
                  v-if="appliedProfitPercent && appliedProfitPercent > 0"
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200"
                  title="محاسبه‌شده بر اساس فرمول قیمت و سود"
                >
                  +{{ formatNumberFa(appliedProfitPercent) }}٪ سود
                </span>
              </div>
              <div v-else class="inline-flex items-center gap-2 flex-wrap">
                <span class="text-slate-700 text-xs">
                  {{ formatNumberFa(item.current_price || '—') }} تومان
                </span>
                <span
                  v-if="appliedProfitPercent && appliedProfitPercent > 0 && item.current_price"
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200"
                  title="محاسبه‌شده بر اساس فرمول قیمت و سود"
                >
                  +{{ formatNumberFa(appliedProfitPercent) }}٪ سود
                </span>
              </div>
            </td>

            <!-- Column 4: وضعیت موجودی -->
            <td class="py-3.5 px-5 whitespace-nowrap">
              <span 
                v-if="isOutOfStock(item)"
                class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200"
              >
                ناموجود
              </span>
              <span 
                v-else
                class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"
              >
                موجود
              </span>
            </td>
          </tr>

          <!-- Empty Search State -->
          <tr v-if="paginatedItems.length === 0">
            <td colspan="4" class="py-12 text-center text-slate-400 text-xs">
              هیچ کالایی با فیلتر یا جستجوی انتخابی یافت نشد.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination Footer -->
    <TablePagination
      :current-page="currentPage"
      :page-size="pageSize"
      :total-pages="totalPages"
      :total-items="totalItems"
      :start-index="startIndex"
      :end-index="endIndex"
      @change-page="setPage"
      @update:page-size="setPageSize"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Search, X } from 'lucide-vue-next';
import { formatNumberFa } from '../../../utils/formatters';
import type { MatchedItem } from '../types';
import { usePagination } from '../composables/usePagination';
import TablePagination from './TablePagination.vue';

const props = defineProps<{
  items: MatchedItem[];
  isCommitting: boolean;
  appliedProfitPercent?: number;
  appliedRoundingRule?: string;
}>();

defineEmits<{
  (e: 'commit'): void;
}>();

const allItems = computed(() => {
  return props.items || [];
});

function isOutOfStock(item: MatchedItem): boolean {
  if (item.diff?.changes?.stock_quantity) {
    return item.diff.changes.stock_quantity.new === 0;
  }
  return item.current_stock === 0;
}

const changedCount = computed(() => {
  return allItems.value.filter(i => i.diff?.has_changes).length;
});

const createdCount = computed(() => {
  return allItems.value.filter(i => i.match_type === 'created').length;
});

const actionableCount = computed(() => {
  return allItems.value.filter(i => i.diff?.has_changes || i.match_type === 'created').length;
});

const priceChangedCount = computed(() => {
  return allItems.value.filter(i => i.diff?.changes?.regular_price !== undefined).length;
});

const outOfStockCount = computed(() => {
  return allItems.value.filter(i => isOutOfStock(i)).length;
});

const {
  currentPage,
  pageSize,
  searchQuery,
  activeFilter,
  totalItems,
  totalPages,
  startIndex,
  endIndex,
  paginatedItems,
  setPage,
  setPageSize,
  setFilter,
  setSearch,
} = usePagination(allItems);
</script>
