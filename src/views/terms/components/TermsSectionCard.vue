<template>
  <article class="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs hover:shadow-sm transition-shadow">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-100">
      <div class="flex items-center gap-3">
        <span class="px-3 py-1 rounded-xl bg-blue-50 text-blue-700 text-xs font-black border border-blue-200/70">
          {{ section.number }}
        </span>
        <h2 class="text-lg sm:text-xl font-black text-slate-900">
          {{ section.title }}
        </h2>
      </div>
      <span
        v-if="section.badge"
        class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200/70"
      >
        {{ section.badge }}
      </span>
    </div>

    <div class="space-y-3 text-sm text-slate-600 leading-8">
      <p v-for="(paragraph, idx) in section.paragraphs" :key="idx">
        {{ paragraph }}
      </p>

      <ul v-if="section.items && section.items.length > 0" class="mt-4 space-y-2.5 pr-1">
        <li
          v-for="(item, idx) in section.items"
          :key="idx"
          class="flex items-start gap-2.5 text-slate-700 bg-slate-50/80 rounded-xl px-4 py-3 border border-slate-100"
        >
          <CheckCircle2 :size="17" class="text-blue-600 shrink-0 mt-1" />
          <span class="leading-7">{{ item }}</span>
        </li>
      </ul>
    </div>
  </article>
</template>

<script setup lang="ts">
import { CheckCircle2 } from 'lucide-vue-next';
import type { TermsSection } from '../types';

defineProps<{
  section: TermsSection;
}>();
</script>

