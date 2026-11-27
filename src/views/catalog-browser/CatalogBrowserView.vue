<template>
  <div class="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 animate-fade-in" dir="rtl">
    <!-- View Top Header -->
    <div class="flex items-center justify-between mb-6 flex-wrap gap-4">
      <div class="flex items-center gap-3">
        <h1 class="text-2xl font-black text-slate-900 tracking-tight">
          لیست کالاها
        </h1>
        <span v-if="totalItems > 0" class="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200/80">
          {{ formatNumberFa(totalItems) }} کالا
        </span>
      </div>

      <button
        type="button"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
        :disabled="isLoading"
        @click="fetchProducts"
      >
        <RefreshCw :size="14" :class="{ 'animate-spin': isLoading }" />
        <span>به‌روزرسانی لیست</span>
      </button>
    </div>

    <!-- Filter Bar: Search + Pills -->
    <CatalogFilterBar 
      v-model:search-query="searchQuery"
      v-model:active-filter="activeFilter"
    />

    <!-- Loading State -->
    <div v-if="isLoading && filteredProducts.length === 0" class="text-center py-16 bg-white rounded-2xl border border-slate-200">
      <Loader2 :size="36" class="text-blue-600 mx-auto mb-3 animate-spin" />
      <p class="text-xs font-bold text-slate-500">در حال بارگذاری کالاهای فروشگاه...</p>
    </div>

    <!-- Products List + Server-Side Pagination -->
    <div v-else-if="filteredProducts.length > 0" class="space-y-4">
      <div class="space-y-3">
        <ProductCard 
          v-for="product in filteredProducts" 
          :key="product.id" 
          :product="product" 
          @toggle="toggleProductActive" 
        />
      </div>

      <div class="rounded-2xl border border-slate-200/80 overflow-hidden bg-white shadow-2xs">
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
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-16 bg-white rounded-2xl border border-slate-200">
      <Package :size="48" class="text-slate-300 mx-auto mb-3" />
      <h3 class="text-base font-bold text-slate-800 mb-1">
        کالایی مطابق فیلتر یافت نشد
      </h3>
      <p class="text-xs text-slate-500">
        ابتدا در بخش «اتصال فروشگاه ووکامرس» محصولات سایت را دریافت کنید یا عبارت جستجو را تغییر دهید.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Package, RefreshCw, Loader2 } from 'lucide-vue-next';
import { formatNumberFa } from '../../utils/formatters';
import { useCatalog } from './composables/useCatalog';
import CatalogFilterBar from './components/CatalogFilterBar.vue';
import ProductCard from './components/ProductCard.vue';
import TablePagination from '../excel-sync/components/TablePagination.vue';

const {
  isLoading,
  searchQuery,
  activeFilter,
  filteredProducts,
  currentPage,
  pageSize,
  totalItems,
  totalPages,
  startIndex,
  endIndex,
  setPage,
  setPageSize,
  fetchProducts,
  toggleProductActive,
} = useCatalog();
</script>
