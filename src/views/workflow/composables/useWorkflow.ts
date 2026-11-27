import { ref, onMounted } from 'vue';
import { API_BASE_URL, getTenantHeaders } from '../../../config/api';
import type { DashboardMetrics, LinearStep, RecentUpdateItem, OnboardingChecklistItem } from '../types';

function formatRelativeTimeFa(isoDate: string | null): string {
  if (!isoDate) return '—';
  const diffSeconds = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
  if (diffSeconds < 60) return 'لحظاتی پیش';
  const mins = Math.floor(diffSeconds / 60);
  if (mins < 60) return `${mins} دقیقه پیش`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ساعت پیش`;
  return `${Math.floor(hours / 24)} روز پیش`;
}

export function useWorkflow() {
  const isRefreshing = ref<boolean>(false);

  const metrics = ref<DashboardMetrics>({
    syncedProducts: 0,
    changes24h: 0,
    errorsCount: 0,
  });

  const linearSteps = ref<LinearStep[]>([
    {
      id: 1,
      title: '۱. اتصال فروشگاه ووکامرس',
      statusInfo: 'دامنه سایت + Consumer Key / Secret (Read/Write) و تست ارتباط',
      isComplete: false,
      targetTab: 'sync-engine',
    },
    {
      id: 2,
      title: '۲. آپلود اکسل و قانون سود',
      statusInfo: 'بارگذاری فایل هلو/سپیدار/همکار + درصد سود و رندسازی',
      isComplete: false,
      targetTab: 'sync',
    },
    {
      id: 3,
      title: '۳. پیش‌نمایش Dry-Run و اعمال',
      statusInfo: 'بررسی تغییرات سبز/قرمز، هشدار جهش بالای ۲۰٪ و اعمال نهایی',
      isComplete: false,
      targetTab: 'sync',
    },
  ]);

  const recentUpdates = ref<RecentUpdateItem[]>([]);

  const onboardingChecklist = ref<OnboardingChecklistItem[]>([
    {
      id: 'step-1',
      title: '۱. اتصال آدرس و کلیدهای REST API ووکامرس (WooCommerce → Settings → Advanced → REST API)',
      isCompleted: false,
      targetTab: 'sync-engine',
    },
    {
      id: 'step-2',
      title: '۲. تنظیم درصد سود و قانون رندسازی قیمت‌ها (اختیاری)',
      isCompleted: false,
      targetTab: 'transformations',
    },
    {
      id: 'step-3',
      title: '۳. آپلود اکسل خام، بررسی پیش‌نمایش Dry-Run و اعمال تغییرات در ووکامرس',
      isCompleted: false,
      targetTab: 'sync',
    },
  ]);

  async function refreshDashboard() {
    isRefreshing.value = true;
    try {
      const res = await fetch(`${API_BASE_URL}/api/catalog/dashboard-summary/`, {
        headers: getTenantHeaders(),
        credentials: 'include',
      });
      if (!res.ok) return;
      const data = await res.json();
      const summary = data?.result;
      if (!summary) return;

      metrics.value = {
        syncedProducts: summary.synced_products ?? 0,
        changes24h: summary.changes_24h ?? 0,
        errorsCount: summary.errors_count ?? 0,
      };

      const connected = Boolean(summary.is_store_connected);
      const hasProducts = Boolean(summary.has_products);

      linearSteps.value[0].isComplete = connected;
      linearSteps.value[1].isComplete = hasProducts;
      linearSteps.value[2].isComplete = hasProducts;

      onboardingChecklist.value[0].isCompleted = connected;
      onboardingChecklist.value[2].isCompleted = hasProducts;

      recentUpdates.value = (summary.recent_updates || []).map((item: any) => ({
        id: item.id,
        productName: item.product_name,
        sku: item.sku,
        oldPrice: item.old_price ?? 0,
        newPrice: item.new_price ?? 0,
        timeAgo: formatRelativeTimeFa(item.updated_at),
        channelStatus: item.channel_status || 'ذخیره‌شده',
      }));
    } catch {
      // Keep zero/empty state if offline
    } finally {
      isRefreshing.value = false;
    }
  }

  onMounted(() => {
    refreshDashboard();
  });

  return {
    isRefreshing,
    metrics,
    linearSteps,
    recentUpdates,
    onboardingChecklist,
    refreshDashboard,
  };
}
