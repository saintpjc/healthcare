import { useEffect, useState, type FormEvent } from 'react'
import './App.css'

const menu = ['대시보드', '건강기록', '활동관리', '건강정보']
type HealthRecord = {
  id: string
  category: '검진' | '측정' | '식사' | '기타'
  title: string
  details: string
  date: string
}
type MeasurementKind = '혈압' | '체중' | '혈당'

function parseMeasurement(details: string, kind: MeasurementKind): number[] | null {
  if (kind === '혈압') {
    const match = details.match(/수축기\s*(\d+)\s*\/\s*이완기\s*(\d+)/) ?? details.match(/(\d+)\s*\/\s*(\d+)\s*mmHg/i)
    return match ? [Number(match[1]), Number(match[2])] : null
  }
  const pattern = kind === '체중' ? /체중\s*([\d.]+)\s*kg/i : /혈당\s*(\d+)\s*mg\/dL/i
  const match = details.match(pattern)
  return match ? [Number(match[1])] : null
}

type GoalKey = 'steps' | 'activityMinutes'
type ActivityGoals = Record<GoalKey, number>
type ActivityEntry = { id: string; name: string; minutes: number; date: string }
type SleepEntry = { id: string; date: string; bedtime: string; wakeTime: string; minutes: number }
type StepEntry = { id: string; date: string; steps: number }
type WaterEntry = { id: string; date: string; ml: number }
type AppNotification = { id: string; title: string; message: string; time: string; kind: 'activity' | 'health' | 'water' | 'goal' | 'record'; read: boolean }
type NotificationSettings = { goals: boolean; records: boolean }
type HealthArticle = { id: string; category: '활동' | '수면'; title: string; summary: string; content: string; source: string; url: string; tag: string }

const healthArticles: HealthArticle[] = [
  { id: 'move', category: '활동', title: '일주일에 조금씩 움직여요', summary: '성인 신체활동은 한 번에 몰아서 하기보다 일주일에 나눠 실천할 수 있어요.', content: '영국 NHS는 19~64세 성인에게 주당 150분 이상의 중강도 유산소 활동 또는 75분 이상의 고강도 활동을 안내합니다. 근력 운동도 주 2일 이상 권장하며, 운동을 오래 쉬었거나 건강 문제가 있다면 현재 상태에 맞는 활동을 의료진과 상의하세요.', source: 'NHS 신체활동 가이드', url: 'https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64/', tag: '작은 실천부터' },
  { id: 'sleep', category: '수면', title: '나이에 맞는 수면 시간을 확인해요', summary: '필요한 수면 시간은 나이에 따라 달라요. 수면 문제가 계속되면 전문가와 상담하세요.', content: '미국 CDC는 18~60세 성인에게 하루 7시간 이상 수면을 안내합니다. 수면 시간뿐 아니라 수면의 질도 중요하며, 수면에 어려움이 있다면 의료 전문가와 상담할 수 있습니다. 개인의 수면 필요량은 나이에 따라 다릅니다.', source: 'CDC 수면 안내', url: 'https://www.cdc.gov/sleep/about/index.html', tag: '수면 건강' },
  { id: 'walk', category: '활동', title: '짧은 걷기도 활동량에 더해져요', summary: '걷기는 일상에서 시작하기 쉬운 신체활동 중 하나예요.', content: 'NHS는 빠르게 걷는 10분 산책도 주간 신체활동량에 포함될 수 있다고 안내합니다. 본인에게 편안한 속도와 거리부터 시작하고, 운동 중 불편함이나 건강 우려가 있다면 의료진의 조언을 따르세요.', source: 'NHS 걷기 건강 가이드', url: 'https://www.nhs.uk/live-well/exercise/walking-for-health/', tag: '일상 속 걷기' },
]

const defaultGoals: ActivityGoals = { steps: 10000, activityMinutes: 60 }
const sampleActivities: ActivityEntry[] = [
  { id: 'walk-1', name: '가벼운 걷기', minutes: 25, date: '2026-11-27' },
  { id: 'stretch-1', name: '아침 스트레칭', minutes: 17, date: '2026-11-27' },
]
const sampleSleep: SleepEntry[] = [{ id: 'sleep-1', date: '2026-11-27', bedtime: '23:10', wakeTime: '06:30', minutes: 440 }]

function getToday() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function loadStepEntries(): StepEntry[] {
  try {
    const stored = localStorage.getItem('kb-step-records')
    if (stored) return JSON.parse(stored) as StepEntry[]
  } catch { /* use demo values */ }
  const values = [6200, 7300, 5400, 9200, 6800, 9620, 6842]
  return values.map((steps, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    return { id: `demo-step-${key}`, date: key, steps }
  })
}

function loadWaterEntries(): WaterEntry[] {
  try {
    const stored = localStorage.getItem('kb-water-records')
    if (stored) return JSON.parse(stored) as WaterEntry[]
  } catch { /* use demo values */ }
  return [{ id: `demo-water-${getToday()}`, date: getToday(), ml: 800 }]
}

function loadActivities(): ActivityEntry[] {
  try {
    const stored = localStorage.getItem('kb-activities')
    return stored ? JSON.parse(stored) as ActivityEntry[] : sampleActivities
  } catch {
    return sampleActivities
  }
}

function loadSleepEntries(): SleepEntry[] {
  try {
    const stored = localStorage.getItem('kb-sleep-records')
    return stored ? JSON.parse(stored) as SleepEntry[] : sampleSleep
  } catch {
    return sampleSleep
  }
}

function getSleepMinutes(bedtime: string, wakeTime: string) {
  const [bedHour, bedMinute] = bedtime.split(':').map(Number)
  const [wakeHour, wakeMinute] = wakeTime.split(':').map(Number)
  const bed = bedHour * 60 + bedMinute
  let wake = wakeHour * 60 + wakeMinute
  if (wake <= bed) wake += 24 * 60
  return wake - bed
}

const sampleRecords: HealthRecord[] = [
  { id: 'checkup-1', category: '검진', title: '건강검진 결과', details: '일반 건강검진', date: '2026-10-18' },
  { id: 'measure-1', category: '측정', title: '혈압 측정', details: '수축기 118 / 이완기 76 mmHg', date: '2026-11-25' },
  { id: 'meal-1', category: '식사', title: '오늘의 식사', details: '아침 · 균형 잡힌 식사', date: '2026-11-27' },
]
const sampleNotifications: AppNotification[] = [
  { id: 'water-guide', title: '수분 섭취를 기록해보세요', message: '대시보드에서 하루 섭취량과 목표 진행률을 관리할 수 있어요.', time: '오늘 · 안내', kind: 'water', read: false },
  { id: 'health-measure-guide', title: '측정 기록을 확인할 수 있어요', message: '건강기록에서 혈압·체중·혈당의 저장 내역과 추이를 살펴보세요.', time: '오늘 · 안내', kind: 'health', read: false },
  { id: 'activity-guide', title: '활동 기록이 준비되어 있어요', message: '활동관리에서 운동 시간과 최근 기록을 확인해보세요.', time: '어제 · 안내', kind: 'activity', read: true },
]

function loadNotifications(): AppNotification[] {
  try {
    const stored = localStorage.getItem('kb-notifications')
    return stored ? JSON.parse(stored) as AppNotification[] : sampleNotifications
  } catch {
    return sampleNotifications
  }
}

function loadHealthRecords(): HealthRecord[] {
  try {
    const stored = localStorage.getItem('kb-health-records')
    return stored ? JSON.parse(stored) as HealthRecord[] : sampleRecords
  } catch {
    return sampleRecords
  }
}

function loadActivityGoals(): ActivityGoals {
  try {
    const stored = localStorage.getItem('kb-activity-goals')
    if (!stored) return defaultGoals
    const parsed = JSON.parse(stored) as Partial<ActivityGoals>
    return {
      steps: Number.isFinite(parsed.steps) && parsed.steps! > 0 ? parsed.steps! : defaultGoals.steps,
      activityMinutes: Number.isFinite(parsed.activityMinutes) && parsed.activityMinutes! > 0 ? parsed.activityMinutes! : defaultGoals.activityMinutes,
    }
  } catch {
    return defaultGoals
  }
}

function App() {
  const [active, setActive] = useState('대시보드')
  const [profileName, setProfileName] = useState(() => localStorage.getItem('kb-profile-name')?.trim() || '김민지')
  const [profileDraft, setProfileDraft] = useState('')
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState(getToday)
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  const [chartMetric, setChartMetric] = useState<'steps' | 'activity' | 'water'>('steps')
  const [notice, setNotice] = useState('')
  const [notifications, setNotifications] = useState<AppNotification[]>(loadNotifications)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [notificationFilter, setNotificationFilter] = useState<'전체' | '목표' | '기록'>('전체')
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(() => {
    try {
      const stored = localStorage.getItem('kb-notification-settings')
      return stored ? { goals: true, records: true, ...JSON.parse(stored) as Partial<NotificationSettings> } : { goals: true, records: true }
    } catch {
      return { goals: true, records: true }
    }
  })
  const [isNotificationSettingsOpen, setIsNotificationSettingsOpen] = useState(false)
  const [records, setRecords] = useState<HealthRecord[]>(loadHealthRecords)
  const [recordFilter, setRecordFilter] = useState('전체')
  const [recordSearch, setRecordSearch] = useState('')
  const [selectedMeasurement, setSelectedMeasurement] = useState<MeasurementKind>('혈압')
  const [healthFilter, setHealthFilter] = useState('전체')
  const [healthSearch, setHealthSearch] = useState('')
  const [openArticleId, setOpenArticleId] = useState<string | null>(null)
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null)
  const [goals, setGoals] = useState<ActivityGoals>(loadActivityGoals)
  const [activities, setActivities] = useState<ActivityEntry[]>(loadActivities)
  const [sleepEntries, setSleepEntries] = useState<SleepEntry[]>(loadSleepEntries)
  const [stepEntries, setStepEntries] = useState<StepEntry[]>(loadStepEntries)
  const [waterEntries, setWaterEntries] = useState<WaterEntry[]>(loadWaterEntries)
  const [waterGoal, setWaterGoal] = useState(() => {
    const stored = localStorage.getItem('kb-water-goal')
    const value = stored ? Number(stored) : 2000
    return Number.isInteger(value) && value >= 500 && value <= 5000 ? value : 2000
  })
  const [isWaterGoalOpen, setIsWaterGoalOpen] = useState(false)
  const [waterGoalDraft, setWaterGoalDraft] = useState('2000')
  const [isStepsModalOpen, setIsStepsModalOpen] = useState(false)
  const [stepsForm, setStepsForm] = useState({ date: getToday(), steps: '6842' })
  const [isSleepModalOpen, setIsSleepModalOpen] = useState(false)
  const [sleepForm, setSleepForm] = useState({ date: getToday(), bedtime: '23:00', wakeTime: '06:30' })
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false)
  const [activityForm, setActivityForm] = useState({ name: '걷기', minutes: '30', date: getToday() })
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState<GoalKey | null>(null)
  const [goalDraft, setGoalDraft] = useState('')
  const [recordForm, setRecordForm] = useState({
    category: '검진' as HealthRecord['category'],
    title: '',
    details: '',
    date: new Date().toISOString().slice(0, 10),
    measurementType: '혈압' as '혈압' | '체중' | '혈당',
    systolic: '',
    diastolic: '',
    weight: '',
    bloodSugar: '',
    mealType: '아침' as '아침' | '점심' | '저녁' | '간식',
    mealName: '',
    calories: '',
  })

  useEffect(() => {
    localStorage.setItem('kb-health-records', JSON.stringify(records))
  }, [records])

  useEffect(() => {
    localStorage.setItem('kb-profile-name', profileName)
  }, [profileName])

  useEffect(() => {
    localStorage.setItem('kb-activity-goals', JSON.stringify(goals))
  }, [goals])

  useEffect(() => {
    localStorage.setItem('kb-activities', JSON.stringify(activities))
  }, [activities])

  useEffect(() => {
    localStorage.setItem('kb-sleep-records', JSON.stringify(sleepEntries))
  }, [sleepEntries])

  useEffect(() => {
    localStorage.setItem('kb-step-records', JSON.stringify(stepEntries))
  }, [stepEntries])

  useEffect(() => {
    localStorage.setItem('kb-water-records', JSON.stringify(waterEntries))
  }, [waterEntries])

  useEffect(() => {
    localStorage.setItem('kb-water-goal', String(waterGoal))
  }, [waterGoal])

  useEffect(() => {
    localStorage.setItem('kb-notifications', JSON.stringify(notifications))
  }, [notifications])

  useEffect(() => {
    localStorage.setItem('kb-notification-settings', JSON.stringify(notificationSettings))
  }, [notificationSettings])

  const today = getToday()
  const selectedSteps = stepEntries.find((entry) => entry.date === selectedDate)?.steps ?? 0
  const selectedWater = waterEntries.find((entry) => entry.date === selectedDate)?.ml ?? 0
  const waterProgress = Math.min(100, Math.round(selectedWater / waterGoal * 100))
  const unreadNotificationCount = notifications.filter((item) => !item.read).length
  const visibleNotifications = notifications.filter((item) => notificationFilter === '전체' || (notificationFilter === '목표' ? item.kind === 'goal' : item.kind !== 'goal'))
  const stepProgress = Math.min(100, Math.round(selectedSteps / goals.steps * 100))
  const dateOptions = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(`${today}T12:00:00`)
    date.setDate(date.getDate() - (6 - index))
    return { key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`, day: ['일', '월', '화', '수', '목', '금', '토'][date.getDay()] }
  })
  const selectedDateLabel = new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).format(new Date(`${selectedDate}T12:00:00`))
  const weekSteps = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(`${selectedDate}T12:00:00`)
    date.setDate(date.getDate() - (6 - index))
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    return { key, day: ['일', '월', '화', '수', '목', '금', '토'][date.getDay()], steps: stepEntries.find((entry) => entry.date === key)?.steps ?? 0 }
  })
  const sortedStepEntries = [...stepEntries].sort((a, b) => b.date.localeCompare(a.date))
  const sortedSleepEntries = [...sleepEntries].sort((a, b) => b.date.localeCompare(a.date))
  const currentSleep = sortedSleepEntries.find((entry) => entry.date === selectedDate)
  const sleepDuration = currentSleep?.minutes ?? 0
  const sleepHours = Math.floor(sleepDuration / 60)
  const sleepRemainder = sleepDuration % 60
  const selectedMinutes = activities.filter((entry) => entry.date === selectedDate).reduce((total, entry) => total + entry.minutes, 0)
  const activityProgress = Math.min(100, Math.round(selectedMinutes / goals.activityMinutes * 100))
  const sortedActivities = [...activities].sort((a, b) => b.date.localeCompare(a.date))
  const weekActivity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(`${selectedDate}T12:00:00`)
    date.setDate(date.getDate() - (6 - index))
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    return { key, day: ['일', '월', '화', '수', '목', '금', '토'][date.getDay()], minutes: activities.filter((entry) => entry.date === key).reduce((total, entry) => total + entry.minutes, 0) }
  })
  const maxWeekMinutes = Math.max(30, ...weekActivity.map((item) => item.minutes))
  const chartEntries = weekSteps.map((item, index) => ({
    ...item,
    value: chartMetric === 'steps' ? item.steps : chartMetric === 'activity' ? weekActivity[index].minutes : waterEntries.find((entry) => entry.date === item.key)?.ml ?? 0,
  }))
  const chartMax = chartMetric === 'steps' ? 10000 : chartMetric === 'activity' ? Math.max(60, ...chartEntries.map((entry) => entry.value)) : Math.max(waterGoal, ...chartEntries.map((entry) => entry.value))
  const chartUnit = chartMetric === 'steps' ? '걸음' : chartMetric === 'activity' ? '분' : 'ml'
  const chartName = chartMetric === 'steps' ? '걸음 수' : chartMetric === 'activity' ? '활동 시간' : '수분 섭취'
  const visibleRecords = records
    .filter((record) => recordFilter === '전체' || record.category === recordFilter)
    .filter((record) => `${record.title} ${record.details}`.toLocaleLowerCase().includes(recordSearch.toLocaleLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date))
  const visibleArticles = healthArticles.filter((article) => (healthFilter === '전체' || article.category === healthFilter) && `${article.title} ${article.summary} ${article.content}`.toLocaleLowerCase().includes(healthSearch.toLocaleLowerCase()))
  const measurementUnit = selectedMeasurement === '혈압' ? 'mmHg' : selectedMeasurement === '체중' ? 'kg' : 'mg/dL'
  const measurementPoints = records
    .filter((record) => record.category === '측정' && record.title.includes(selectedMeasurement))
    .map((record) => ({ record, values: parseMeasurement(record.details, selectedMeasurement) }))
    .filter((point): point is { record: HealthRecord; values: number[] } => point.values !== null)
    .sort((a, b) => a.record.date.localeCompare(b.record.date))
    .slice(-7)
  const measurementValues = measurementPoints.map((point) => point.values[0])
  const measurementMin = measurementValues.length ? Math.min(...measurementValues) : 0
  const measurementRange = measurementValues.length ? Math.max(1, Math.max(...measurementValues) - measurementMin) : 1
  const chartPoints = measurementPoints.map((point, index) => ({
    ...point,
    x: measurementPoints.length === 1 ? 300 : 40 + index * (520 / (measurementPoints.length - 1)),
    y: 145 - ((point.values[0] - measurementMin) / measurementRange) * 100,
  }))
  const measurementLatest = measurementPoints[measurementPoints.length - 1]
  const measurementPath = chartPoints.map((point) => `${point.x},${point.y}`).join(' ')
  const selectedMeals = records.filter((record) => record.category === '식사' && record.date === selectedDate)
  const selectedMealCalories = selectedMeals.reduce((total, record) => total + Number(record.details.match(/열량\s*(\d+)\s*kcal/i)?.[1] ?? 0), 0)

  function openGoalEditor(key: GoalKey) {
    setEditingGoal(key)
    setGoalDraft(String(goals[key]))
  }

  function handleSaveGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editingGoal) return
    const value = Number(goalDraft)
    const max = editingGoal === 'steps' ? 50000 : 300
    const min = editingGoal === 'steps' ? 500 : 5
    if (!Number.isInteger(value) || value < min || value > max) return

    setGoals((current) => ({ ...current, [editingGoal]: value }))
    setEditingGoal(null)
    addNotification('활동 목표 업데이트', `${editingGoal === 'steps' ? '걸음 수' : '활동 시간'} 목표를 ${value.toLocaleString('ko-KR')}${editingGoal === 'steps' ? '걸음' : '분'}으로 변경했어요.`, 'goal')
    setNotice('활동 목표를 저장했어요.')
  }

  function addNotification(title: string, message: string, kind: AppNotification['kind']) {
    if ((kind === 'goal' && !notificationSettings.goals) || (kind !== 'goal' && !notificationSettings.records)) return
    const time = new Intl.DateTimeFormat('ko-KR', { hour: '2-digit', minute: '2-digit' }).format(new Date())
    setNotifications((current) => [{ id: crypto.randomUUID(), title, message, time: `${getToday().slice(5).replace('-', '.')} · ${time}`, kind, read: false }, ...current].slice(0, 30))
  }

  function handleAddRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (editingRecordId) {
      const title = recordForm.title.trim()
      if (!title) return
      setRecords((current) => current.map((record) => record.id === editingRecordId
        ? { ...record, category: recordForm.category, title, details: recordForm.details.trim() || '세부 내용 없음', date: recordForm.date }
        : record))
      setEditingRecordId(null)
      setIsRecordModalOpen(false)
      addNotification('건강 기록 수정 완료', `${title} 기록을 수정했어요.`, 'record')
      setNotice('건강 기록을 수정했어요.')
      return
    }
    const isMeasurement = recordForm.category === '측정'
    const isMeal = recordForm.category === '식사'
    const title = isMeasurement ? `${recordForm.measurementType} 측정` : isMeal ? `${recordForm.mealType} 식사` : recordForm.title.trim()
    if (!title) return

    let details = recordForm.details.trim() || '세부 내용 없음'
    if (isMeasurement && recordForm.measurementType === '혈압') {
      details = `수축기 ${recordForm.systolic} / 이완기 ${recordForm.diastolic} mmHg`
    } else if (isMeasurement && recordForm.measurementType === '체중') {
      details = `체중 ${recordForm.weight} kg`
    } else if (isMeasurement && recordForm.measurementType === '혈당') {
      details = `혈당 ${recordForm.bloodSugar} mg/dL`
    } else if (isMeal) {
      details = [`메뉴 ${recordForm.mealName.trim()}`, recordForm.calories ? `열량 ${recordForm.calories} kcal` : '', recordForm.details.trim()].filter(Boolean).join(' · ') || '세부 내용 없음'
    }

    const record: HealthRecord = {
      id: crypto.randomUUID(),
      category: recordForm.category,
      title,
      details,
      date: recordForm.date,
    }
    setRecords((current) => [record, ...current])
    setRecordForm({ category: '검진', title: '', details: '', date: getToday(), measurementType: '혈압', systolic: '', diastolic: '', weight: '', bloodSugar: '', mealType: '아침', mealName: '', calories: '' })
    setIsRecordModalOpen(false)
    addNotification(`${title} 기록 저장`, `${record.date} 날짜의 건강 기록을 저장했어요.`, isMeal ? 'record' : isMeasurement ? 'health' : 'record')
    setNotice('건강 기록을 저장했어요.')
  }

  function editRecord(record: HealthRecord) {
    setRecordForm({ category: record.category, title: record.title, details: record.details, date: record.date, measurementType: '혈압', systolic: '', diastolic: '', weight: '', bloodSugar: '', mealType: '아침', mealName: '', calories: '' })
    setEditingRecordId(record.id)
    setIsRecordModalOpen(true)
  }

  function openMeasurementForm() {
    setEditingRecordId(null)
    setRecordForm({ category: '측정', title: '', details: '', date: getToday(), measurementType: selectedMeasurement, systolic: '', diastolic: '', weight: '', bloodSugar: '', mealType: '아침', mealName: '', calories: '' })
    setIsRecordModalOpen(true)
  }

  function openMealForm() {
    setEditingRecordId(null)
    setRecordForm({ category: '식사', title: '', details: '', date: selectedDate, measurementType: '혈압', systolic: '', diastolic: '', weight: '', bloodSugar: '', mealType: '아침', mealName: '', calories: '' })
    setIsRecordModalOpen(true)
  }

  function deleteRecord(id: string) {
    if (!window.confirm('이 건강 기록을 삭제할까요?')) return
    setRecords((current) => current.filter((record) => record.id !== id))
    setNotice('건강 기록을 삭제했어요.')
  }

  function handleAddActivity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const minutes = Number(activityForm.minutes)
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 300) return
    const previousMinutes = activities.filter((entry) => entry.date === activityForm.date).reduce((total, entry) => total + entry.minutes, 0)
    const nextMinutes = previousMinutes + minutes
    setActivities((current) => [{ id: crypto.randomUUID(), name: activityForm.name, minutes, date: activityForm.date }, ...current])
    setIsActivityModalOpen(false)
    setActivityForm({ name: '걷기', minutes: '30', date: getToday() })
    if (activityForm.date === today && previousMinutes < goals.activityMinutes && nextMinutes >= goals.activityMinutes) {
      addNotification('활동 목표 달성!', `오늘 활동 시간 ${nextMinutes}분으로 목표 ${goals.activityMinutes}분을 채웠어요.`, 'goal')
    } else {
      addNotification('활동 기록 저장', `${activityForm.name} ${minutes}분 기록을 저장했어요.`, 'activity')
    }
    setNotice('활동 기록을 저장했어요.')
  }

  function deleteActivity(id: string) {
    if (!window.confirm('이 활동 기록을 삭제할까요?')) return
    setActivities((current) => current.filter((entry) => entry.id !== id))
    setNotice('활동 기록을 삭제했어요.')
  }

  function handleSaveSleep(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const minutes = getSleepMinutes(sleepForm.bedtime, sleepForm.wakeTime)
    if (minutes < 60 || minutes > 18 * 60) return
    const entry: SleepEntry = { id: crypto.randomUUID(), ...sleepForm, minutes }
    setSleepEntries((current) => [entry, ...current.filter((item) => item.date !== entry.date)])
    setIsSleepModalOpen(false)
    addNotification('수면 기록 저장', `${Math.floor(minutes / 60)}시간 ${minutes % 60}분 수면 기록을 저장했어요.`, 'record')
    setNotice('수면 기록을 저장했어요.')
  }

  function deleteSleep(id: string) {
    if (!window.confirm('이 수면 기록을 삭제할까요?')) return
    setSleepEntries((current) => current.filter((entry) => entry.id !== id))
    setNotice('수면 기록을 삭제했어요.')
  }

  function handleSaveSteps(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const steps = Number(stepsForm.steps)
    if (!Number.isInteger(steps) || steps < 0 || steps > 50000) return
    const entry: StepEntry = { id: crypto.randomUUID(), date: stepsForm.date, steps }
    const previousSteps = stepEntries.find((item) => item.date === entry.date)?.steps ?? 0
    setStepEntries((current) => [entry, ...current.filter((item) => item.date !== entry.date)])
    setIsStepsModalOpen(false)
    if (entry.date === today && previousSteps < goals.steps && steps >= goals.steps) {
      addNotification('걸음 수 목표 달성!', `${steps.toLocaleString('ko-KR')}걸음으로 오늘 목표를 채웠어요.`, 'goal')
    } else {
      addNotification('걸음 수 기록 저장', `${entry.date} 날짜의 걸음 수를 저장했어요.`, 'activity')
    }
    setNotice('걸음 수를 저장했어요.')
  }

  function deleteSteps(id: string) {
    if (!window.confirm('이 걸음 수 기록을 삭제할까요?')) return
    setStepEntries((current) => current.filter((entry) => entry.id !== id))
    setNotice('걸음 수 기록을 삭제했어요.')
  }

  function changeWater(amount: number) {
    const previousMl = waterEntries.find((entry) => entry.date === selectedDate)?.ml ?? 0
    setWaterEntries((current) => {
      const existing = current.find((entry) => entry.date === selectedDate)
      const nextMl = Math.max(0, (existing?.ml ?? 0) + amount)
      const entry: WaterEntry = { id: existing?.id ?? crypto.randomUUID(), date: selectedDate, ml: nextMl }
      return [entry, ...current.filter((item) => item.date !== selectedDate)]
    })
    if (amount > 0 && selectedDate === today && previousMl < waterGoal && previousMl + amount >= waterGoal) {
      addNotification('수분 목표 달성!', `오늘 수분 섭취량 ${previousMl + amount}ml로 목표를 채웠어요.`, 'goal')
      setNotice('수분 목표를 달성했어요!')
    }
  }

  function handleSaveWaterGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = Number(waterGoalDraft)
    if (!Number.isInteger(value) || value < 500 || value > 5000 || value % 100 !== 0) return
    setWaterGoal(value)
    setIsWaterGoalOpen(false)
    addNotification('수분 목표 업데이트', `하루 수분 목표를 ${value.toLocaleString('ko-KR')}ml로 변경했어요.`, 'goal')
    setNotice('수분 목표를 저장했어요.')
  }

  function markNotificationRead(id: string) {
    setNotifications((current) => current.map((item) => item.id === id ? { ...item, read: true } : item))
  }

  function markAllNotificationsRead() {
    setNotifications((current) => current.map((item) => ({ ...item, read: true })))
  }

  function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = profileDraft.trim()
    if (!name) return
    setProfileName(name)
    setIsProfileModalOpen(false)
    setNotice('프로필 이름을 저장했어요.')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" aria-label="KB헬스케어 홈"><span className="brand-mark">KB</span><span>KB헬스케어<span className="brand-en">HEALTHCARE</span></span></a>
        <div className="side-label">KB HEALTH</div>
        <nav aria-label="주 메뉴">
          {menu.map((item, index) => <button key={item} className={`nav-item ${active === item ? 'selected' : ''}`} onClick={() => setActive(item)}>
            <span className="nav-icon">{['⌂', '▤', '↗', '✳'][index]}</span>{item}{item === '건강정보' && <span className="nav-arrow">↗</span>}
          </button>)}
        </nav>
        <div className="side-bottom"><div className="help-card"><div className="help-icon">♡</div><strong>건강한 습관을<br/>함께 만들어가요</strong><span>매일 조금씩, 건강자산을 쌓아요</span><button onClick={() => setNotice('건강 가이드 페이지를 준비 중이에요.')}>건강 가이드 보기 <span>→</span></button></div><div className="side-footer">© 2026 KB HEALTHCARE</div></div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div className="breadcrumb">마이페이지 <span>/</span> <b>{active}</b></div><div className="top-actions">
          <button className={`icon-button notification-trigger ${isNotificationsOpen ? 'is-open' : ''}`} aria-label={`알림, 읽지 않은 ${unreadNotificationCount}건`} aria-expanded={isNotificationsOpen} onClick={() => setIsNotificationsOpen((open) => !open)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>{unreadNotificationCount > 0 && <span className="notification-count">{unreadNotificationCount}</span>}</button>
          {isNotificationsOpen && <section className="notification-popover" aria-label="알림 센터">
            <div className="notification-heading"><div><h2>알림</h2><span>{unreadNotificationCount > 0 ? `읽지 않은 알림 ${unreadNotificationCount}개` : '모든 알림을 확인했어요'}</span></div><div className="notification-heading-actions"><button className="notification-settings-trigger" aria-label="알림 설정" aria-expanded={isNotificationSettingsOpen} onClick={() => setIsNotificationSettingsOpen((open) => !open)}>⚙</button><button onClick={markAllNotificationsRead} disabled={unreadNotificationCount === 0}>모두 읽음</button></div></div>
            {isNotificationSettingsOpen && <div className="notification-settings"><div><span><b>목표 달성 알림</b><small>걸음 수·활동·수분 목표 달성</small></span><button className={`notification-setting-toggle ${notificationSettings.goals ? 'enabled' : ''}`} role="switch" aria-checked={notificationSettings.goals} aria-label="목표 달성 알림" onClick={() => setNotificationSettings((current) => ({ ...current, goals: !current.goals }))}><i /></button></div><div><span><b>기록 완료 알림</b><small>건강·식사·수면 활동 저장</small></span><button className={`notification-setting-toggle ${notificationSettings.records ? 'enabled' : ''}`} role="switch" aria-checked={notificationSettings.records} aria-label="기록 완료 알림" onClick={() => setNotificationSettings((current) => ({ ...current, records: !current.records }))}><i /></button></div></div>}
            <div className="notification-filters" role="group" aria-label="알림 종류 필터">{(['전체', '목표', '기록'] as const).map((filter) => <button key={filter} className={notificationFilter === filter ? 'active' : ''} onClick={() => setNotificationFilter(filter)}>{filter === '목표' ? '목표 달성' : filter === '기록' ? '기록 완료' : filter}</button>)}</div>
            <div className="notification-list">{visibleNotifications.length ? visibleNotifications.map((item) => <article className={`notification-item ${item.read ? '' : 'unread'}`} key={item.id}><span className={`notification-icon ${item.kind}`}>{item.kind === 'water' ? '⌁' : item.kind === 'health' || item.kind === 'record' ? '♡' : item.kind === 'goal' ? '✦' : '↗'}</span><button className="notification-copy" onClick={() => markNotificationRead(item.id)}><b>{item.title}</b><span>{item.message}</span><small>{item.time}</small></button><button className="notification-remove" aria-label={`${item.title} 삭제`} onClick={() => setNotifications((current) => current.filter((notification) => notification.id !== item.id))}>×</button></article>) : <div className="notification-empty"><span>♧</span><b>{notifications.length ? '이 분류의 알림이 없어요' : '새 알림이 없어요'}</b><p>{notifications.length ? '다른 분류를 선택해보세요.' : '새로운 안내가 있으면 여기에 표시됩니다.'}</p></div>}</div><button className="notification-clear" onClick={() => setNotifications([])} disabled={notifications.length === 0}>알림 모두 삭제</button>
          </section>}
          <button className="profile" onClick={() => { setProfileDraft(profileName); setIsProfileModalOpen(true) }} aria-label="프로필 설정"><span className="avatar">{profileName.slice(0, 1)}</span><span>{profileName} 님</span><span className="chevron">⌄</span></button></div></header>
        {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice('')} aria-label="닫기">×</button></div>}
        {isActivityModalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsActivityModalOpen(false) }}><section className="record-modal" role="dialog" aria-modal="true" aria-labelledby="activity-modal-title"><div className="modal-heading"><div><span className="modal-eyebrow">MY ACTIVITY</span><h2 id="activity-modal-title">활동 기록 추가</h2></div><button className="modal-close" onClick={() => setIsActivityModalOpen(false)} aria-label="닫기">×</button></div><p className="modal-description">오늘의 움직임을 기록하고 활동 목표를 확인해보세요.</p><form onSubmit={handleAddActivity}><label className="form-field">활동 종류<select value={activityForm.name} onChange={(event) => setActivityForm({ ...activityForm, name: event.target.value })}><option>걷기</option><option>러닝</option><option>자전거</option><option>근력 운동</option><option>요가·스트레칭</option><option>기타</option></select></label><label className="form-field">활동 시간 <span className="goal-unit">분</span><input autoFocus required type="number" min="1" max="300" step="1" value={activityForm.minutes} onChange={(event) => setActivityForm({ ...activityForm, minutes: event.target.value })} /></label><p className="goal-hint">1~300분 사이로 기록할 수 있어요.</p><label className="form-field">날짜<input type="date" required value={activityForm.date} onChange={(event) => setActivityForm({ ...activityForm, date: event.target.value })} /></label><div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setIsActivityModalOpen(false)}>취소</button><button type="submit" className="save-button">활동 저장</button></div></form></section></div>}
        {isSleepModalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsSleepModalOpen(false) }}><section className="record-modal sleep-modal" role="dialog" aria-modal="true" aria-labelledby="sleep-modal-title"><div className="modal-heading"><div><span className="modal-eyebrow">MY SLEEP</span><h2 id="sleep-modal-title">수면 기록</h2></div><button className="modal-close" onClick={() => setIsSleepModalOpen(false)} aria-label="닫기">×</button></div><p className="modal-description">잠든 시간과 일어난 시간을 기록해보세요.</p><form onSubmit={handleSaveSleep}><label className="form-field">기상 날짜<input required type="date" value={sleepForm.date} onChange={(event) => setSleepForm({ ...sleepForm, date: event.target.value })} /></label><div className="sleep-time-fields"><label className="form-field">취침 시간<input required type="time" value={sleepForm.bedtime} onChange={(event) => setSleepForm({ ...sleepForm, bedtime: event.target.value })} /></label><label className="form-field">기상 시간<input required type="time" value={sleepForm.wakeTime} onChange={(event) => setSleepForm({ ...sleepForm, wakeTime: event.target.value })} /></label></div><div className="sleep-preview"><span>기록될 수면 시간</span><strong>{Math.floor(getSleepMinutes(sleepForm.bedtime, sleepForm.wakeTime) / 60)}시간 {getSleepMinutes(sleepForm.bedtime, sleepForm.wakeTime) % 60}분</strong></div><p className="goal-hint">날짜별로 한 건의 기록을 저장해요. 같은 날짜의 기록은 새 값으로 바뀝니다.</p><div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setIsSleepModalOpen(false)}>닫기</button><button type="submit" className="save-button">수면 저장</button></div></form><div className="sleep-history"><b>최근 기록</b>{sortedSleepEntries.slice(0, 3).map((entry) => <div className="sleep-history-row" key={entry.id}><span>{entry.date}</span><strong>{Math.floor(entry.minutes / 60)}시간 {entry.minutes % 60}분</strong><button aria-label={`${entry.date} 수면 기록 삭제`} onClick={() => deleteSleep(entry.id)}>삭제</button></div>)}</div></section></div>}
        {isStepsModalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsStepsModalOpen(false) }}><section className="record-modal steps-modal" role="dialog" aria-modal="true" aria-labelledby="steps-modal-title"><div className="modal-heading"><div><span className="modal-eyebrow">MY STEPS</span><h2 id="steps-modal-title">걸음 수 기록</h2></div><button className="modal-close" onClick={() => setIsStepsModalOpen(false)} aria-label="닫기">×</button></div><p className="modal-description">기기에서 확인한 하루 걸음 수를 입력해보세요.</p><form onSubmit={handleSaveSteps}><label className="form-field">날짜<input required type="date" value={stepsForm.date} onChange={(event) => setStepsForm({ ...stepsForm, date: event.target.value })} /></label><label className="form-field">걸음 수<input autoFocus required type="number" min="0" max="50000" step="1" value={stepsForm.steps} onChange={(event) => setStepsForm({ ...stepsForm, steps: event.target.value })} /><span className="measurement-unit">0~50,000걸음</span></label><p className="goal-hint">날짜별 기록은 한 건만 저장되며, 다시 저장하면 최신 값으로 바뀝니다.</p><div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setIsStepsModalOpen(false)}>닫기</button><button type="submit" className="save-button">걸음 수 저장</button></div></form><div className="sleep-history"><b>최근 기록</b>{sortedStepEntries.slice(0, 3).map((entry) => <div className="sleep-history-row" key={entry.id}><span>{entry.date}</span><strong>{entry.steps.toLocaleString('ko-KR')}걸음</strong><button aria-label={`${entry.date} 걸음 수 기록 삭제`} onClick={() => deleteSteps(entry.id)}>삭제</button></div>)}</div></section></div>}
        {isWaterGoalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsWaterGoalOpen(false) }}><section className="record-modal" role="dialog" aria-modal="true" aria-labelledby="water-goal-title"><div className="modal-heading"><div><span className="modal-eyebrow">MY HYDRATION</span><h2 id="water-goal-title">하루 수분 목표</h2></div><button className="modal-close" onClick={() => setIsWaterGoalOpen(false)} aria-label="닫기">×</button></div><p className="modal-description">나에게 맞는 하루 목표를 설정해보세요.</p><form onSubmit={handleSaveWaterGoal}><label className="form-field">하루 목표 <span className="goal-unit">ml</span><input autoFocus required type="number" min="500" max="5000" step="100" value={waterGoalDraft} onChange={(event) => setWaterGoalDraft(event.target.value)} /></label><p className="goal-hint">500~5,000ml 사이로 100ml 단위로 설정할 수 있어요.</p><div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setIsWaterGoalOpen(false)}>취소</button><button type="submit" className="save-button">목표 저장</button></div></form></section></div>}
        {isProfileModalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsProfileModalOpen(false) }}><section className="record-modal" role="dialog" aria-modal="true" aria-labelledby="profile-modal-title"><div className="modal-heading"><div><span className="modal-eyebrow">MY PROFILE</span><h2 id="profile-modal-title">프로필 설정</h2></div><button className="modal-close" onClick={() => setIsProfileModalOpen(false)} aria-label="닫기">×</button></div><p className="modal-description">대시보드에서 사용할 이름을 설정해보세요.</p><form onSubmit={handleSaveProfile}><label className="form-field">이름<input autoFocus required minLength={1} maxLength={20} value={profileDraft} onChange={(event) => setProfileDraft(event.target.value)} placeholder="이름을 입력하세요" /></label><p className="goal-hint">이 이름은 이 브라우저에 저장됩니다.</p><div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setIsProfileModalOpen(false)}>취소</button><button type="submit" className="save-button">저장</button></div></form></section></div>}
        {isRecordModalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsRecordModalOpen(false) }}>
          <section className="record-modal" role="dialog" aria-modal="true" aria-labelledby="record-modal-title">
            <div className="modal-heading"><div><span className="modal-eyebrow">MY HEALTH</span><h2 id="record-modal-title">{editingRecordId ? '건강 기록 수정' : '건강 기록 추가'}</h2></div><button className="modal-close" onClick={() => { setIsRecordModalOpen(false); setEditingRecordId(null) }} aria-label="닫기">×</button></div>
            <p className="modal-description">건강 변화를 기록하고 나만의 건강 이력을 관리해보세요.</p>
            <form onSubmit={handleAddRecord}>
              <label className="form-field">기록 종류<select value={recordForm.category} onChange={(event) => setRecordForm({ ...recordForm, category: event.target.value as HealthRecord['category'] })}><option value="검진">건강검진</option><option value="측정">건강 측정</option><option value="식사">식사</option><option value="기타">기타</option></select></label>
              {editingRecordId && <><label className="form-field">기록 제목<input autoFocus required maxLength={40} value={recordForm.title} onChange={(event) => setRecordForm({ ...recordForm, title: event.target.value })} /></label><label className="form-field">날짜<input type="date" required value={recordForm.date} onChange={(event) => setRecordForm({ ...recordForm, date: event.target.value })} /></label><label className="form-field">상세 내용 <span className="optional-label">선택</span><textarea rows={3} maxLength={160} value={recordForm.details} onChange={(event) => setRecordForm({ ...recordForm, details: event.target.value })} /></label></>}
              {!editingRecordId && <>
              {recordForm.category === '측정' ? <>
                <label className="form-field">측정 항목<select value={recordForm.measurementType} onChange={(event) => setRecordForm({ ...recordForm, measurementType: event.target.value as typeof recordForm.measurementType })}><option value="혈압">혈압</option><option value="체중">체중</option><option value="혈당">혈당</option></select></label>
                {recordForm.measurementType === '혈압' && <div className="measurement-fields"><label className="form-field">수축기 혈압<input autoFocus required type="number" min="40" max="250" placeholder="예: 120" value={recordForm.systolic} onChange={(event) => setRecordForm({ ...recordForm, systolic: event.target.value })} /><span className="measurement-unit">mmHg</span></label><label className="form-field">이완기 혈압<input required type="number" min="20" max="150" placeholder="예: 80" value={recordForm.diastolic} onChange={(event) => setRecordForm({ ...recordForm, diastolic: event.target.value })} /><span className="measurement-unit">mmHg</span></label></div>}
                {recordForm.measurementType === '체중' && <label className="form-field">체중<input autoFocus required type="number" min="1" max="300" step="0.1" placeholder="예: 65.5" value={recordForm.weight} onChange={(event) => setRecordForm({ ...recordForm, weight: event.target.value })} /><span className="measurement-unit">kg</span></label>}
                {recordForm.measurementType === '혈당' && <label className="form-field">혈당<input autoFocus required type="number" min="20" max="600" placeholder="예: 95" value={recordForm.bloodSugar} onChange={(event) => setRecordForm({ ...recordForm, bloodSugar: event.target.value })} /><span className="measurement-unit">mg/dL</span></label>}
                <p className="goal-hint">수치는 측정한 기기나 의료진의 안내에 따라 기록해주세요.</p>
              </> : recordForm.category === '식사' ? <>
                <label className="form-field">식사 구분<select value={recordForm.mealType} onChange={(event) => setRecordForm({ ...recordForm, mealType: event.target.value as typeof recordForm.mealType })}><option>아침</option><option>점심</option><option>저녁</option><option>간식</option></select></label>
                <label className="form-field">메뉴<input autoFocus required maxLength={60} placeholder="예: 현미밥, 된장국, 생선구이" value={recordForm.mealName} onChange={(event) => setRecordForm({ ...recordForm, mealName: event.target.value })} /></label>
                <label className="form-field">열량 <span className="optional-label">선택 · kcal</span><input type="number" min="0" max="5000" step="1" placeholder="예: 520" value={recordForm.calories} onChange={(event) => setRecordForm({ ...recordForm, calories: event.target.value })} /></label>
                <label className="form-field">메모 <span className="optional-label">선택</span><textarea rows={2} maxLength={120} placeholder="식사와 함께 기억할 내용을 적어주세요." value={recordForm.details} onChange={(event) => setRecordForm({ ...recordForm, details: event.target.value })} /></label>
              </> : <label className="form-field">기록 제목<input autoFocus required maxLength={40} placeholder="예: 건강검진 결과" value={recordForm.title} onChange={(event) => setRecordForm({ ...recordForm, title: event.target.value })} /></label>}
              <label className="form-field">날짜<input type="date" required value={recordForm.date} onChange={(event) => setRecordForm({ ...recordForm, date: event.target.value })} /></label>
              {recordForm.category !== '측정' && recordForm.category !== '식사' && <label className="form-field">상세 내용 <span className="optional-label">선택</span><textarea rows={3} maxLength={160} placeholder="수치나 기억해둘 내용을 적어주세요." value={recordForm.details} onChange={(event) => setRecordForm({ ...recordForm, details: event.target.value })} /></label>}
              </>}
              <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => { setIsRecordModalOpen(false); setEditingRecordId(null) }}>취소</button><button type="submit" className="save-button">{editingRecordId ? '수정 저장' : '기록 저장'}</button></div>
            </form>
          </section>
        </div>}
        {editingGoal && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditingGoal(null) }}>
          <section className="record-modal goal-modal" role="dialog" aria-modal="true" aria-labelledby="goal-modal-title">
            <div className="modal-heading"><div><span className="modal-eyebrow">MY ACTIVITY</span><h2 id="goal-modal-title">{editingGoal === 'steps' ? '걸음 수 목표' : '활동 시간 목표'} 설정</h2></div><button className="modal-close" onClick={() => setEditingGoal(null)} aria-label="닫기">×</button></div>
            <p className="modal-description">나의 생활 패턴에 맞는 하루 목표를 정해보세요.</p>
            <form onSubmit={handleSaveGoal}>
              <label className="form-field">하루 목표 <span className="goal-unit">{editingGoal === 'steps' ? '걸음' : '분'}</span><input autoFocus required type="number" min={editingGoal === 'steps' ? 500 : 5} max={editingGoal === 'steps' ? 50000 : 300} step="1" value={goalDraft} onChange={(event) => setGoalDraft(event.target.value)} /></label>
              <p className="goal-hint">{editingGoal === 'steps' ? '500~50,000걸음 사이로 설정할 수 있어요.' : '5~300분 사이로 설정할 수 있어요.'}</p>
              <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setEditingGoal(null)}>취소</button><button type="submit" className="save-button">목표 저장</button></div>
            </form>
          </section>
        </div>}
        {active === '건강정보' ? <div className="page-wrap health-info-page">
          <section className="records-title"><div><div className="eyebrow">KB HEALTH GUIDE</div><h1>건강정보</h1><p>일상에서 참고할 수 있는 건강 습관 정보를 살펴보세요.</p></div></section>
          <section className="health-info-banner"><div><span>DAILY HEALTH TIP</span><h2>나에게 맞는 건강 습관을<br/>하나씩 시작해보세요</h2><p>공식 보건 자료를 바탕으로 정리한 생활 건강 정보예요.</p></div><div className="health-info-banner-icon" aria-hidden="true">✳</div></section>
          <section className="records-toolbar health-info-toolbar"><div className="record-filters">{['전체', '활동', '수면'].map((filter) => <button key={filter} className={healthFilter === filter ? 'active' : ''} onClick={() => setHealthFilter(filter)}>{filter === '전체' ? '전체 정보' : filter}</button>)}</div><label className="record-search"><span>⌕</span><input aria-label="건강정보 검색" placeholder="건강정보 검색" value={healthSearch} onChange={(event) => setHealthSearch(event.target.value)} /></label></section>
          <section className="health-article-grid">{visibleArticles.map((article) => <article className={`health-article-card ${openArticleId === article.id ? 'expanded' : ''}`} key={article.id}><div className={`health-article-art art-${article.category === '활동' ? 'move' : 'sleep'}`} aria-hidden="true"><span>{article.category === '활동' ? '↗' : '◷'}</span><i/><i/><i/></div><div className="health-article-body"><div className="health-article-meta"><span>{article.category}</span><small>{article.tag}</small></div><h2>{article.title}</h2><p>{article.summary}</p>{openArticleId === article.id && <div className="health-article-detail"><p>{article.content}</p><a href={article.url} target="_blank" rel="noreferrer">출처: {article.source} ↗</a></div>}<button className="health-article-link" onClick={() => setOpenArticleId(openArticleId === article.id ? null : article.id)}>{openArticleId === article.id ? '접기' : '자세히 보기'} <span>{openArticleId === article.id ? '↑' : '→'}</span></button></div></article>)}</section>
          {!visibleArticles.length && <div className="records-empty health-info-empty"><span>⌕</span><b>검색 결과가 없어요</b><p>다른 검색어를 입력해보세요.</p></div>}
          <p className="health-info-disclaimer">이 정보는 일반적인 건강 안내이며 개인별 진단이나 치료를 대신하지 않습니다. 건강 상태와 활동 수준에 맞는 조언은 의료 전문가와 상담하세요.</p>
        </div> : active === '활동관리' ? <div className="page-wrap activity-page">
          <section className="records-title"><div><div className="eyebrow">MY ACTIVITY</div><h1>활동관리</h1><p>매일의 움직임을 기록하고 목표까지의 과정을 확인해보세요.</p></div><button className="save-button records-add" onClick={() => setIsActivityModalOpen(true)}>＋ 활동 기록</button></section>
          <section className="activity-summary-grid"><article className="activity-summary-card"><span>선택일 활동 시간</span><strong>{selectedMinutes}<small>분</small></strong><div className="progress-track"><div className="progress-fill peach-fill" style={{ width: `${activityProgress}%` }} /></div><p><span>목표 {goals.activityMinutes}분</span><b>{activityProgress}%</b></p></article><article className="activity-summary-card"><span>선택일 포함 7일 활동 시간</span><strong>{weekActivity.reduce((total, item) => total + item.minutes, 0)}<small>분</small></strong><p className="activity-summary-note">선택한 날짜 기준 최근 7일</p></article><button className="activity-summary-card goal-shortcut" onClick={() => openGoalEditor('activityMinutes')}><span>하루 활동 목표</span><strong>{goals.activityMinutes}<small>분</small></strong><p className="activity-summary-note">목표 변경 <span>→</span></p></button></section>
          <section className="activity-content-grid"><article className="panel activity-week-panel"><div className="panel-heading"><div><h2>주간 활동 시간</h2><p>선택한 날짜 기준 최근 7일의 기록이에요.</p></div><span className="activity-unit-label">분</span></div><div className="activity-week-bars">{weekActivity.map((item) => <div className="activity-week-column" key={item.key}><b>{item.minutes || ''}</b><div className="activity-week-track"><i style={{ height: `${item.minutes ? Math.max(5, item.minutes / maxWeekMinutes * 100) : 0}%` }} /></div><span className={item.key === selectedDate ? 'today' : ''}>{item.day}</span></div>)}</div></article><article className="panel activity-goal-panel"><div className="panel-heading"><div><h2>활동 목표</h2><p>나에게 맞는 하루 목표를 설정해보세요.</p></div><button className="more-link" onClick={() => openGoalEditor('activityMinutes')}>수정</button></div><div className="activity-goal-value">{selectedMinutes}<span> / {goals.activityMinutes}분</span></div><div className="progress-track"><div className="progress-fill peach-fill" style={{ width: `${activityProgress}%` }} /></div><p className="goal-hint">{activityProgress >= 100 ? '선택한 날짜에 목표를 달성했어요.' : `${Math.max(0, goals.activityMinutes - selectedMinutes)}분 더 움직이면 선택일 목표를 달성해요.`}</p></article></section>
          <section className="activity-log-panel panel"><div className="panel-heading"><div><h2>활동 기록</h2><p>저장한 활동을 날짜순으로 확인해보세요.</p></div><span className="activity-unit-label">{sortedActivities.length}건</span></div>{sortedActivities.length ? <div className="activity-log-list">{sortedActivities.map((entry) => <article className="activity-log-row" key={entry.id}><span className="activity-log-icon">↗</span><div><b>{entry.name}</b><time>{entry.date}</time></div><strong>{entry.minutes}<small>분</small></strong><button aria-label={`${entry.name} 기록 삭제`} onClick={() => deleteActivity(entry.id)}>삭제</button></article>)}</div> : <div className="records-empty"><span>↗</span><b>아직 활동 기록이 없어요</b><p>활동 기록을 추가해 오늘의 움직임을 남겨보세요.</p></div>}</section>
        </div> : active === '건강기록' ? <div className="page-wrap records-page">
          <section className="records-title"><div><div className="eyebrow">MY HEALTH</div><h1>건강 기록</h1><p>기록을 모아보고 나의 건강 변화를 확인해보세요.</p></div><button className="save-button records-add" onClick={() => { setEditingRecordId(null); setRecordForm({ category: '검진', title: '', details: '', date: getToday(), measurementType: '혈압', systolic: '', diastolic: '', weight: '', bloodSugar: '', mealType: '아침', mealName: '', calories: '' }); setIsRecordModalOpen(true) }}>＋ 기록 추가</button></section>
          <section className="meal-summary"><div><span>MEAL LOG · {selectedDateLabel}</span><h2>오늘 식사 기록</h2><p>입력한 메뉴와 열량을 한눈에 확인해보세요.</p></div><div className="meal-summary-stat"><b>{selectedMeals.length}</b><span>끼니</span></div><div className="meal-summary-stat"><b>{selectedMealCalories.toLocaleString('ko-KR')}</b><span>입력한 kcal</span></div><button className="meal-summary-add" onClick={openMealForm}>＋ 식사 기록</button></section>
          <section className="measurement-trend-panel"><div className="measurement-trend-header"><div><span className="modal-eyebrow">HEALTH MEASUREMENTS</span><h2>건강 측정 추이</h2><p>저장한 측정 수치를 날짜순으로 비교해보세요.</p></div><button className="measurement-add-button" onClick={openMeasurementForm}>＋ 측정 기록</button></div><div className="measurement-trend-controls">{(['혈압', '체중', '혈당'] as MeasurementKind[]).map((kind) => <button key={kind} className={selectedMeasurement === kind ? 'active' : ''} onClick={() => setSelectedMeasurement(kind)}>{kind}</button>)}</div>{measurementLatest ? <div className="measurement-trend-content"><div className="measurement-latest"><span>최근 기록 · {measurementLatest.record.date}</span><strong>{measurementLatest.values[0]}{selectedMeasurement === '혈압' ? <small> / {measurementLatest.values[1]}</small> : null}<small> {measurementUnit}</small></strong><span>{measurementPoints.length}건의 기록</span></div><div className="measurement-chart-wrap"><div className="measurement-chart-legend"><span>{selectedMeasurement === '혈압' ? '수축기 혈압' : selectedMeasurement}</span><small>최근 {measurementPoints.length}회</small></div><svg className="measurement-chart" viewBox="0 0 600 190" role="img" aria-label={`${selectedMeasurement} 최근 측정 추이`}><line x1="35" y1="45" x2="565" y2="45"/><line x1="35" y1="95" x2="565" y2="95"/><line x1="35" y1="145" x2="565" y2="145"/>{chartPoints.length > 1 && <polyline points={measurementPath} />}{chartPoints.map((point) => <g key={point.record.id}><circle cx={point.x} cy={point.y} r="5"/><text x={point.x} y="174" textAnchor="middle">{point.record.date.slice(5).replace('-', '.')}</text><title>{`${point.record.date}: ${point.values.join(' / ')} ${measurementUnit}`}</title></g>)}</svg><p className="measurement-chart-note">그래프는 기록된 값의 흐름을 보여줍니다. 수치 해석과 건강 상담은 의료 전문가에게 문의하세요.</p></div></div> : <div className="measurement-empty"><span>⌁</span><b>{selectedMeasurement} 기록이 아직 없어요</b><p>수치를 기록하면 날짜별 변화를 그래프로 확인할 수 있어요.</p><button onClick={openMeasurementForm}>측정 기록 추가하기</button></div>}</section>
          <section className="records-toolbar"><div className="record-filters">{['전체', '검진', '측정', '식사', '기타'].map((filter) => <button key={filter} className={recordFilter === filter ? 'active' : ''} onClick={() => setRecordFilter(filter)}>{filter === '검진' ? '건강검진' : filter === '측정' ? '건강 측정' : filter}</button>)}</div><label className="record-search"><span>⌕</span><input aria-label="건강 기록 검색" placeholder="기록 검색" value={recordSearch} onChange={(event) => setRecordSearch(event.target.value)} /></label></section>
          <section className="records-summary"><b>{visibleRecords.length}</b>개의 기록</section>
          <section className="records-table" aria-label="건강 기록 목록">{visibleRecords.length ? visibleRecords.map((record) => <article className="records-item" key={record.id}><span className={`record-icon ${record.category === '검진' ? 'check' : record.category === '측정' ? 'heart' : record.category === '식사' ? 'meal' : 'other'}`}>{record.category === '검진' ? '✓' : record.category === '측정' ? '♡' : record.category === '식사' ? '⌁' : '＋'}</span><div className="records-item-copy"><div><span className="record-category">{record.category === '검진' ? '건강검진' : record.category === '측정' ? '건강 측정' : record.category}</span><time>{record.date}</time></div><h2>{record.title}</h2><p>{record.details}</p></div><div className="record-item-actions"><button onClick={() => editRecord(record)}>수정</button><button onClick={() => deleteRecord(record.id)}>삭제</button></div></article>) : <div className="records-empty"><span>▤</span><b>조건에 맞는 기록이 없어요</b><p>검색어나 기록 종류를 바꿔보세요.</p></div>}</section>
        </div> : <div className="page-wrap">
          <section className="welcome-row"><div><div className="eyebrow">{selectedDateLabel}</div><h1>안녕하세요, {profileName}님 <span className="wave">✦</span></h1><p>오늘도 나를 위한 건강한 하루를 시작해볼까요?</p></div><div className="date-picker-wrap"><button className="date-button" aria-expanded={isDatePickerOpen} onClick={() => setIsDatePickerOpen((open) => !open)}>▦ <span>{selectedDate === today ? '이번 주' : `${selectedDate.slice(5).replace('-', '.')} (${dateOptions.find((item) => item.key === selectedDate)?.day})`}</span>⌄</button>{isDatePickerOpen && <div className="date-picker-menu" role="listbox" aria-label="날짜 선택"><b>최근 7일</b>{dateOptions.map((option) => <button key={option.key} role="option" aria-selected={selectedDate === option.key} className={selectedDate === option.key ? 'selected' : ''} onClick={() => { setSelectedDate(option.key); setIsDatePickerOpen(false) }}><span>{option.key === today ? '오늘' : `${option.key.slice(5).replace('-', '.')} (${option.day})`}</span><i>{option.key === selectedDate ? '✓' : ''}</i></button>)}</div>}</div></section>

          <section className="hero-card"><div className="hero-copy"><span className="hero-tag"><span className="spark">✦</span> 오늘의 건강 리포트</span><h2>꾸준함이 건강을 만들어요</h2><p>이번 주 목표의 <b>72%</b>를 달성했어요.<br/>오늘도 가볍게 움직여 볼까요?</p><button className="hero-cta" onClick={() => setActive('활동관리')}>내 활동 확인하기 <span>→</span></button></div><div className="hero-art" aria-hidden="true"><div className="sun"/><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="person"><span className="head"/><span className="body"/><span className="arm"/></div><div className="plant plant-one">✳</div><div className="plant plant-two">✳</div><div className="art-caption">SMALL STEPS,<br/>HEALTHY DAYS</div></div></section>

          <section className="section-heading"><div><h2>선택일 건강 현황</h2><p>{selectedDateLabel}의 건강 습관을 확인해보세요.</p></div><button className="text-link" onClick={() => setActive('건강기록')}>전체 기록 보기 <span>→</span></button></section>
          <section className="metrics-grid">
            <article className="metric-card"><div className="metric-top"><span className="metric-icon mint">↗</span><span className="metric-label">걸음 수</span><button className="metric-record-button" aria-label="걸음 수 기록" onClick={() => { setStepsForm({ date: selectedDate, steps: String(selectedSteps) }); setIsStepsModalOpen(true) }}>기록</button><button aria-label="걸음 수 목표 설정" onClick={() => openGoalEditor('steps')}>···</button></div><div className="metric-value">{selectedSteps.toLocaleString('ko-KR')}<span> 걸음</span></div><div className="progress-track"><div className="progress-fill mint-fill" style={{width:`${stepProgress}%`}}/></div><div className="metric-foot"><span>목표 {goals.steps.toLocaleString('ko-KR')}걸음</span><b>{stepProgress}%</b></div></article>
            <article className="metric-card"><div className="metric-top"><span className="metric-icon peach">♡</span><span className="metric-label">활동 시간</span><button aria-label="활동 시간 목표 설정" onClick={() => openGoalEditor('activityMinutes')}>···</button></div><div className="metric-value">{selectedMinutes}<span> 분</span></div><div className="progress-track"><div className="progress-fill peach-fill" style={{width:`${activityProgress}%`}}/></div><div className="metric-foot"><span>목표 {goals.activityMinutes}분</span><b>{activityProgress}%</b></div></article>
            <article className="metric-card"><div className="metric-top"><span className="metric-icon lavender">◷</span><span className="metric-label">수면 시간</span><button aria-label="수면 기록 열기" onClick={() => { setSleepForm({ date: selectedDate, bedtime: currentSleep?.bedtime ?? '23:00', wakeTime: currentSleep?.wakeTime ?? '06:30' }); setIsSleepModalOpen(true) }}>···</button></div><div className="metric-value">{sleepHours}<span>시간 </span>{sleepRemainder}<span>분</span></div><div className="metric-foot sleep-foot"><span>{currentSleep ? '수면 기록' : '기록 없음'}</span><b className="positive">{currentSleep?.date ?? '수면 시간을 기록해보세요'}</b></div><div className="sleep-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></article>
            <article className="metric-card water-card"><div className="metric-top"><span className="metric-icon water-icon">⌁</span><span className="metric-label">수분 섭취</span><button aria-label="수분 목표 설정" onClick={() => { setWaterGoalDraft(String(waterGoal)); setIsWaterGoalOpen(true) }}>···</button></div><div className="metric-value">{selectedWater.toLocaleString('ko-KR')}<span> ml</span></div><div className="progress-track"><div className="progress-fill water-fill" style={{ width: `${waterProgress}%` }} /></div><div className="metric-foot"><span>목표 {waterGoal.toLocaleString('ko-KR')}ml</span><b>{waterProgress}%</b></div><div className="water-actions"><button aria-label="200ml 빼기" onClick={() => changeWater(-200)}>− 200</button><button aria-label="200ml 추가" onClick={() => changeWater(200)}>＋ 200ml</button></div></article>
          </section>

          <section className="lower-grid"><article className="panel activity-panel"><div className="panel-heading"><div><h2>주간 활동 추이</h2><p>선택한 날짜 기준 최근 7일 {chartName}예요.</p></div><select className="select-small chart-metric-select" aria-label="주간 그래프 지표 선택" value={chartMetric} onChange={(event) => setChartMetric(event.target.value as typeof chartMetric)}><option value="steps">걸음 수</option><option value="activity">활동 시간</option><option value="water">수분 섭취</option></select></div><div className="chart"><div className="y-labels">{[1, 0.75, 0.5, 0.25].map((fraction) => <span key={fraction}>{Math.round(chartMax * fraction).toLocaleString('ko-KR')}</span>)}</div><div className="chart-body"><div className="grid-lines"><i/><i/><i/><i/></div><div className="bars">{chartEntries.map((item) => <div className="bar-column" key={item.key}><div className={`bar ${item.key === selectedDate ? 'bar-active' : ''}`} style={{height:`${Math.min(100, item.value / chartMax * 100)}%`}}>{item.key === selectedDate && <span className="bar-tip">{item.value.toLocaleString('ko-KR')} {chartUnit}</span>}</div><span className={item.key === selectedDate ? 'day-active' : ''}>{item.day}</span></div>)}</div></div></div></article>
            <article className="panel record-panel"><div className="panel-heading"><div><h2>건강 기록</h2><p>최근 업데이트된 기록이에요.</p></div><button className="more-link" onClick={() => setActive('건강기록')}>더보기 <span>→</span></button></div><div className="record-list">{records.slice(0, 3).map((record) => <div className="record-row" key={record.id}><span className={`record-icon ${record.category === '검진' ? 'check' : record.category === '측정' ? 'heart' : record.category === '식사' ? 'meal' : 'other'}`}>{record.category === '검진' ? '✓' : record.category === '측정' ? '♡' : record.category === '식사' ? '⌁' : '＋'}</span><div><b>{record.title}</b><span>{record.details}</span></div><span className="record-date">{record.date.slice(5).replace('-', '.')}</span></div>)}</div><button className="add-record" onClick={() => setIsRecordModalOpen(true)}><span>＋</span> 건강 기록 추가하기</button></article></section>
          <footer className="page-footer">본 화면은 건강 관리를 위한 예시 서비스입니다. 정확한 진단과 치료는 의료 전문가와 상담해 주세요.</footer>
        </div>}
      </main>
    </div>
  )
}

export default App
