<template>
  <div 
    class="relative rounded-2xl border-2 border-dashed border-slate-300 hover:border-blue-400 bg-white p-8 sm:p-12 text-center transition-all cursor-pointer shadow-xs mb-6 group"
    :class="{ 'border-blue-500 bg-blue-50/20': isDragging }"
    @dragover.prevent="isDragging = true"
    @dragleave.prevent="isDragging = false"
    @drop.prevent="handleDrop"
    @click="triggerFileInput"
  >
    <input 
      ref="fileInputRef" 
      type="file" 
      accept=".xlsx, .xlsm, .csv" 
      class="hidden" 
      @change="onFileChange"
    />

    <div class="flex flex-col items-center justify-center">
      <div class="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
        <UploadCloud :size="32" />
      </div>

      <h3 class="text-base sm:text-lg font-bold text-slate-800 mb-1">
        {{ file ? file.name : 'فایل اکسل یا لیست قیمت عمده‌فروش را اینجا رها کنید' }}
      </h3>

      <p class="text-xs sm:text-sm text-slate-500 font-medium mb-4">
        {{ file ? 'فایل با موفقیت انتخاب شد. برای تغییر کلیک کنید.' : 'پشتیبانی از فرمت‌های xlsx و csv' }}
      </p>

      <div
        v-if="validationError"
        class="mb-4 px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold max-w-lg"
        @click.stop
      >
        {{ validationError }}
      </div>

      <div class="flex items-center gap-2" @click.stop>
        <span class="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-mono font-bold">
          .xlsx
        </span>
        <span class="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-mono font-bold">
          .csv
        </span>
        <button 
          type="button" 
          class="mr-2 px-3 py-1 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer"
          @click.stop="$emit('load-sample')"
        >
          بارگذاری فایل نمونه
        </button>
      </div>

      <!-- Supported Iranian Accounting Softwares -->
      <div class="mt-6 pt-5 border-t border-slate-100 w-full flex flex-col items-center gap-3">
        <div class="flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-500 font-medium">
          <span class="text-slate-400 text-xs ml-1">هماهنگ با خروجی مستقیم:</span>
          <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]">هلو (Holoo)</span>
          <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]">سپیدار سیستم</span>
          <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]">پارسیان</span>
          <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]">محک</span>
          <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]">شایگان / حسابگر</span>
          <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]">دشت</span>
          <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]">ووکامرس / دیجی‌کالا</span>
        </div>

        <!-- Sample presets for quick testing and downloading -->
        <div class="flex flex-wrap items-center justify-center gap-2 mt-1" @click.stop>
          <span class="text-xs text-slate-500 font-bold flex items-center gap-1 ml-1">
            <Download :size="13" class="text-blue-600" />
            فایل‌های نمونه برای تست:
          </span>
          <div 
            v-for="p in presets" 
            :key="p.id"
            class="inline-flex items-center rounded-lg border text-xs font-bold shadow-2xs overflow-hidden"
            :class="p.colorClass"
          >
            <button
              type="button"
              class="px-2.5 py-1 hover:brightness-95 transition-all cursor-pointer inline-flex items-center gap-1"
              :title="`تست آنی فایل ${p.name}`"
              @click="$emit('load-preset', p.id)"
            >
              <span>{{ p.name }}</span>
              <span class="text-[10px] opacity-75 font-normal">تست آنی</span>
            </button>
            <a
              :href="p.id === 'stress' ? '/samples/stress_test_inventory.xlsx' : `/samples/sample_${p.id}.xlsx`"
              :download="p.id === 'stress' ? 'stress_test_inventory.xlsx' : `sample_${p.id}.xlsx`"
              class="px-1.5 py-1 border-r border-inherit hover:brightness-90 transition-all cursor-pointer opacity-70 hover:opacity-100"
              :title="`دانلود اکسل نمونه ${p.name}`"
              @click.stop
            >
              <Download :size="12" />
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { UploadCloud, Download } from 'lucide-vue-next';

defineProps<{
  file: File | null;
}>();

const emit = defineEmits<{
  (e: 'file-selected', file: File): void;
  (e: 'load-sample'): void;
  (e: 'load-preset', preset: string): void;
}>();

const presets = [
  { id: 'holoo', name: 'هلو', colorClass: 'bg-blue-50 text-blue-700 border-blue-200' },
  { id: 'sepidar', name: 'سپیدار', colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { id: 'parsian', name: 'پارسیان', colorClass: 'bg-purple-50 text-purple-700 border-purple-200' },
  { id: 'mahak', name: 'محک', colorClass: 'bg-amber-50 text-amber-700 border-amber-200' },
  { id: 'standard', name: 'استاندارد', colorClass: 'bg-slate-100 text-slate-700 border-slate-200' },
  { id: 'stress', name: 'تست چالشی و سنگین (Stress Test)', colorClass: 'bg-rose-50 text-rose-700 border-rose-200' },
];

const fileInputRef = ref<HTMLInputElement | null>(null);
const isDragging = ref(false);
const validationError = ref<string | null>(null);

function validateAndEmitFile(selected: File) {
  validationError.value = null;
  const lower = selected.name.toLowerCase();
  if (lower.endsWith('.xls')) {
    validationError.value = 'فرمت قدیمی .xls پشتیبانی نمی‌شود. لطفاً فایل را در اکسل باز کرده و با فرمت .xlsx (یا .csv) ذخیره (Save As) کنید.';
    return;
  }
  if (!lower.endsWith('.xlsx') && !lower.endsWith('.xlsm') && !lower.endsWith('.csv')) {
    validationError.value = 'فرمت فایل پشتیبانی نمی‌شود. لطفاً فایل با فرمت .xlsx یا .csv انتخاب کنید.';
    return;
  }
  emit('file-selected', selected);
}

function triggerFileInput() {
  fileInputRef.value?.click();
}

function onFileChange(event: Event) {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    validateAndEmitFile(target.files[0]);
    target.value = '';
  }
}

function handleDrop(event: DragEvent) {
  isDragging.value = false;
  if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
    validateAndEmitFile(event.dataTransfer.files[0]);
  }
}
</script>
