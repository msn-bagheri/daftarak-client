<template>
  <div class="daftarak-landing-root min-h-screen flex flex-col bg-slate-50 antialiased" dir="rtl">
    <LandingNavbar
      @navigate="tab => $emit('navigate', tab)"
      @open-auth="mode => $emit('open-auth', mode)"
    />

    <main class="flex-1 py-12 sm:py-16">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <!-- Header -->
        <div class="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xs text-center">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/70 text-blue-700 text-xs font-bold mb-4">
            <Scale :size="15" />
            <span>مبتنی بر قانون تجارت الکترونیکی جمهوری اسلامی ایران</span>
          </div>

          <h1 class="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            قوانین و مقررات
          </h1>
          <p class="text-sm sm:text-base text-slate-500 mt-3 max-w-2xl mx-auto leading-relaxed">
            شرایط و ضوابط استفاده از خدمات سامانه ابری دفترک، حقوق مصرف‌کننده، نحوه ارائه سرویس و استرداد وجه مطابق با مواد ۳۳، ۳۷ و ۳۸ قانون تجارت الکترونیکی.
          </p>

          <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#landing"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-bold transition-colors"
              @click.prevent="$emit('navigate', 'landing')"
            >
              <ArrowRight :size="15" />
              <span>بازگشت به صفحه اصلی</span>
            </a>
          </div>
        </div>

        <!-- Terms Sections -->
        <div class="space-y-6">
          <TermsSectionCard
            v-for="section in sections"
            :key="section.id"
            :section="section"
          />
        </div>
      </div>
    </main>

    <LandingFooter @navigate="tab => $emit('navigate', tab)" />
  </div>
</template>

<script setup lang="ts">
import { Scale, ArrowRight } from 'lucide-vue-next';
import LandingNavbar from '../landing-page/components/LandingNavbar.vue';
import LandingFooter from '../landing-page/components/LandingFooter.vue';
import TermsSectionCard from './components/TermsSectionCard.vue';
import { useTerms } from './composables/useTerms';
import type { NavTab } from '../landing-page/types';

defineEmits<{
  (e: 'navigate', tab: NavTab): void;
  (e: 'open-auth', mode?: 'login' | 'register'): void;
}>();

const { sections } = useTerms();
</script>

