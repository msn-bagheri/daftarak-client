<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in" dir="rtl">
      <div class="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-base font-bold text-slate-900">
            اتصال فروشگاه ووکامرس
          </h3>
          <button 
            type="button" 
            class="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            @click="$emit('close')"
          >
            <X :size="18" />
          </button>
        </div>

        <!-- Connection Method Tabs: OAuth vs Manual -->
        <div class="flex items-center p-1 bg-slate-100 rounded-xl mb-5">
          <button
            type="button"
            class="flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer text-center"
            :class="connectMethod === 'oauth' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'"
            @click="connectMethod = 'oauth'"
          >
            اتصال خودکار (یک‌کلیکی)
          </button>
          <button
            type="button"
            class="flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer text-center"
            :class="connectMethod === 'manual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'"
            @click="connectMethod = 'manual'"
          >
            ورود دستی کلیدها
          </button>
        </div>

        <!-- Method A: WooCommerce OAuth (/wc-auth/v1/authorize) -->
        <form v-if="connectMethod === 'oauth'" @submit.prevent="handleOAuth" class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">
              نام فروشگاه
            </label>
            <input 
              v-model="storeName" 
              type="text" 
              placeholder="مثلاً: فروشگاه مرکزی من" 
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              required
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">
              آدرس سایت ووکامرس
            </label>
            <input 
              v-model="siteUrl" 
              type="url" 
              dir="ltr"
              placeholder="https://myshop.ir" 
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              required
            />
          </div>

          <div class="p-3 rounded-xl bg-blue-50/80 border border-blue-100 text-[11px] text-blue-800 leading-relaxed">
            با کلیک روی دکمه زیر، به صفحه تایید رسمی در وردپرس خودتان هدایت می‌شوید و کلیدها به صورت خودکار ساخته و متصل می‌شوند (نیازمند HTTPS).
          </div>

          <div class="flex items-center justify-end gap-2 pt-2">
            <button 
              type="button" 
              class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              @click="$emit('close')"
            >
              انصراف
            </button>

            <button 
              type="submit" 
              class="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              اتصال رسمی از طریق وردپرس
            </button>
          </div>
        </form>

        <!-- Method B: Manual Keys -->
        <form v-else @submit.prevent="handleSave" class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">
              نام فروشگاه
            </label>
            <input 
              v-model="storeName" 
              type="text" 
              placeholder="مثلاً: فروشگاه مرکزی من" 
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              required
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">
              آدرس سایت
            </label>
            <input 
              v-model="siteUrl" 
              type="url" 
              dir="ltr"
              placeholder="https://myshop.ir" 
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              required
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">
              کلید مصرف‌کننده (Consumer Key)
            </label>
            <input 
              v-model="consumerKey" 
              type="text" 
              dir="ltr"
              placeholder="ck_..." 
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              required
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">
              رمز مصرف‌کننده (Consumer Secret)
            </label>
            <input 
              v-model="consumerSecret" 
              type="password" 
              dir="ltr"
              placeholder="cs_..." 
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              required
            />
          </div>

          <div class="flex items-center justify-end gap-2 pt-3">
            <button 
              type="button" 
              class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              @click="$emit('close')"
            >
              انصراف
            </button>

            <button 
              type="submit" 
              class="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              ذخیره کلیدها
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { X } from 'lucide-vue-next';
import type { StoreConnection } from '../types';

const props = defineProps<{
  connection: StoreConnection;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save', url: string, key: string, secret: string, name: string): void;
  (e: 'oauth-connect', url: string, name: string): void;
}>();

const connectMethod = ref<'oauth' | 'manual'>('oauth');
const storeName = ref(props.connection.storeName || props.connection.title || 'فروشگاه ووکامرس من');
const siteUrl = ref(props.connection.siteUrl);
const consumerKey = ref(props.connection.consumerKey);
const consumerSecret = ref(props.connection.consumerSecret);

function handleSave() {
  emit('save', siteUrl.value, consumerKey.value, consumerSecret.value, storeName.value);
}

function handleOAuth() {
  emit('oauth-connect', siteUrl.value, storeName.value);
}
</script>
