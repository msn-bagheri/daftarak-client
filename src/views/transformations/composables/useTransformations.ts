import { ref, computed, onMounted } from 'vue';
import { API_BASE_URL, getTenantHeaders } from '../../../config/api';
import type { PricingSettings, RoundingOption } from '../types';

export function useTransformations() {
  const isSaving = ref<boolean>(false);
  const saveToast = ref<string | null>(null);

  const settings = ref<PricingSettings>({
    strategy: 'fixed_all',
    profitPercent: 0,
    roundingRule: 'no_rounding',
    categoryRules: [],
    safetyThresholdEnabled: false,
    safetyThresholdMinStock: 0,
  });

  function calculateSamplePrice(baseAmount = 100000): number {
    const pct = Math.max(0, Number(settings.value.profitPercent || 0));
    const profit = (baseAmount * pct) / 100;
    const raw = baseAmount + profit;

    switch (settings.value.roundingRule) {
      case 'round_1000':
        return Math.ceil(raw / 1000) * 1000;
      case 'round_10000':
        return Math.ceil(raw / 10000) * 10000;
      case 'no_rounding':
      default:
        return Math.round(raw);
    }
  }

  const liveCalculatedPrice = computed(() => {
    return calculateSamplePrice(100000);
  });

  async function loadSettings() {
    try {
      const res = await fetch(`${API_BASE_URL}/api/transformations/active/`, {
        headers: getTenantHeaders(),
        credentials: 'include',
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.result) {
        settings.value.profitPercent = Number(data.result.profit_percent ?? 0);
        settings.value.roundingRule = (data.result.rounding_rule || 'no_rounding') as RoundingOption;
      }
    } catch {
      // Keep default 0% / no_rounding when offline
    }
  }

  async function saveSettings() {
    isSaving.value = true;
    try {
      const res = await fetch(`${API_BASE_URL}/api/transformations/active/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getTenantHeaders() },
        credentials: 'include',
        body: JSON.stringify({
          profit_percent: Number(settings.value.profitPercent || 0),
          rounding_rule: settings.value.roundingRule,
        }),
      });
      const data = await res.json();
      saveToast.value = res.ok
        ? (data?.message || 'تنظیمات درصد سود و رندسازی ذخیره شد')
        : (data?.message || 'خطا در ذخیره تنظیمات');
    } catch {
      saveToast.value = 'خطا در برقراری ارتباط با سرور';
    } finally {
      isSaving.value = false;
      setTimeout(() => {
        saveToast.value = null;
      }, 3000);
    }
  }

  function setRoundingRule(rule: RoundingOption) {
    settings.value.roundingRule = rule;
  }

  onMounted(() => {
    loadSettings();
  });

  return {
    settings,
    isSaving,
    saveToast,
    liveCalculatedPrice,
    calculateSamplePrice,
    loadSettings,
    saveSettings,
    setRoundingRule,
  };
}
