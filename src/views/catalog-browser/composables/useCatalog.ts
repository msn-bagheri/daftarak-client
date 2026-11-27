import { ref, computed, watch, onMounted } from 'vue';
import { API_BASE_URL, getTenantHeaders } from '../../../config/api';
import type { ProductItem, CatalogFilterTab } from '../types';

export function useCatalog() {
  const products = ref<ProductItem[]>([]);
  const isLoading = ref<boolean>(false);
  const searchQuery = ref<string>('');
  const activeFilter = ref<CatalogFilterTab>('all');

  const currentPage = ref<number>(1);
  const pageSize = ref<number>(25);
  const totalItems = ref<number>(0);

  const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / pageSize.value)));
  const startIndex = computed(() => (totalItems.value === 0 ? 0 : (currentPage.value - 1) * pageSize.value + 1));
  const endIndex = computed(() => Math.min(totalItems.value, currentPage.value * pageSize.value));

  let searchTimer: ReturnType<typeof setTimeout> | null = null;

  async function fetchProducts() {
    isLoading.value = true;
    try {
      const params = new URLSearchParams({
        page: String(currentPage.value),
        page_size: String(pageSize.value),
      });
      if (searchQuery.value.trim()) {
        params.set('search', searchQuery.value.trim());
      }
      if (activeFilter.value !== 'all') {
        params.set('filter_tab', activeFilter.value);
      }

      const res = await fetch(`${API_BASE_URL}/api/catalog/products/?${params.toString()}`, {
        headers: getTenantHeaders(),
        credentials: 'include',
      });
      if (!res.ok) return;
      const data = await res.json();
      const rows = Array.isArray(data?.results) ? data.results : Array.isArray(data?.result) ? data.result : [];
      totalItems.value = typeof data?.count === 'number' ? data.count : rows.length;

      products.value = rows.map((p: any) => {
        const regPrice = Number(p.regular_price || 0);
        const salePrice = Number(p.sale_price || p.regular_price || 0);
        const stockQty = Number(p.stock_quantity ?? 0);
        const primaryImg = p.images?.find((img: any) => img.is_primary) || p.images?.[0];

        return {
          id: String(p.id),
          name: p.name || 'بدون نام',
          sku: p.sku || p.external_id || '—',
          costPrice: regPrice,
          salePrice,
          profit: Math.max(0, salePrice - regPrice),
          stockQuantity: stockQty,
          isAvailable: stockQty > 0 && p.stock_status !== 'outofstock',
          hasPriceChange: salePrice !== regPrice,
          hasCategory: Boolean(p.internal_category),
          isActiveOnSite: p.status !== 'rejected',
          imageUrl: primaryImg?.source_url || primaryImg?.downloaded_path || '',
        } as ProductItem;
      });
    } catch {
      // Keep current list on network error
    } finally {
      isLoading.value = false;
    }
  }

  async function toggleProductActive(productId: string) {
    const item = products.value.find(p => p.id === productId);
    if (!item) return;
    const nextActive = !item.isActiveOnSite;
    item.isActiveOnSite = nextActive;
    const action = nextActive ? 'approve' : 'reject';
    try {
      await fetch(`${API_BASE_URL}/api/catalog/products/${productId}/${action}/`, {
        method: 'POST',
        headers: getTenantHeaders(),
        credentials: 'include',
      });
    } catch {
      item.isActiveOnSite = !nextActive;
    }
  }

  const filteredProducts = computed(() => {
    if (activeFilter.value === 'price-changed') {
      return products.value.filter(p => p.hasPriceChange);
    }
    return products.value;
  });

  function setPage(page: number) {
    currentPage.value = page;
    fetchProducts();
  }

  function setPageSize(size: number) {
    pageSize.value = size;
    currentPage.value = 1;
    fetchProducts();
  }

  watch(activeFilter, () => {
    currentPage.value = 1;
    fetchProducts();
  });

  watch(searchQuery, () => {
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      currentPage.value = 1;
      fetchProducts();
    }, 300);
  });

  onMounted(() => {
    fetchProducts();
  });

  return {
    products,
    isLoading,
    searchQuery,
    activeFilter,
    filteredProducts,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    startIndex,
    endIndex,
    setPage,
    setPageSize,
    fetchProducts,
    toggleProductActive,
  };
}
