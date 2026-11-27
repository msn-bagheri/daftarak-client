<template>
  <div class="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 animate-fade-in" dir="rtl">
    <!-- View Top Header (Max 2-3 words, no verbose subheadings) -->
    <div class="flex items-center justify-between mb-6 flex-wrap gap-4">
      <h1 class="text-2xl font-black text-slate-900 tracking-tight">
        آپدیت با اکسل
      </h1>

      <button 
        type="button" 
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors shadow-2xs"
        @click="loadSampleData"
      >
        <Sparkles :size="14" />
        <span>بارگذاری فایل نمونه</span>
      </button>
    </div>

    <!-- Feedback Banner -->
    <div v-if="successMessage" class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold flex items-center gap-2 mb-6">
      <CheckCircle2 :size="18" class="text-emerald-600" />
      <span>{{ successMessage }}</span>
    </div>

    <div v-if="errorMessage" class="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-bold flex items-center gap-2 mb-6">
      <AlertCircle :size="18" class="text-rose-600" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- Active Profit/Rounding Notice -->
    <div
      v-if="activeProfitPercent > 0 || activeRoundingRule !== 'no_rounding'"
      class="p-3.5 rounded-xl bg-indigo-50/80 border border-indigo-200 text-indigo-900 text-xs font-bold flex items-center justify-between flex-wrap gap-2 mb-5"
    >
      <div class="flex items-center gap-2">
        <Calculator :size="16" class="text-indigo-600 shrink-0" />
        <span>
          فرمول فعال قیمت‌گذاری:
          <template v-if="activeProfitPercent > 0">+{{ activeProfitPercent.toLocaleString('fa-IR') }}٪ سود</template>
          <template v-if="activeProfitPercent > 0 && activeRoundingRule !== 'no_rounding'"> و </template>
          <template v-if="activeRoundingRule === 'round_1000'">رند به ۱,۰۰۰ تومان</template>
          <template v-else-if="activeRoundingRule === 'round_10000'">رند به ۱۰,۰۰۰ تومان</template>
          به‌صورت خودکار روی قیمت‌های اکسل اعمال می‌شود.
        </span>
      </div>
    </div>

    <!-- Top Section (Dropzone) -->
    <FileDropzone 
      :file="selectedFile" 
      @file-selected="setFile" 
      @load-sample="loadSampleData"
      @load-preset="loadSamplePreset"
    />

    <!-- Auto-Detection Banner (Post-Upload) -->
    <AutoDetectionBanner 
      v-if="report"
      :total-products="report.total_rows || 0"
      :price-changes="report.price_changed_count || 0"
      :out-of-stock="report.out_of_stock_count || 0"
      :created-products="report.created_count || 0"
      :detected-software="report.detected_software"
      :applied-profit-percent="report.applied_profit_percent ?? activeProfitPercent"
      :applied-rounding-rule="report.applied_rounding_rule ?? activeRoundingRule"
    />

    <!-- Live Celery Progress Bar -->
    <PublishProgressBar :progress="publishProgress" />

    <!-- Empty-State 3-Step Guide (Shown before first upload) -->
    <div v-if="!report" class="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
      <div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
        <div class="text-xs font-black text-blue-600 mb-1">۱. فایل خام را انتخاب کنید</div>
        <p class="text-xs text-slate-500 leading-relaxed">
          فایل اکسل هلو، سپیدار، لیست قیمت همکار یا فایل استاندارد را بدون ویرایش آپلود کنید.
        </p>
      </div>
      <div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
        <div class="text-xs font-black text-indigo-600 mb-1">۲. پیش‌نمایش تغییرات (Dry-Run)</div>
        <p class="text-xs text-slate-500 leading-relaxed">
          تطبیق کدها، تبدیل ریال به تومان و تغییر قیمت‌ها را قبل از اعمال روی سایت ببینید.
        </p>
      </div>
      <div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
        <div class="text-xs font-black text-emerald-600 mb-1">۳. اعمال امن در ووکامرس</div>
        <p class="text-xs text-slate-500 leading-relaxed">
          با تایید نهایی، فقط کالاهای تغییریافته به صورت خودکار در فروشگاه شما به‌روز می‌شوند.
        </p>
      </div>
    </div>

    <!-- Clean Diff Table (4 Columns) with Sticky Action Footer -->
    <DiffTable 
      v-if="report && report.matched_items && report.matched_items.length > 0" 
      :items="report.matched_items" 
      :is-committing="isCommitting"
      :applied-profit-percent="report.applied_profit_percent ?? activeProfitPercent"
      :applied-rounding-rule="report.applied_rounding_rule ?? activeRoundingRule"
      @commit="uploadAndProcess(true)"
    />

    <!-- Unmatched / New Products from Excel -->
    <UnmatchedList
      v-if="report && report.unmatched_items && report.unmatched_items.length > 0"
      :items="report.unmatched_items"
    />
  </div>
</template>

<script setup lang="ts">
import { Sparkles, CheckCircle2, AlertCircle, Calculator } from 'lucide-vue-next';
import { useExcelSync } from './composables/useExcelSync';
import FileDropzone from './components/FileDropzone.vue';
import AutoDetectionBanner from './components/AutoDetectionBanner.vue';
import PublishProgressBar from './components/PublishProgressBar.vue';
import DiffTable from './components/DiffTable.vue';
import UnmatchedList from './components/UnmatchedList.vue';

const {
  selectedFile,
  isCommitting,
  publishProgress,
  report,
  errorMessage,
  successMessage,
  activeProfitPercent,
  activeRoundingRule,
  setFile,
  loadSampleData,
  loadSamplePreset,
  uploadAndProcess,
} = useExcelSync();
</script>
