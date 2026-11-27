<template>
  <div class="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
    <div class="flex items-center justify-between mb-5">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
          <Calculator :size="18" />
        </div>
        <div>
          <h2 class="text-base font-bold text-slate-900">
            محاسبه سود و رندسازی قیمت اکسل
          </h2>
          <p class="text-[11px] text-slate-500 mt-0.5">
            این تنظیمات به صورت خودکار هنگام آپلود فایل اکسل روی قیمت‌ها اعمال می‌شوند.
          </p>
        </div>
      </div>

      <div class="group relative cursor-pointer" title="راهنما">
        <span class="w-6 h-6 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xs font-bold hover:bg-slate-200 transition-colors">
          ?
        </span>
        <div class="hidden group-hover:block absolute left-0 top-8 z-30 w-64 p-3 rounded-xl bg-slate-900 text-white text-xs leading-relaxed shadow-lg">
          اگر قیمت داخل فایل اکسل شما قیمت خرید است، درصد سود را وارد کنید. اگر قیمت فروش نهایی است، مقدار ۰٪ را بگذارید.
        </div>
      </div>
    </div>

    <!-- Profit Percentage Input -->
    <div class="mb-6">
      <label class="block text-xs font-bold text-slate-700 mb-2">
        چند درصد به قیمت فایل اکسل اضافه شود؟
      </label>
      <div class="relative max-w-xs">
        <input 
          v-model.number="settings.profitPercent" 
          type="number" 
          min="0" 
          max="200" 
          step="1" 
          class="w-full pr-4 pl-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-bold focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono"
        />
        <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-sm">
          ٪
        </span>
      </div>
      <p class="text-[11px] text-slate-400 mt-1.5">
        مقدار ۰٪ به معنی اعمال دقیق قیمت داخل اکسل بدون تغییر است.
      </p>
    </div>

    <!-- Live Calculation Sandbox -->
    <div class="p-4 rounded-xl bg-gradient-to-r from-blue-50/80 to-indigo-50/50 border border-blue-100 mb-6 flex items-center justify-between flex-wrap gap-2">
      <div class="text-xs text-slate-700 font-medium">
        اگر قیمت داخل اکسل <strong class="font-black text-slate-900">۱۰۰,۰۰۰ تومان</strong> باشد ➔
      </div>
      <div class="text-xs text-blue-700 font-bold">
        قیمت در سایت شما: <span class="text-sm text-blue-900 font-black">{{ formatNumberFa(calculatedPrice) }} تومان</span> خواهد بود.
      </div>
    </div>

    <!-- Rounding Rule Dropdown -->
    <div>
      <label class="block text-xs font-bold text-slate-700 mb-2">
        نحوه رند کردن قیمت:
      </label>
      <select 
        v-model="settings.roundingRule" 
        class="w-full max-w-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-xs font-bold focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
      >
        <option value="no_rounding">بدون رند کردن (قیمت دقیق)</option>
        <option value="round_1000">رند به بالا به نزدیک‌ترین ۱,۰۰۰ تومان</option>
        <option value="round_10000">رند به بالا به نزدیک‌ترین ۱۰,۰۰۰ تومان</option>
      </select>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Calculator } from 'lucide-vue-next';
import { formatNumberFa } from '../../../utils/formatters';
import type { PricingSettings } from '../types';

defineProps<{
  settings: PricingSettings;
  calculatedPrice: number;
}>();
</script>
