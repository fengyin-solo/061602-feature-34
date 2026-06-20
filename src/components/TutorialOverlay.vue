<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useTutorial } from '@/composables/useTutorial'

const { currentStep, totalSteps, tutorialState, isActive, nextStep, prevStep, skipTutorial } = useTutorial()

const targetRect = ref<DOMRect | null>(null)
const cardStyle = ref<Record<string, string>>({})
const spotlightStyle = ref<Record<string, string>>({})

const stepIndex = computed(() => tutorialState.currentStepIndex)
const isLastStep = computed(() => stepIndex.value >= totalSteps.value - 1)
const isFirstStep = computed(() => stepIndex.value === 0)

const updatePosition = () => {
  const step = currentStep.value
  if (!step) return

  const el = document.querySelector(step.target) as HTMLElement | null
  if (!el) {
    cardStyle.value = {
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
    }
    spotlightStyle.value = {}
    return
  }

  const rect = el.getBoundingClientRect()
  targetRect.value = rect

  const pad = 12
  spotlightStyle.value = {
    top: `${rect.top - pad}px`,
    left: `${rect.left - pad}px`,
    width: `${rect.width + pad * 2}px`,
    height: `${rect.height + pad * 2}px`,
  }

  const cardW = 320
  const cardH = 200
  const gap = 16
  let top = 0
  let left = 0

  switch (step.position) {
    case 'bottom':
      top = rect.bottom + gap
      left = rect.left + rect.width / 2 - cardW / 2
      break
    case 'top':
      top = rect.top - cardH - gap
      left = rect.left + rect.width / 2 - cardW / 2
      break
    case 'right':
      top = rect.top + rect.height / 2 - cardH / 2
      left = rect.right + gap
      break
    case 'left':
      top = rect.top + rect.height / 2 - cardH / 2
      left = rect.left - cardW - gap
      break
    case 'center':
      top = window.innerHeight / 2 - cardH / 2
      left = window.innerWidth / 2 - cardW / 2
      break
  }

  top = Math.max(8, Math.min(top, window.innerHeight - cardH - 8))
  left = Math.max(8, Math.min(left, window.innerWidth - cardW - 8))

  cardStyle.value = {
    top: `${top}px`,
    left: `${left}px`,
    maxWidth: `${Math.min(cardW, window.innerWidth - 16)}px`,
  }
}

let resizeObserver: ResizeObserver | null = null

watch(
  [currentStep, isActive],
  () => {
    nextTick(() => updatePosition())
  },
  { immediate: true }
)

onMounted(() => {
  resizeObserver = new ResizeObserver(() => updatePosition())
  resizeObserver.observe(document.body)
  window.addEventListener('resize', updatePosition)
  window.addEventListener('scroll', updatePosition, true)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  window.removeEventListener('resize', updatePosition)
  window.removeEventListener('scroll', updatePosition, true)
})

const handleNext = () => {
  nextStep()
}

const handlePrev = () => {
  prevStep()
}

const handleSkip = () => {
  skipTutorial()
}

const handleOverlayClick = (e: MouseEvent) => {
  if ((e.target as HTMLElement).classList.contains('tutorial-backdrop')) {
    nextStep()
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="tutorial-fade">
      <div v-if="isActive && currentStep" class="tutorial-container">
        <div class="tutorial-backdrop" @click="handleOverlayClick" />

        <div
          v-if="targetRect"
          class="tutorial-spotlight"
          :style="spotlightStyle"
        />

        <div
          class="tutorial-card animate-pop-in"
          :style="cardStyle"
          @click.stop
        >
          <div class="flex items-center gap-3 mb-3">
            <span class="text-3xl">{{ currentStep.icon }}</span>
            <h3 class="font-display text-xl text-amber-300">{{ currentStep.title }}</h3>
          </div>

          <p class="text-white/90 text-sm leading-relaxed mb-5">
            {{ currentStep.description }}
          </p>

          <div class="flex items-center justify-between">
            <div class="flex gap-1.5">
              <div
                v-for="i in totalSteps"
                :key="i"
                class="w-2 h-2 rounded-full transition-all"
                :class="i - 1 === stepIndex ? 'bg-amber-400 scale-125' : i - 1 < stepIndex ? 'bg-amber-400/60' : 'bg-white/30'"
              />
            </div>

            <div class="flex items-center gap-2">
              <button
                v-if="!isFirstStep"
                class="px-3 py-1.5 rounded-lg text-xs text-white/70 hover:text-white hover:bg-white/10 transition-all"
                @click="handlePrev"
              >
                上一步
              </button>

              <button
                class="px-4 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg
                       text-sm font-bold btn-3d hover:from-amber-400 hover:to-orange-400 transition-all"
                @click="handleNext"
              >
                {{ isLastStep ? '知道了！' : '下一步' }}
              </button>

              <button
                class="px-2 py-1.5 rounded-lg text-xs text-white/40 hover:text-white/70 hover:bg-white/5 transition-all"
                @click="handleSkip"
              >
                跳过
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.tutorial-container {
  position: fixed;
  inset: 0;
  z-index: 9999;
  pointer-events: none;
}

.tutorial-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  pointer-events: auto;
  transition: background 0.3s ease;
}

.tutorial-spotlight {
  position: absolute;
  border-radius: 16px;
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.55), 0 0 30px rgba(255, 215, 0, 0.3);
  border: 2px solid rgba(255, 215, 0, 0.5);
  pointer-events: none;
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1;
}

.tutorial-card {
  position: fixed;
  background: linear-gradient(135deg, rgba(45, 90, 61, 0.97), rgba(26, 71, 42, 0.97));
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 215, 0, 0.3);
  border-radius: 20px;
  padding: 20px;
  z-index: 2;
  pointer-events: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(255, 215, 0, 0.15);
  transition: top 0.35s cubic-bezier(0.4, 0, 0.2, 1), left 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

.tutorial-fade-enter-active {
  transition: opacity 0.3s ease;
}

.tutorial-fade-leave-active {
  transition: opacity 0.2s ease;
}

.tutorial-fade-enter-from,
.tutorial-fade-leave-to {
  opacity: 0;
}
</style>
