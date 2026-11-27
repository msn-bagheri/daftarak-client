<template>
  <footer class="bg-white border-t border-slate-200/80 py-12 text-slate-600 text-sm">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <div class="flex flex-col lg:flex-row items-center justify-between gap-8 pb-8 border-b border-slate-100">
        
        <!-- Brand & Official Contact Info -->
        <div class="flex flex-col items-center sm:items-start gap-2 max-w-md text-center sm:text-right">
          <DaftarakLogo 
            size="md" 
            variant="horizontal" 
            :show-persian-name="true" 
          />
          <p class="text-xs text-slate-500 font-medium leading-relaxed">
            سامانه ابری همگام‌سازی خودکار اکسل هلو، سپیدار و لیست همکار با فروشگاه ووکامرس؛ بدون نیاز به افزونه و IP ثابت.
          </p>
          <div class="text-[11px] text-slate-500 mt-1 space-y-1 leading-relaxed">
            <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span>تلفن پشتیبانی: <a :href="`tel:${contact.phone}`" class="font-bold text-slate-700 hover:text-blue-600" dir="ltr">{{ contact.phone }}</a></span>
              <span>•</span>
              <span>پست الکترونیکی: <a :href="`mailto:${contact.email}`" class="font-bold text-slate-700 hover:text-blue-600" dir="ltr">{{ contact.email }}</a></span>
            </div>
            <div>
              <span>ساعت پاسخگویی: <strong class="text-slate-700">{{ contact.supportHours }}</strong></span>
            </div>
            <div>
              <span>نشانی: {{ contact.address }}</span>
            </div>
            <div class="pt-1.5 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <a
                :href="`https://wa.me/98${contact.phone.replace(/^0+/, '')}`"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-[11px] transition-colors"
              >
                <span>پشتیبانی مستقیم در واتساپ / تلگرام</span>
              </a>
            </div>
          </div>
        </div>

        <!-- Quick Links -->
        <div class="flex flex-wrap items-center justify-center gap-5 sm:gap-6 text-xs sm:text-sm font-medium">
          <a href="#sandbox" class="hover:text-blue-600 transition-colors" @click="$emit('navigate', 'landing')">تست زنده اکسل</a>
          <a href="#comparison" class="hover:text-blue-600 transition-colors" @click="$emit('navigate', 'landing')">مقایسه روش‌ها</a>
          <a href="#pricing" class="hover:text-blue-600 transition-colors font-bold text-slate-800" @click="$emit('navigate', 'landing')">تعرفه‌ها</a>
          <a 
            href="#terms" 
            class="hover:text-blue-600 transition-colors font-bold text-slate-800"
            @click.prevent="$emit('navigate', 'terms')"
          >
            قوانین و مقررات
          </a>
          <button 
            type="button" 
            class="text-blue-600 hover:text-blue-700 font-bold transition-colors cursor-pointer"
            @click="$emit('navigate', 'workflow')"
          >
            ورود به پنل کاربری
          </button>
        </div>

        <!-- Enamad Trust Seal Badge -->
        <div class="flex items-center justify-center">
          <div class="p-2 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/90 rounded-2xl shadow-2xs hover:shadow-md transition-all flex items-center justify-center">
            <a 
              referrerpolicy="origin" 
              target="_blank" 
              href="https://trustseal.enamad.ir/?id=8813716&Code=90VrQ3SEXBWLMqLLWOtZe5YGdiM3Ndvo"
              title="نماد اعتماد الکترونیکی دفترک"
              class="block"
            >
              <img 
                referrerpolicy="origin" 
                src="https://trustseal.enamad.ir/logo.aspx?id=8813716&Code=90VrQ3SEXBWLMqLLWOtZe5YGdiM3Ndvo" 
                alt="نماد اعتماد الکترونیکی دفترک" 
                style="cursor:pointer" 
                code="90VrQ3SEXBWLMqLLWOtZe5YGdiM3Ndvo"
                class="w-16 h-16 sm:w-20 sm:h-20 object-contain select-none"
              />
            </a>
          </div>
        </div>

      </div>

      <!-- Security & Privacy FAQ + Shaparak Compliance -->
      <div class="py-4 border-b border-slate-100 text-center text-xs text-slate-500 leading-relaxed space-y-2">
        <div class="inline-block px-4 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700">
          <span class="font-bold">🔒 امنیت و حریم خصوصی:</span>
          <span> آیا دفترک به اطلاعات مشتریان یا سفارش‌های سایت دسترسی دارد؟ </span>
          <strong class="text-emerald-700">خیر، فقط دسترسی خواندن/نوشتن محصولات (Products Read/Write).</strong>
        </div>
        <div>
          <span>🛡️ کلیه پرداخت‌های این سامانه از طریق درگاه‌های امن متصل به شبکه شاپرک و بانک مرکزی انجام می‌پذیرد.</span>
          <span class="mx-2 hidden sm:inline">•</span>
          <span class="block sm:inline mt-1 sm:mt-0 font-bold text-slate-700">دارای ۷ روز ضمانت بازگشت ۱۰۰٪ وجه در صورت عدم رضایت کاربر</span>
        </div>
      </div>

      <!-- Copyright & Version -->
      <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <p>© تمامی حقوق مادی و معنوی محفوظ است — سامانه ابری دفترک</p>
        <div class="flex items-center gap-3">
          <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span class="text-slate-500 font-medium">وضعیت سرویس‌ها: آنلاین و پایدار (۹۹.۹۸٪)</span>
        </div>
      </div>

    </div>
  </footer>
</template>

<script setup lang="ts">
import DaftarakLogo from '../../../components/brand/DaftarakLogo.vue';
import { APP_CONFIG } from '../../../config/branding';
import type { NavTab } from '../types';

const contact = APP_CONFIG.contact;

defineEmits<{
  (e: 'navigate', tab: NavTab): void;
}>();
</script>
