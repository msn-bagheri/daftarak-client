<template>
  <div 
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" 
    dir="rtl"
    @click.self="$emit('close')"
  >
    <div class="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden p-6 sm:p-8 relative">
      <!-- Close Button -->
      <button 
        type="button" 
        class="absolute top-5 left-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
        aria-label="بستن"
        @click="$emit('close')"
      >
        <X :size="16" />
      </button>

      <!-- Brand Icon & Header -->
      <div class="text-center mb-6">
        <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center mx-auto mb-3 shadow-md shadow-blue-500/20">
          <Sparkles :size="22" />
        </div>
        <h2 class="text-xl font-black text-slate-900 tracking-tight">
          {{ headerTitle }}
        </h2>
        <p class="text-xs text-slate-500 mt-1">
          {{ headerSubtitle }}
        </p>
      </div>

      <!-- Mode Switcher Tabs (Login / Register) -->
      <div v-if="mode !== 'forgot'" class="flex items-center p-1 bg-slate-100 rounded-xl mb-6">
        <button 
          type="button" 
          class="flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer text-center"
          :class="mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'"
          @click="switchMode('login')"
        >
          ورود
        </button>
        <button 
          type="button" 
          class="flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer text-center"
          :class="mode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'"
          @click="switchMode('register')"
        >
          ثبت‌نام سریع
        </button>
      </div>

      <!-- Error Message Banner -->
      <div 
        v-if="authError" 
        class="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2 mb-5 animate-fade-in"
      >
        <AlertCircle :size="16" class="shrink-0" />
        <span class="leading-relaxed">{{ authError }}</span>
      </div>

      <!-- ================= 1. LOGIN FORM ================= -->
      <form v-if="mode === 'login'" class="space-y-4" @submit.prevent="handleLogin">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">شماره موبایل</label>
          <div class="relative">
            <Phone :size="16" class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input 
              v-model="phone" 
              type="tel" 
              dir="ltr"
              class="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-left font-mono"
              placeholder="09123456789" 
              required 
              autocomplete="tel"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">رمز عبور</label>
          <div class="relative">
            <Lock :size="16" class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input 
              v-model="password" 
              :type="showPassword ? 'text' : 'password'" 
              class="w-full pr-10 pl-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono"
              placeholder="رمز عبور خود را وارد کنید" 
              required 
              autocomplete="current-password"
            />
            <button 
              type="button" 
              class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" :size="16" />
              <Eye v-else :size="16" />
            </button>
          </div>
        </div>

        <button 
          type="submit" 
          class="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
          :disabled="isLoading"
        >
          <span v-if="isLoading" class="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
          <span>{{ isLoading ? 'در حال بررسی...' : 'ورود به حساب' }}</span>
        </button>

        <div class="text-center pt-1">
          <button
            type="button"
            class="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
            @click="switchMode('forgot')"
          >
            فراموشی رمز عبور؟
          </button>
        </div>
      </form>

      <!-- ================= 2. REGISTER / FORGOT OTP FLOW ================= -->
      <form v-else class="space-y-4" @submit.prevent="otpSent ? handleOtpSubmit() : handleRequestOtp()">
        <!-- Phone Field -->
        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="block text-xs font-bold text-slate-700">شماره موبایل</label>
            <button
              v-if="otpSent"
              type="button"
              class="text-[11px] font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
              @click="otpSent = false; clearError()"
            >
              ویرایش شماره
            </button>
          </div>
          <div class="relative">
            <Phone :size="16" class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input 
              v-model="phone" 
              type="tel" 
              dir="ltr"
              :disabled="otpSent"
              class="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-left font-mono disabled:opacity-70"
              placeholder="09123456789" 
              required 
              autocomplete="tel"
            />
          </div>
        </div>

        <!-- Step 2 Fields: OTP + Password -->
        <template v-if="otpSent">
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block text-xs font-bold text-slate-700">کد تایید پیامکی (۵ رقمی)</label>
              <button
                type="button"
                class="text-[11px] font-bold cursor-pointer"
                :class="resendCountdown > 0 ? 'text-slate-400 cursor-not-allowed' : 'text-blue-600 hover:text-blue-700'"
                :disabled="resendCountdown > 0 || isLoading"
                @click="handleRequestOtp"
              >
                {{ resendCountdown > 0 ? `ارسال مجدد (${resendCountdown} ثانیه)` : 'ارسال مجدد کد' }}
              </button>
            </div>
            <div class="relative">
              <KeyRound :size="16" class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input 
                v-model="otpCode" 
                type="text" 
                inputmode="numeric"
                maxlength="6"
                dir="ltr"
                class="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-black tracking-[0.3em] text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-center font-mono"
                placeholder="-----" 
                required 
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">
              {{ mode === 'forgot' ? 'رمز عبور جدید' : 'رمز عبور دلخواه' }}
            </label>
            <div class="relative">
              <Lock :size="16" class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input 
                v-model="password" 
                :type="showPassword ? 'text' : 'password'" 
                class="w-full pr-10 pl-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono"
                placeholder="حداقل ۶ کاراکتر" 
                required 
                autocomplete="new-password"
              />
              <button 
                type="button" 
                class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" :size="16" />
                <Eye v-else :size="16" />
              </button>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">
              {{ mode === 'forgot' ? 'تکرار رمز عبور جدید' : 'تکرار رمز عبور' }}
            </label>
            <div class="relative">
              <Lock :size="16" class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input 
                v-model="passwordConfirm" 
                :type="showPassword ? 'text' : 'password'" 
                class="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono"
                placeholder="رمز عبور را مجدداً وارد کنید" 
                required 
                autocomplete="new-password"
              />
            </div>
          </div>
        </template>

        <button 
          type="submit" 
          class="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
          :disabled="isLoading"
        >
          <span v-if="isLoading" class="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
          <span>{{ submitLabel }}</span>
        </button>

        <div v-if="otpSent" class="pt-1">
          <button
            type="button"
            class="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            @click="otpSent = false; otpCode = ''; clearError()"
          >
            تغییر شماره موبایل و بازگشت
          </button>
        </div>

        <div v-if="mode === 'forgot'" class="text-center pt-1">
          <button
            type="button"
            class="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
            @click="switchMode('login')"
          >
            بازگشت به صفحه ورود
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue';
import {
  X,
  Sparkles,
  Phone,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-vue-next';
import { useAuth } from '../../composables/useAuth';

type AuthModalMode = 'login' | 'register' | 'forgot';

const props = withDefaults(defineProps<{
  initialMode?: 'login' | 'register';
}>(), {
  initialMode: 'register',
});

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'success'): void;
}>();

const { sendOtp, login, register, resetPassword, isLoading, authError, clearError } = useAuth();

const mode = ref<AuthModalMode>(props.initialMode);
const showPassword = ref(false);
const otpSent = ref(false);
const resendCountdown = ref(0);
let countdownTimer: ReturnType<typeof setInterval> | null = null;

const phone = ref('');
const otpCode = ref('');
const password = ref('');
const passwordConfirm = ref('');

const headerTitle = computed(() => {
  if (mode.value === 'login') return 'ورود به حساب کاربری';
  if (mode.value === 'forgot') return 'بازیابی رمز عبور';
  return 'ساخت حساب کاربری با شماره موبایل';
});

const headerSubtitle = computed(() => {
  if (mode.value === 'login') return 'شماره موبایل و رمز عبور خود را وارد کنید';
  if (mode.value === 'forgot') return 'کد تایید به شماره موبایل شما پیامک می‌شود';
  return 'فقط با تایید شماره موبایل، در ۳۰ ثانیه فروشگاه خود را متصل کنید';
});

const submitLabel = computed(() => {
  if (isLoading.value) return 'لطفاً صبر کنید...';
  if (!otpSent.value) return mode.value === 'forgot' ? 'ارسال کد بازیابی' : 'ارسال کد تایید پیامکی';
  return mode.value === 'forgot' ? 'تغییر رمز عبور و ورود' : 'تایید کد و ورود به پنل';
});

function startCountdown(seconds = 60) {
  if (countdownTimer) clearInterval(countdownTimer);
  resendCountdown.value = seconds;
  countdownTimer = setInterval(() => {
    if (resendCountdown.value > 0) {
      resendCountdown.value -= 1;
    } else if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }, 1000);
}

function switchMode(newMode: AuthModalMode) {
  mode.value = newMode;
  otpSent.value = false;
  otpCode.value = '';
  password.value = '';
  passwordConfirm.value = '';
  clearError();
}

async function handleLogin() {
  const success = await login(phone.value, password.value);
  if (success) {
    emit('success');
    emit('close');
  }
}

async function handleRequestOtp() {
  const purpose = mode.value === 'forgot' ? 'reset_password' : 'register';
  const ok = await sendOtp(phone.value, purpose);
  if (ok) {
    otpSent.value = true;
    startCountdown(60);
  }
}

async function handleOtpSubmit() {
  if (password.value !== passwordConfirm.value) {
    authError.value = 'رمز عبور با تکرار آن یکسان نیست.';
    return;
  }
  const ok = mode.value === 'forgot'
    ? await resetPassword(phone.value, otpCode.value, password.value, passwordConfirm.value)
    : await register(phone.value, otpCode.value, password.value, passwordConfirm.value);

  if (ok) {
    emit('success');
    emit('close');
  }
}

onUnmounted(() => {
  if (countdownTimer) clearInterval(countdownTimer);
});
</script>
