<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      dir="rtl"
      @click.self="$emit('close')"
    >
    <div class="w-full max-w-lg bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden p-6 sm:p-8 relative">
      <button
        type="button"
        class="absolute top-5 left-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
        aria-label="بستن"
        @click="$emit('close')"
      >
        <X :size="16" />
      </button>

      <div class="flex items-center gap-3 mb-5">
        <div class="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <HelpCircle :size="22" />
        </div>
        <div>
          <h2 class="text-lg font-black text-slate-900">راهنمای دریافت کلید اتصال ووکامرس</h2>
          <p class="text-xs text-slate-500 mt-0.5">بدون نیاز به نصب افزونه و در کمتر از ۱ دقیقه</p>
        </div>
      </div>

      <ol class="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <li
          v-for="(step, idx) in steps"
          :key="idx"
          class="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100"
        >
          <span class="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
            {{ toPersianDigits(idx + 1) }}
          </span>
          <span>{{ step }}</span>
        </li>
      </ol>

      <div class="mt-5 p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs leading-relaxed">
        <strong>نکته مهم:</strong> در پیشخوان وردپرس، از بخش <strong>تنظیمات ← پیوندهای یکتا</strong> مطمئن شوید گزینه روی <strong>«نام نوشته»</strong> تنظیم شده باشد تا ارتباط بدون خطا برقرار شود.
      </div>

      <div class="mt-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs flex items-center gap-2">
        <ShieldCheck :size="16" class="shrink-0 text-emerald-600" />
        <span>دفترک فقط به محصولات دسترسی دارد و به اطلاعات مشتریان یا سفارش‌ها دسترسی ندارد.</span>
      </div>

      <button
        type="button"
        class="w-full mt-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
        @click="$emit('close')"
      >
        متوجه شدم
      </button>
    </div>
  </div>
  </Teleport>
</template>

<script setup lang="ts">
import { X, HelpCircle, ShieldCheck } from 'lucide-vue-next';
import { toPersianDigits } from '../../../utils/formatters';

defineEmits<{
  (e: 'close'): void;
}>();

const steps = [
  'وارد پیشخوان وردپرس فروشگاه خود شوید.',
  'از منوی سمت راست وارد بخش «ووکامرس ← پیکربندی» شوید.',
  'از سربرگ‌های بالا روی «پیشرفته» کلیک کنید و سپس وارد بخش «REST API» شوید.',
  'روی دکمه «افزودن کلید» کلیک کنید.',
  'یک توضیح دلخواه (مثلاً دفترک) بنویسید، در بخش مجوزها گزینه «خواندن/نوشتن» را انتخاب کنید و روی «تولید کلید API» بزنید.',
  'دو کد «کلید مصرف‌کننده» و «رمز مصرف‌کننده» را کپی کرده و در کادر تنظیمات فروشگاه همین صفحه وارد کنید.',
];
</script>

