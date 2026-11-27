<template>
  <div class="daftarak-landing-root selection:bg-pink-500 selection:text-white antialiased" dir="rtl">
    
    <!-- Top Navigation Bar -->
    <LandingNavbar
      @navigate="handleNavigate"
      @open-auth="mode => $emit('open-auth', mode)"
    />

    <main>
      <!-- Hero Section -->
      <LandingHero
        :product="mockProduct"
        @navigate="handleNavigate"
        @open-auth="mode => $emit('open-auth', mode)"
      />

      <!-- Interactive No-Signup Dry-Run Sandbox -->
      <NoSignupSandbox
        @open-auth="mode => $emit('open-auth', mode)"
      />

      <!-- Visual Before vs. After Comparison Table -->
      <BeforeAfterComparison />

      <!-- Simple, Transparent Pricing -->
      <PricingPlansSection
        @open-auth="mode => $emit('open-auth', mode)"
      />
    </main>

    <!-- Clean Footer -->
    <LandingFooter
      @navigate="handleNavigate"
    />

  </div>
</template>

<script setup lang="ts">
import './landing.css';
import { useLandingPage } from './composables/useLandingPage';
import type { NavTab } from './types';

import LandingNavbar from './components/LandingNavbar.vue';
import LandingHero from './components/LandingHero.vue';
import NoSignupSandbox from './components/NoSignupSandbox.vue';
import BeforeAfterComparison from './components/BeforeAfterComparison.vue';
import PricingPlansSection from './components/PricingPlansSection.vue';
import LandingFooter from './components/LandingFooter.vue';

const emit = defineEmits<{
  (e: 'navigate', tab: NavTab): void;
  (e: 'open-auth', mode?: 'login' | 'register'): void;
}>();

const {
  mockProduct,
} = useLandingPage();

function handleNavigate(tab: NavTab) {
  emit('navigate', tab);
}
</script>
