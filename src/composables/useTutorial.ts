import { reactive, computed } from 'vue'

export type TutorialGroup = 'firstEntry' | 'firstHatch' | 'firstFeed' | 'firstWeather' | 'firstDeath' | 'afterFailure'

export interface TutorialStep {
  target: string
  title: string
  description: string
  icon: string
  position: 'top' | 'bottom' | 'left' | 'right' | 'center'
}

export interface TutorialGroupConfig {
  id: TutorialGroup
  steps: TutorialStep[]
}

const TUTORIAL_GROUPS: TutorialGroupConfig[] = [
  {
    id: 'firstEntry',
    steps: [
      {
        target: '[data-tutorial="status-bar"]',
        title: '欢迎来到虚拟鸟巢！',
        description: '这里显示天气、天数和食物库存。天气会随机变化，影响小鸟的状态哦！',
        icon: '🏠',
        position: 'bottom',
      },
      {
        target: '[data-tutorial="bird-cards"]',
        title: '小鸟档案',
        description: '每只鸟的信息都在这里：饱食度、恐惧值和健康度。点击可以选中一只鸟来喂食或安抚。',
        icon: '🐦',
        position: 'right',
      },
      {
        target: '[data-tutorial="nest-scene"]',
        title: '鸟巢场景',
        description: '这里是鸟巢！蛋和鸟儿都在这里。点击闪烁的浆果可以收集食物。',
        icon: '🪺',
        position: 'top',
      },
      {
        target: '[data-tutorial="event-log"]',
        title: '事件日志',
        description: '这里会实时显示游戏事件：孵化、天气变化、生病等。重要事件会有弹窗提示！',
        icon: '📜',
        position: 'left',
      },
      {
        target: '[data-tutorial="bottom-bar"]',
        title: '准备好了吗？',
        description: '等待蛋孵化后，记得及时喂食和安抚小鸟，关注天气变化。祝你的小鸟健康成长！',
        icon: '🚀',
        position: 'top',
      },
    ],
  },
  {
    id: 'firstHatch',
    steps: [
      {
        target: '[data-tutorial="bird-cards"]',
        title: '小鸟破壳啦！',
        description: '蛋孵化后，雏鸟会出现在档案区。它现在又饿又怕，需要你喂食和安抚！',
        icon: '🐣',
        position: 'right',
      },
      {
        target: '[data-tutorial="bird-cards"]',
        title: '喂食小鸟',
        description: '选中小鸟后，点击「喂食」按钮分配食物。饱食度低会影响健康，要勤喂食哦！',
        icon: '🍒',
        position: 'right',
      },
    ],
  },
  {
    id: 'firstFeed',
    steps: [
      {
        target: '[data-tutorial="nest-scene"]',
        title: '食物不足？',
        description: '点击鸟巢周围闪烁的浆果收集食物！金色浆果价值最高，蓝色次之，红色最普通。',
        icon: '🍒',
        position: 'top',
      },
    ],
  },
  {
    id: 'firstWeather',
    steps: [
      {
        target: '[data-tutorial="status-bar"]',
        title: '天气变了！',
        description: '雨天和暴风会让小鸟恐惧值升高、甚至离巢。暴风还有生病风险！及时安抚恐惧的小鸟。',
        icon: '🌤️',
        position: 'bottom',
      },
    ],
  },
  {
    id: 'firstDeath',
    steps: [
      {
        target: '[data-tutorial="bird-cards"]',
        title: '小鸟离开了...',
        description: '健康度过低时，小鸟会离世。幸存的同伴恐惧值会上升。记得及时喂食和安抚，别让悲剧重演！',
        icon: '💔',
        position: 'right',
      },
    ],
  },
  {
    id: 'afterFailure',
    steps: [
      {
        target: '[data-tutorial="nest-scene"]',
        title: '再接再厉！',
        description: '这次要注意：保持食物充足（多采浆果）、天气变差时安抚恐惧的小鸟、生病和离巢的鸟要特别关注！',
        icon: '💪',
        position: 'top',
      },
      {
        target: '[data-tutorial="bird-cards"]',
        title: '照料小贴士',
        description: '饱食度 > 70 且恐惧值 < 50 时，健康会自动恢复。性格也会影响行为：胆小的更容易离巢，倔强的更不容易生病。',
        icon: '💡',
        position: 'right',
      },
    ],
  },
]

const TUTORIAL_STORAGE_KEY = 'virtual-bird-nest-tutorial'

interface TutorialState {
  completedGroups: TutorialGroup[]
  activeGroup: TutorialGroup | null
  currentStepIndex: number
  isPaused: boolean
}

const loadTutorialState = (): TutorialState => {
  try {
    const data = localStorage.getItem(TUTORIAL_STORAGE_KEY)
    if (data) return JSON.parse(data)
  } catch (e) {
    console.warn('读取引导状态失败', e)
  }
  return {
    completedGroups: [],
    activeGroup: null,
    currentStepIndex: 0,
    isPaused: false,
  }
}

const saveTutorialState = (s: TutorialState) => {
  try {
    localStorage.setItem(TUTORIAL_STORAGE_KEY, JSON.stringify(s))
  } catch (e) {
    console.warn('保存引导状态失败', e)
  }
}

const tutorialState = reactive<TutorialState>(loadTutorialState())

const currentGroupConfig = computed<TutorialGroupConfig | null>(() => {
  if (!tutorialState.activeGroup) return null
  return TUTORIAL_GROUPS.find(g => g.id === tutorialState.activeGroup) ?? null
})

const currentStep = computed<TutorialStep | null>(() => {
  const group = currentGroupConfig.value
  if (!group) return null
  return group.steps[tutorialState.currentStepIndex] ?? null
})

const totalSteps = computed(() => {
  return currentGroupConfig.value?.steps.length ?? 0
})

const isActive = computed(() => tutorialState.activeGroup !== null && !tutorialState.isPaused)

const isGroupCompleted = (group: TutorialGroup) => tutorialState.completedGroups.includes(group)

const startGroup = (group: TutorialGroup) => {
  if (tutorialState.completedGroups.includes(group)) return
  if (tutorialState.activeGroup) return
  tutorialState.activeGroup = group
  tutorialState.currentStepIndex = 0
  tutorialState.isPaused = false
  saveTutorialState(tutorialState)
}

const nextStep = () => {
  const group = currentGroupConfig.value
  if (!group) return
  if (tutorialState.currentStepIndex < group.steps.length - 1) {
    tutorialState.currentStepIndex++
    saveTutorialState(tutorialState)
  } else {
    completeGroup()
  }
}

const prevStep = () => {
  if (tutorialState.currentStepIndex > 0) {
    tutorialState.currentStepIndex--
    saveTutorialState(tutorialState)
  }
}

const completeGroup = () => {
  if (tutorialState.activeGroup && !tutorialState.completedGroups.includes(tutorialState.activeGroup)) {
    tutorialState.completedGroups.push(tutorialState.activeGroup)
  }
  tutorialState.activeGroup = null
  tutorialState.currentStepIndex = 0
  saveTutorialState(tutorialState)
}

const skipTutorial = () => {
  if (tutorialState.activeGroup) {
    tutorialState.completedGroups.push(tutorialState.activeGroup)
  }
  tutorialState.activeGroup = null
  tutorialState.currentStepIndex = 0
  saveTutorialState(tutorialState)
}

const pauseTutorial = () => {
  tutorialState.isPaused = true
  saveTutorialState(tutorialState)
}

const resumeTutorial = () => {
  tutorialState.isPaused = false
  saveTutorialState(tutorialState)
}

let pendingAfterFailure = false

const requestAfterFailureTutorial = () => {
  pendingAfterFailure = true
}

const consumeAfterFailureRequest = (): boolean => {
  if (pendingAfterFailure) {
    pendingAfterFailure = false
    return true
  }
  return false
}

const resetTutorial = () => {
  tutorialState.completedGroups = []
  tutorialState.activeGroup = null
  tutorialState.currentStepIndex = 0
  tutorialState.isPaused = false
  pendingAfterFailure = false
  localStorage.removeItem(TUTORIAL_STORAGE_KEY)
}

export function useTutorial() {
  return {
    tutorialState,
    currentStep,
    currentGroupConfig,
    totalSteps,
    isActive,
    isGroupCompleted,
    startGroup,
    nextStep,
    prevStep,
    completeGroup,
    skipTutorial,
    pauseTutorial,
    resumeTutorial,
    resetTutorial,
    requestAfterFailureTutorial,
    consumeAfterFailureRequest,
  }
}
