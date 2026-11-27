import { ref } from 'vue';
import { API_BASE_URL } from '../../../config/api';

export interface SandboxPreviewRow {
  row_number: number;
  sku: string;
  name: string;
  base_name: string;
  extracted_attributes: Record<string, string>;
  raw_price: string | null;
  regular_price: string | null;
  stock_quantity: number | null;
}

export interface SandboxPreviewResult {
  detected_software: string;
  total_rows: number;
  variants_detected_count: number;
  out_of_stock_count: number;
  converted_prices_count: number;
  preview_rows: SandboxPreviewRow[];
}

export function useSandboxPreview() {
  const isLoading = ref(false);
  const errorMessage = ref<string | null>(null);
  const selectedFileName = ref<string | null>(null);
  const previewResult = ref<SandboxPreviewResult | null>(null);

  async function parseFile(file: File) {
    selectedFileName.value = file.name;
    const formData = new FormData();
    formData.append('file', file);
    await sendPreviewRequest(formData);
  }

  async function parsePreset(preset = 'holoo') {
    selectedFileName.value = 'sample_holoo.xlsx';
    const formData = new FormData();
    formData.append('preset', preset);
    await sendPreviewRequest(formData);
  }

  async function sendPreviewRequest(formData: FormData) {
    isLoading.value = true;
    errorMessage.value = null;

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/public/preview-parse/`, {
        method: 'POST',
        body: formData,
      });
      const payload = await response.json();
      if (!response.ok || !payload?.result) {
        errorMessage.value = payload?.message || 'خطا در تحلیل فایل اکسل. لطفاً فرمت فایل را بررسی کنید.';
        return;
      }
      previewResult.value = payload.result as SandboxPreviewResult;
    } catch {
      errorMessage.value = 'ارتباط با سرور تحلیلگر برقرار نشد. لطفاً دوباره تلاش کنید.';
    } finally {
      isLoading.value = false;
    }
  }

  function resetPreview() {
    previewResult.value = null;
    selectedFileName.value = null;
    errorMessage.value = null;
  }

  return {
    isLoading,
    errorMessage,
    selectedFileName,
    previewResult,
    parseFile,
    parsePreset,
    resetPreview,
  };
}

