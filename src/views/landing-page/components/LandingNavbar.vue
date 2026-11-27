<template>
  <header class="sticky top-0 z-50 w-full transition-all duration-300 backdrop-blur-xl bg-white/85 border-b border-slate-200/80 shadow-xs">
    <div class="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2">
      
      <!-- Logo & Brand Badge -->
      <DaftarakLogo 
        size="md" 
        variant="horizontal" 
        :show-persian-name="true"
        clickable
        @click="$emit('navigate', 'landing')" 
      />

      <!-- Navigation Links -->
      <nav class="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 whitespace-nowrap">
        <a href="#features" class="hover:text-blue-600 transition-colors shrink-0">قابلیت‌ها</a>
        <a href="#why-daftarak" class="hover:text-blue-600 transition-colors shrink-0">چرا دفترک؟</a>
        <a href="#pricing" class="hover:text-blue-600 transition-colors font-bold text-slate-800 shrink-0">تعرفه‌ها</a>
        <button 
          type="button" 
          class="hover:text-blue-600 transition-colors cursor-pointer text-slate-600 font-medium shrink-0"
          @click="$emit('navigate', 'public-catalog')"
        >
          ویترین همکاران
        </button>
        <a
          href="#terms"
          class="hover:text-blue-600 transition-colors text-slate-600 font-medium shrink-0"
          @click.prevent="$emit('navigate', 'terms')"
        >
          قوانین و مقررات
        </a>
      </nav>

      <!-- Action Section: Logged-in Dropdown OR Guest Auth Buttons -->
      <div class="flex items-center gap-3">
        <!-- State A: Authenticated User with Dropdown -->
        <div v-if="isAuthenticated && currentUser" ref="userMenuRef" class="relative">
          <div class="flex items-center gap-2">
            <!-- Quick Button: ورود به میز کار -->
            <button
              type="button"
              class="btn-gradient-primary text-xs !py-2.5 !px-4 cursor-pointer hidden sm:inline-flex items-center gap-1.5 shadow-md shadow-pink-500/15"
              @click="$emit('navigate', 'workflow')"
            >
              <LayoutDashboard :size="15" />
              <span>ورود به میز کار</span>
              <ArrowLeft :size="14" />
            </button>

            <!-- User Badge Dropdown Button -->
            <button
              type="button"
              class="flex items-center gap-1.5 p-1.5 sm:px-3 sm:py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-all text-slate-800 text-xs font-bold shadow-2xs cursor-pointer select-none"
              :class="{ 'border-blue-400 ring-2 ring-blue-500/10': isDropdownOpen }"
              :title="currentUser.username"
              @click="toggleDropdown"
            >
              <div class="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
                <User :size="15" />
              </div>
              <span class="hidden sm:inline max-w-[120px] truncate">{{ currentUser.username }}</span>
              <ChevronDown 
                :size="14" 
                class="hidden sm:inline text-slate-400 transition-transform duration-200" 
                :class="{ 'rotate-180': isDropdownOpen }" 
              />
            </button>
          </div>

          <!-- Dropdown Card -->
          <transition name="dropdown-fade">
            <div 
              v-if="isDropdownOpen" 
              class="absolute left-0 top-full mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-xl p-2 z-50 text-right animate-fade-in"
            >
              <div class="px-3 py-2 border-b border-slate-100 mb-1">
                <div class="text-[11px] text-slate-400 font-medium">حساب کاربری فعال</div>
                <div class="text-xs font-bold text-slate-800 truncate">{{ currentUser.username }}</div>
                <div v-if="currentUser.email" class="text-[10px] text-slate-400 font-mono truncate" dir="ltr">
                  {{ currentUser.email }}
                </div>
              </div>

              <button
                type="button"
                class="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-xs font-bold text-slate-700 hover:text-blue-600 transition-colors cursor-pointer text-right"
                @click="goToDashboard"
              >
                <LayoutDashboard :size="15" class="text-blue-600 shrink-0" />
                <span>ورود به میز کار (داشبورد)</span>
              </button>

              <button
                type="button"
                class="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-rose-50 text-xs font-bold text-slate-700 hover:text-rose-600 transition-colors cursor-pointer text-right"
                @click="handleLogout"
              >
                <LogOut :size="15" class="text-rose-500 shrink-0" />
                <span>خروج از حساب کاربری</span>
              </button>
            </div>
          </transition>
        </div>

        <!-- State B: Guest User Buttons -->
        <template v-else>
          <button
            type="button"
            class="hidden sm:inline-flex px-4 py-2 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100/80 rounded-xl transition-all cursor-pointer"
            @click="$emit('open-auth', 'login')"
          >
            ورود به پنل
          </button>

          <button
            type="button"
            class="btn-gradient-primary text-xs sm:text-sm !py-2 sm:!py-2.5 !px-3 sm:!px-5 cursor-pointer shadow-md shadow-pink-500/15"
            @click="$emit('open-auth', 'register')"
          >
            <span class="hidden sm:inline">شروع رایگان</span>
            <span class="sm:hidden">ورود / ثبت‌نام</span>
            <ArrowLeft :size="15" class="hidden sm:inline" />
          </button>
        </template>
      </div>

    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import DaftarakLogo from '../../../components/brand/DaftarakLogo.vue';
import {
  ArrowLeft,
  User,
  ChevronDown,
  LayoutDashboard,
  LogOut,
} from 'lucide-vue-next';
import { useAuth } from '../../../composables/useAuth';
import type { NavTab } from '../types';

const emit = defineEmits<{
  (e: 'navigate', tab: NavTab): void;
  (e: 'open-auth', mode?: 'login' | 'register'): void;
}>();

const { currentUser, isAuthenticated, logout } = useAuth();

const isDropdownOpen = ref(false);
const userMenuRef = ref<HTMLElement | null>(null);

function toggleDropdown() {
  isDropdownOpen.value = !isDropdownOpen.value;
}

function goToDashboard() {
  isDropdownOpen.value = false;
  emit('navigate', 'workflow');
}

async function handleLogout() {
  isDropdownOpen.value = false;
  await logout();
}

function handleClickOutside(event: MouseEvent) {
  if (userMenuRef.value && !userMenuRef.value.contains(event.target as Node)) {
    isDropdownOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.dropdown-fade-enter-from,
.dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
