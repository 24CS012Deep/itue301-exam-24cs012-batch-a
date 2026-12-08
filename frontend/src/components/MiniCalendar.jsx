import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DAYS_OF_WEEK = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const toIsoDate = (year, month, day) => {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
};

const MiniCalendar = ({ selectedDate, onSelectDate, highlightedDates = [], disablePast = false }) => {
  const initial = selectedDate ? new Date(`${selectedDate}T00:00:00`) : new Date();
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  const todayIso = new Date().toISOString().slice(0, 10);
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const handlePrev = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNext = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const cells = [];
  for (let i = 0; i < firstDayOfMonth; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(day);
  }

  return (
    <div className="mini-cal">
      <div className="mini-cal-header">
        <button type="button" className="icon-btn" onClick={handlePrev} aria-label="Previous month">
          <ChevronLeft size={16} />
        </button>
        <span style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-main)' }}>
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <button type="button" className="icon-btn" onClick={handleNext} aria-label="Next month">
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="mini-cal-grid">
        {DAYS_OF_WEEK.map((d) => (
          <div key={d} className="mini-cal-weekday">
            {d}
          </div>
        ))}

        {cells.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} />;
          const iso = toIsoDate(viewYear, viewMonth, day);
          const isSelected = selectedDate === iso;
          const isToday = todayIso === iso;
          const isPast = disablePast && iso < todayIso;
          const hasEvent = highlightedDates.includes(iso);

          return (
            <button
              key={iso}
              type="button"
              disabled={isPast}
              onClick={() => onSelectDate && onSelectDate(iso)}
              className={`mini-cal-day ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
            >
              <span>{day}</span>
              {hasEvent && <span className="mini-cal-dot" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MiniCalendar;
