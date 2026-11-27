<template>
  <section id="comparison" class="py-16 sm:py-20 bg-slate-50 border-t border-slate-200/70">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-10">
        <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          چرا دفترک جایگزین روش‌های پرهزینه و زمان‌بر قدیمی است؟
        </h2>
        <p class="text-sm text-slate-500 mt-2">
          مقایسه روش‌های مرسوم به‌روزرسانی قیمت در فروشگاه‌های ووکامرسی ایران با موتور ابری دفترک
        </p>
      </div>

      <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        <div class="overflow-x-auto">
          <table class="w-full text-right text-xs sm:text-sm">
            <thead class="bg-slate-900 text-white">
              <tr>
                <th class="py-4 px-5 font-bold">روش فعلی شما</th>
                <th class="py-4 px-5 font-bold">مشکل اصلی</th>
                <th class="py-4 px-5 font-bold bg-blue-600">راه‌حل دفترک</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="row in rows" :key="row.currentMethod" class="hover:bg-slate-50/60">
                <td class="py-4 px-5 font-bold text-slate-800 align-top">
                  {{ row.currentMethod }}
                </td>
                <td class="py-4 px-5 text-rose-700 align-top leading-6">
                  <div class="flex items-start gap-2">
                    <XCircle :size="16" class="text-rose-500 shrink-0 mt-1" />
                    <span>{{ row.painPoint }}</span>
                  </div>
                </td>
                <td class="py-4 px-5 text-emerald-800 bg-emerald-50/30 font-medium align-top leading-6">
                  <div class="flex items-start gap-2">
                    <CheckCircle2 :size="16" class="text-emerald-600 shrink-0 mt-1" />
                    <span>{{ row.daftarakSolution }}</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { XCircle, CheckCircle2 } from 'lucide-vue-next';

const rows = [
  {
    currentMethod: 'ویرایش دستی یا اکسل پیش‌فرض ووکامرس',
    painPoint: 'ساعت‌ها وقت روزانه + خطای انسانی در نوسان دلار و جریمه/افت رتبه در ترب',
    daftarakSolution: 'آپلود فایل خام و آپدیت یکجای صدها محصول و تنوع در چند ثانیه',
  },
  {
    currentMethod: 'افزونه‌های اتصال هلو / سپیدار',
    painPoint: 'هزینه ۲۰ تا ۵۰ میلیونی + نیاز به IP ثابت، سرور و باز کردن پورت',
    daftarakSolution: 'اتصال ابری امن فقط با کلید REST API ووکامرس (بدون IP ثابت)',
  },
  {
    currentMethod: 'تغییر قیمت درصدی کورکورانه',
    painPoint: 'خطر فروش زیر قیمت خرید یا جا ماندن برخی کالاها',
    daftarakSolution: 'قوانین هوشمند حاشیه سود، رند کردن قیمت و قفل هشدار جهش غیرعادی',
  },
];
</script>

