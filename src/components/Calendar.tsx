import { holidayName } from '../holidays'
import { WEEKDAYS, addDays, addMonths, fromKey, monthGrid, monthLabel, todayKey, weekOf } from '../date'
import { CheckMarkIcon, ChevronLeftIcon, ChevronRightIcon } from './Icons'

export interface DayStat {
  total: number
  left: number
}

interface Props {
  selected: string
  onSelect: (key: string) => void
  mode: 'week' | 'month'
  onModeChange: (mode: 'week' | 'month') => void
  stats: Map<string, DayStat>
}

export default function Calendar({ selected, onSelect, mode, onModeChange, stats }: Props) {
  const today = todayKey()
  const days = mode === 'week' ? weekOf(selected) : monthGrid(selected)
  const month = fromKey(selected).getMonth()
  // Month view: next → 1st of next month, prev → last day of previous month.
  const step = (dir: -1 | 1) => {
    if (mode === 'week') return onSelect(addDays(selected, dir * 7))
    const first = selected.slice(0, 8) + '01'
    onSelect(dir === 1 ? addMonths(first, 1) : addDays(first, -1))
  }

  return (
    <section className="calendar">
      <div className="cal-head">
        <button className="icon-btn" onClick={() => step(-1)} aria-label="이전">
          <ChevronLeftIcon />
        </button>
        <span className="cal-title">{monthLabel(selected)}</span>
        <button className="icon-btn" onClick={() => step(1)} aria-label="다음">
          <ChevronRightIcon />
        </button>
        <span className="cal-tools">
          {selected !== today && (
            <button className="pill" onClick={() => onSelect(today)}>오늘</button>
          )}
          <span className="mode-seg" role="group" aria-label="보기">
            <button className={mode === 'week' ? 'on' : ''} onClick={() => onModeChange('week')} aria-pressed={mode === 'week'}>주</button>
            <button className={mode === 'month' ? 'on' : ''} onClick={() => onModeChange('month')} aria-pressed={mode === 'month'}>월</button>
          </span>
        </span>
      </div>
      <div className="cal-grid">
        {WEEKDAYS.map((w, i) => (
          <div key={w} className={`cal-wd ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}`}>{w}</div>
        ))}
        {days.map((key) => {
          const s = stats.get(key)
          const d = fromKey(key)
          const outside = mode === 'month' && d.getMonth() !== month
          const holiday = holidayName(key)
          const dayColor = holiday || d.getDay() === 0 ? 'red' : d.getDay() === 6 ? 'blue' : ''
          const cls = ['cal-day', outside && 'outside', key === selected && 'selected', key === today && 'today', dayColor]
            .filter(Boolean)
            .join(' ')
          return (
            <button key={key} className={cls} onClick={() => onSelect(key)} aria-label={holiday ? `${key} ${holiday}` : key} title={holiday}>
              {/* Remaining (not done) count; a check once everything is done. */}
              <span className={`mark ${s?.total ? (s.left ? 'has-left' : 'all-done') : ''}`}>
                {s?.total ? (s.left ? s.left : <CheckMarkIcon />) : ''}
              </span>
              <span className="num">{d.getDate()}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
