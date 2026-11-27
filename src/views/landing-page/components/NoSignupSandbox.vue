<template>
  <section id="sandbox" class="py-16 sm:py-20 bg-white border-t border-slate-100">
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="text-center max-w-2xl mx-auto mb-8">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-bold mb-3">
          <Sparkles :size="14" />
          <span>تست زنده بدون نیاز به ثبت‌نام و کلید ووکامرس</span>
        </div>
        <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          همین الان فایل اکسل خودتان را امتحان کنید
        </h2>
        <p class="text-sm text-slate-500 mt-2 leading-relaxed">
          فایل خروجی هلو، سپیدار یا لیست قیمت همکار را اینجا بکشید و ببینید دفترک چطور قیمت‌ها و تنوع‌ها را تمیز استخراج می‌کند.
        </p>
      </div>

      <!-- Dropzone Card -->
      <div
        class="relative rounded-3xl border-2 border-dashed p-6 sm:p-10 text-center transition-all cursor-pointer bg-slate-50/70"
        :class="isDragging ? 'border-blue-500 bg-blue-50/40' : 'border-slate-300 hover:border-blue-400'"
        @dragover.prevent="isDragging = true"
        @dragleave.prevent="isDragging = false"
        @drop.prevent="handleDrop"
        @click="triggerFileInput"
      >
        <input
          ref="fileInputRef"
          type="file"
          accept=".xlsx,.xlsm,.csv"
          class="hidden"
          @change="handleFileSelect"
        />

        <div class="flex flex-col items-center">
          <div class="w-14 h-14 rounded-2xl bg-blue-100/80 text-blue-600 flex items-center justify-center mb-4">
            <Loader2 v-if="isLoading" :size="28" class="animate-spin" />
            <UploadCloud v-else :size="28" />
          </div>

          <h3 class="text-base sm:text-lg font-black text-slate-800">
            {{ isLoading ? 'در حال تحلیل هوشمند ستون‌ها و قیمت‌ها...' : (selectedFileName || 'فایل اکسل (.xlsx یا .csv) را اینجا رها کنید یا کلیک کنید') }}
          </h3>
          <p class="text-xs text-slate-500 mt-1.5">
            بدون ذخیره در دیتابیس • حداکثر ۵ مگابایت • تشخیص خودکار هلو، سپیدار، پارسیان، محک و لیست بازار
          </p>

          <div class="mt-5 flex flex-wrap items-center justify-center gap-3" @click.stop>
            <button
              type="button"
              class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 text-slate-700 text-xs font-bold shadow-2xs transition-all cursor-pointer"
              :disabled="isLoading"
              @click="parsePreset('holoo')"
            >
              <FileSpreadsheet :size="15" class="text-emerald-600" />
              <span>تست با فایل نمونه کثیف هلو</span>
            </button>

            <button
              v-if="previewResult"
              type="button"
              class="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-slate-500 hover:text-slate-800 text-xs font-bold cursor-pointer"
              @click="resetPreview"
            >
              <RotateCcw :size="14" />
              <span>پاک کردن</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Error Alert -->
      <div
        v-if="errorMessage"
        class="mt-4 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2"
      >
        <AlertCircle :size="16" class="shrink-0" />
        <span>{{ errorMessage }}</span>
      </div>

      <!-- Before -> After Live Preview Result -->
      <div v-if="previewResult" class="mt-8 rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-200/50 overflow-hidden">
        <!-- Summary Header -->
        <div class="p-5 sm:p-6 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-bold">
              الگوی تشخیص‌داده‌شده: {{ previewResult.detected_software }}
            </span>
            <span class="px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-bold">
              {{ formatNumberFa(previewResult.total_rows) }} کالا شناسایی شد
            </span>
            <span
              v-if="previewResult.variants_detected_count > 0"
              class="px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold"
            >
              {{ formatNumberFa(previewResult.variants_detected_count) }} تنوع رنگ/سایز استخراج شد
            </span>
          </div>

          <span class="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 :size="16" />
            <span>سربرگ‌های اضافی و ارقام فارسی پاکسازی شدند</span>
          </span>
        </div>

        <!-- Before -> After Table -->
        <div class="overflow-x-auto">
          <table class="w-full text-right text-xs sm:text-sm">
            <thead class="bg-slate-50/80 text-slate-500 text-xs border-b border-slate-200">
              <tr>
                <th class="py-3 px-4 font-bold">کد / SKU</th>
                <th class="py-3 px-4 font-bold">عنوان پاکسازی‌شده و تنوع</th>
                <th class="py-3 px-4 font-bold">مقدار خام در اکسل</th>
                <th class="py-3 px-4 font-bold">قیمت استاندارد (تومان)</th>
                <th class="py-3 px-4 font-bold">موجودی</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="row in previewResult.preview_rows" :key="row.row_number" class="hover:bg-slate-50/70">
                <td class="py-3 px-4 font-mono text-xs text-slate-500" dir="ltr">
                  {{ row.sku || '—' }}
                </td>
                <td class="py-3 px-4">
                  <div class="font-bold text-slate-800">{{ row.base_name || row.name }}</div>
                  <div v-if="Object.keys(row.extracted_attributes).length > 0" class="flex flex-wrap gap-1.5 mt-1">
                    <span
                      v-for="(val, key) in row.extracted_attributes"
                      :key="key"
                      class="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold"
                    >
                      {{ key }}: {{ val }}
                    </span>
                  </div>
                </td>
                <td class="py-3 px-4 text-slate-400 line-through decoration-rose-300 text-xs">
                  {{ row.raw_price || '—' }}
                </td>
                <td class="py-3 px-4 font-black text-emerald-700">
                  {{ row.regular_price ? `${formatNumberFa(Number(row.regular_price))} تومان` : '—' }}
                </td>
                <td class="py-3 px-4">
                  <span
                    class="px-2.5 py-1 rounded-full text-[11px] font-bold"
                    :class="row.stock_quantity && row.stock_quantity > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'"
                  >
                    {{ row.stock_quantity && row.stock_quantity > 0 ? `${formatNumberFa(row.stock_quantity)} عدد` : 'ناموجود' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Conversion Hook Bottom Banner -->
        <div class="p-5 sm:p-6 bg-gradient-to-l from-blue-50 via-indigo-50/70 to-pink-50/60 border-t border-blue-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div class="text-xs sm:text-sm font-bold text-slate-800 text-center sm:text-right">
            فایل شما با موفقیت پردازش شد ({{ formatNumberFa(previewResult.total_rows) }} کالا شناسایی شد). برای اتصال به ووکامرس و اعمال تغییرات، رایگان ثبت‌نام کنید.
          </div>

          <button
            type="button"
            class="btn-gradient-primary text-xs sm:text-sm !py-3 !px-6 shrink-0 cursor-pointer"
            @click="$emit('open-auth', 'register')"
          >
            <span>شروع رایگان و اتصال به ووکامرس</span>
            <ArrowLeft :size="16" />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  Sparkles,
  UploadCloud,
  FileSpreadsheet,
  Loader2,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-vue-next';
import { useSandboxPreview } from '../composables/useSandboxPreview';
import { formatNumberFa } from '../../../utils/formatters';

defineEmits<{
  (e: 'open-auth', mode?: 'login' | 'register'): void;
}>();

const {
  isLoading,
  errorMessage,
  selectedFileName,
  previewResult,
  parseFile,
  parsePreset,
  resetPreview,
} = useSandboxPreview();

const isDragging = ref(false);
const fileInputRef = ref<HTMLInputElement | null>(null);

function triggerFileInput() {
  fileInputRef.value?.click();
}

function validateAndParseFile(file: File) {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.xls')) {
    errorMessage.value = 'فرمت قدیمی .xls پشتیبانی نمی‌شود. لطفاً فایل را در اکسل باز کرده و با فرمت .xlsx (یا .csv) ذخیره (Save As) کنید.';
    return;
  }
  if (!lower.endsWith('.xlsx') && !lower.endsWith('.xlsm') && !lower.endsWith('.csv')) {
    errorMessage.value = 'فرمت فایل پشتیبانی نمی‌شود. لطفاً فقط فایل .xlsx یا .csv انتخاب کنید.';
    return;
  }
  parseFile(file);
}

function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) {
    validateAndParseFile(file);
    input.value = '';
  }
}

function handleDrop(event: DragEvent) {
  isDragging.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (file) {
    validateAndParseFile(file);
  }
}
</script>

