import { useEffect, useRef, useState, type RefObject } from 'react';
import chars from '@/assets/nempo-calendar/karakter-2027.png.asset.json';
import newsPhoto from '@/assets/nempo-calendar/pengumuman-2027.jpg.asset.json';
import landscape from '@/assets/nempo-calendar/garut-landscape.jpg';
import { NempoFooter, NempoHeader } from './KalaMudaRecruitSlide';
import { CALENDAR_HOLIDAYS, CALENDAR_MONTHS, calendarDays, calendarSlideMonth } from './nempo-calendar';
import './NempoCalendarSlide.css';

export function NempoCalendarSlide({ slide, exportRef }: { slide: number; exportRef?: RefObject<HTMLElement | null> }) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setScale(el.clientWidth / 1080));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const month = calendarSlideMonth(slide);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('ncal')) return;
    url.searchParams.set('slide', String(slide));
    window.history.replaceState(null, '', url);
    document.title = `${slide} — ${month ? CALENDAR_MONTHS[month - 1] : 'Kalender'} 2027 · NEMPO`;
  }, [slide, month]);
  const holidays = CALENDAR_HOLIDAYS.filter(h => h.month === month);
  const source = `Sumber: SKB 3 Menteri 2027 · Kemenko PMK${month === 3 || month === 5 ? ' · Hari raya Islam mengikuti keputusan Menag.' : ''}`;
  return <div ref={frame} className="ncal-frame">
    <section ref={exportRef} className={`ncal-root kmt-root ${month ? '' : 'ncal-cover'}`} style={{ transform: `scale(${scale})` }} aria-label={month ? `Kalender ${CALENDAR_MONTHS[month - 1]} 2027` : 'Kalender libur nasional dan cuti bersama 2027'}>
      <NempoHeader badge={month ? `KALENDER 2027 · ${String(month).padStart(2, '0')}` : 'KALENDER 2027'} />
      {month ? <>
        <div className="ncal-heading"><h2>{CALENDAR_MONTHS[month - 1]}</h2><span>2027</span></div>
        <div className="ncal-grid">
          {['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((d, i) => <div key={d} className={`ncal-weekday ${i === 0 ? 'ncal-sunday' : ''}`}>{d}</div>)}
          {calendarDays(month).map((day, i) => {
            const holiday = holidays.find(h => h.day === day);
            return <div key={i} className={`ncal-day ${i % 7 === 0 ? 'ncal-sunday' : ''} ${holiday?.kind === 'national' ? 'ncal-national' : holiday?.kind === 'leave' ? 'ncal-leave' : ''}`}>{day}</div>;
          })}
        </div>
        <div className="ncal-legend"><span><i />Libur nasional</span><span><i />Cuti bersama</span></div>
        <div className="ncal-notes">{holidays.length ? holidays.map(h => <p key={h.day} className={`ncal-note ${h.kind === 'leave' ? 'is-leave' : ''}`}><b>{h.day}</b>{h.label}</p>) : <p className="ncal-empty">Tidak ada libur nasional atau cuti bersama.</p>}</div>
        <p className="ncal-source">{source}</p>
        <img className="ncal-landscape" src={landscape} alt="Ilustrasi lanskap pegunungan dan sawah Garut" width={1536} height={1024} loading="lazy" />
        <p className="ncal-landscape-caption">Dari Garut, untuk rencana serumu.</p>
      </> : <>
        <img className="ncal-cover-art" src={chars.url} alt="Ilustrasi karakter lucu NEMPO berdesakan seperti foto bareng" width={1086} height={1448} />
        <p className="ncal-cover-stats"><b>18</b> Hari libur nasional<i /><b>8</b> Cuti bersama<i /><b>26</b> Total hari libur</p>
        <div className="ncal-cover-print"><img className="ncal-cover-print-photo" src={newsPhoto.url} alt="Para menteri mengumumkan libur nasional dan cuti bersama 2027" width={890} height={400} /><p className="ncal-cover-print-cap">Foto: Kemenko PMK · SKB 3 Menteri 2027</p></div>
        <h2 className="ncal-cover-title"><em>Kalender</em><span>2027</span></h2>
      </>}
      <NempoFooter />
    </section>
  </div>;
}
