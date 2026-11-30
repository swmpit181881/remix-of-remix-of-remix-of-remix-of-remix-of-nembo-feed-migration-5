import { useEffect, useRef, useState, type RefObject } from 'react';
import newsPhoto from '@/assets/nempo-calendar/pengumuman-2027.jpg.asset.json';
import landscape from '@/assets/nempo-calendar/garut-landscape.jpg';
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
  return <div ref={frame} className="ncal-frame">
    <section ref={exportRef} className={`ncal-root ${month ? '' : 'ncal-cover'}`} style={{ transform: `scale(${scale})` }} aria-label={month ? `Kalender ${CALENDAR_MONTHS[month - 1]} 2027` : 'Kalender libur nasional dan cuti bersama 2027'}>
      <header className="ncal-header">
        <div className="ncal-brand"><img src="/nempo-feed/assets/nempo-new.webp" alt="NEMPO" width={62} height={62} /><div><b>NEMPO.ID</b><small>× Kala Muda</small></div></div>
        <span className="ncal-edition">KALENDER 2027 · {month ? String(month).padStart(2, '0') : 'INDONESIA'}</span>
      </header>
      {month ? <>
        <div className="ncal-heading"><h2>{CALENDAR_MONTHS[month - 1]}</h2><span>2027</span></div>
        <div className="ncal-grid">
          {['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((d,i) => <div key={d} className={`ncal-weekday ${i === 0 ? 'ncal-sunday' : ''}`}>{d}</div>)}
          {calendarDays(month).map((day,i) => {
            const holiday = holidays.find(h => h.day === day);
            return <div key={i} className={`ncal-day ${i % 7 === 0 ? 'ncal-sunday' : ''} ${holiday?.kind === 'national' ? 'ncal-national' : holiday?.kind === 'leave' ? 'ncal-leave' : ''}`}>{day}</div>;
          })}
        </div>
        <div className="ncal-legend"><span><i />Libur nasional</span><span><i />Cuti bersama</span></div>
        <div className="ncal-notes">{holidays.length ? holidays.map(h => <p key={h.day} className={`ncal-note ${h.kind === 'leave' ? 'is-leave' : ''}`}><b>{h.day}</b>{h.label}</p>) : <p className="ncal-empty">Tidak ada libur nasional atau cuti bersama.</p>}</div>
        <img className="ncal-landscape" src={landscape} alt="Ilustrasi lanskap pegunungan dan sawah Garut" width={1536} height={1024} loading="lazy" />
        <p className="ncal-landscape-caption">Dari Garut, untuk rencana serumu.</p>
      </> : <>
        <p className="ncal-cover-label">RESMI DITETAPKAN · SKB 3 MENTERI</p>
        <h2>KALENDER<span>2027</span></h2>
        <p className="ncal-cover-subtitle">Libur nasional & cuti bersama.<br />Saatnya merencanakan momen berikutnya.</p>
        <figure className="ncal-news"><img src={newsPhoto.url} alt="Para menteri mengumumkan libur nasional dan cuti bersama 2027" width={950} height={440} /><figcaption>Foto: Kemenko PMK · berita 16 September 2026</figcaption></figure>
        <div className="ncal-summary"><p><b>18</b>Hari libur<br />nasional</p><p><b>8</b>Hari cuti<br />bersama</p><p><b>26</b>Total hari<br />libur resmi</p></div>
        <p className="ncal-cover-cta">Simpan kalendernya. Susun rencanamu.</p>
      </>}
      <footer className="ncal-footer"><div><b>@nempo.id</b><small>Sumber: SKB 3 Menteri 2027 · Kemenko PMK{month === 3 || month === 5 ? ' · Hari raya Islam mengikuti keputusan Menag.' : ''}</small></div><span>0857 2498 1356</span></footer>
    </section>
  </div>;
}
