import { useState } from 'react'
import './App.css'

const menu = ['대시보드', '건강기록', '활동관리', '건강정보']
const week = [
  { day: '월', value: 42 }, { day: '화', value: 68 }, { day: '수', value: 54 },
  { day: '목', value: 82 }, { day: '금', value: 61 }, { day: '토', value: 96 }, { day: '일', value: 72 },
]

function App() {
  const [active, setActive] = useState('대시보드')
  const [notice, setNotice] = useState('')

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
        <header className="topbar"><div className="breadcrumb">마이페이지 <span>/</span> <b>{active}</b></div><div className="top-actions"><button className="icon-button" aria-label="알림" onClick={() => setNotice('새로운 알림이 없습니다.')}>♧<i /></button><button className="profile"><span className="avatar">김</span><span>김민지 님</span><span className="chevron">⌄</span></button></div></header>
        {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice('')} aria-label="닫기">×</button></div>}
        <div className="page-wrap">
          <section className="welcome-row"><div><div className="eyebrow">2026년 11월 27일 금요일</div><h1>안녕하세요, 민지님 <span className="wave">✦</span></h1><p>오늘도 나를 위한 건강한 하루를 시작해볼까요?</p></div><button className="date-button" onClick={() => setNotice('날짜 선택 기능은 준비 중이에요.')}>▦ <span>이번 주</span>⌄</button></section>

          <section className="hero-card"><div className="hero-copy"><span className="hero-tag"><span className="spark">✦</span> 오늘의 건강 리포트</span><h2>꾸준함이 건강을 만들어요</h2><p>이번 주 목표의 <b>72%</b>를 달성했어요.<br/>오늘도 가볍게 움직여 볼까요?</p><button className="hero-cta" onClick={() => setActive('활동관리')}>내 활동 확인하기 <span>→</span></button></div><div className="hero-art" aria-hidden="true"><div className="sun"/><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="person"><span className="head"/><span className="body"/><span className="arm"/></div><div className="plant plant-one">✳</div><div className="plant plant-two">✳</div><div className="art-caption">SMALL STEPS,<br/>HEALTHY DAYS</div></div></section>

          <section className="section-heading"><div><h2>오늘의 건강 현황</h2><p>나의 건강 습관을 한눈에 확인해보세요.</p></div><button className="text-link" onClick={() => setActive('건강기록')}>전체 기록 보기 <span>→</span></button></section>
          <section className="metrics-grid">
            <article className="metric-card"><div className="metric-top"><span className="metric-icon mint">↗</span><span className="metric-label">걸음 수</span><button aria-label="걸음 수 더보기">···</button></div><div className="metric-value">6,842<span> 걸음</span></div><div className="progress-track"><div className="progress-fill mint-fill" style={{width:'68%'}}/></div><div className="metric-foot"><span>오늘 목표 10,000걸음</span><b>68%</b></div></article>
            <article className="metric-card"><div className="metric-top"><span className="metric-icon peach">♡</span><span className="metric-label">활동 시간</span><button aria-label="활동 시간 더보기">···</button></div><div className="metric-value">42<span> 분</span></div><div className="progress-track"><div className="progress-fill peach-fill" style={{width:'70%'}}/></div><div className="metric-foot"><span>오늘 목표 60분</span><b>70%</b></div></article>
            <article className="metric-card"><div className="metric-top"><span className="metric-icon lavender">◷</span><span className="metric-label">수면 시간</span><button aria-label="수면 시간 더보기">···</button></div><div className="metric-value">7<span>시간 </span>20<span>분</span></div><div className="metric-foot sleep-foot"><span>어제보다</span><b className="positive">↑ 35분</b><span>늘었어요</span></div><div className="sleep-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></article>
          </section>

          <section className="lower-grid"><article className="panel activity-panel"><div className="panel-heading"><div><h2>주간 활동</h2><p>이번 주 걸음 수 추이를 확인해보세요.</p></div><button className="select-small" onClick={() => setNotice('주간 활동을 표시하고 있어요.')}>걸음 수⌄</button></div><div className="chart"><div className="y-labels"><span>10,000</span><span>7,500</span><span>5,000</span><span>2,500</span></div><div className="chart-body"><div className="grid-lines"><i/><i/><i/><i/></div><div className="bars">{week.map((item, i) => <div className="bar-column" key={item.day}><div className={`bar ${i === 5 ? 'bar-active' : ''}`} style={{height:`${item.value}%`}}>{i === 5 && <span className="bar-tip">9,620</span>}</div><span className={i === 5 ? 'day-active' : ''}>{item.day}</span></div>)}</div></div></div></article>
            <article className="panel record-panel"><div className="panel-heading"><div><h2>건강 기록</h2><p>최근 업데이트된 기록이에요.</p></div><button className="more-link" onClick={() => setActive('건강기록')}>더보기 <span>→</span></button></div><div className="record-list"><div className="record-row"><span className="record-icon check">✓</span><div><b>건강검진 결과</b><span>일반 건강검진 · 2026.10.18</span></div><span className="record-status">확인 완료</span></div><div className="record-row"><span className="record-icon heart">♡</span><div><b>혈압 측정</b><span>수축기 118 / 이완기 76 mmHg</span></div><span className="record-date">11.25</span></div><div className="record-row"><span className="record-icon meal">⌁</span><div><b>오늘의 식사</b><span>아침 · 균형 잡힌 식사</span></div><span className="record-date">09:12</span></div></div><button className="add-record" onClick={() => setNotice('건강 기록 추가 기능을 준비 중이에요.')}><span>＋</span> 건강 기록 추가하기</button></article></section>
          <footer className="page-footer">본 화면은 건강 관리를 위한 예시 서비스입니다. 정확한 진단과 치료는 의료 전문가와 상담해 주세요.</footer>
        </div>
      </main>
    </div>
  )
}

export default App
