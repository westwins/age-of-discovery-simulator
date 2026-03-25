import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import DeckGL from '@deck.gl/react';
import { ArcLayer, ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import Map from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import bgImage from './assets/image_7.png';

const MAP_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

// =========================================================
// [화면 0] 메인 메뉴 컴포넌트 (갤리온선 배경 + 고급 스타일)
// =========================================================
function MainMenu({ onSelect }) {
  const menuStyle = {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    height: '100vh',
    // 💡 2. 따옴표 없이, 임포트한 변수(bgImage)를 템플릿 리터럴로 직접 꽂아 넣습니다!
    backgroundImage: `url(${bgImage})`, 
    backgroundSize: 'cover', backgroundPosition: 'center',
    color: 'white', fontFamily: "'Noto Sans KR', 'sans-serif'",
    position: 'relative'
  };

  // 💡 전체 화면을 덮는 다크 오버레이 (텍스트 가독성 확보)
  const overlayStyle = {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.65)', zIndex: 1
  };

  // 💡 메인 제목 스타일 (금빛 야광 효과)
  const titleStyle = {
    fontSize: '3.5rem', marginBottom: '10px', color: '#f3ca20', zIndex: 2,
    fontWeight: 'bold', textShadow: '0 4px 10px rgba(243, 202, 32, 0.5)'
  };

  const subtitleStyle = {
    fontSize: '1.3rem', color: '#d1d5db', zIndex: 2, marginBottom: '50px',
    fontWeight: '300', fontStyle: 'italic'
  };

  // 💡 메뉴 카드 컨테이너 (고급스러운 유리 텍스처 스타일)
  const cardContainerStyle = { 
    display: 'flex', gap: '25px', flexWrap: 'wrap', justifyContent: 'center', 
    maxWidth: '1200px', marginTop: '0', zIndex: 2
  };

  const cardStyleBase = {
    backgroundColor: 'rgba(22, 33, 62, 0.4)', // 반투명 배경
    backdropFilter: 'blur(10px)', // 유리 블러 효과 (Glassmorphism)
    padding: '30px', borderRadius: '15px', width: '220px',
    cursor: 'pointer', textAlign: 'center', transition: 'transform 0.3s, box-shadow 0.3s',
    boxShadow: '0 8px 32px rgba(0,0,0,0.5)', border: '1px solid rgba(255, 255, 255, 0.15)',
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    height: '220px'
  };

  const emojiStyle = { fontSize: '45px', marginBottom: '20px', transition: 'transform 0.3s' };
  const cardTitleStyleBase = { margin: '0 0 10px 0', fontSize: '1.25rem', transition: 'color 0.3s', fontWeight: 'bold' };
  const cardDescStyle = { margin: 0, fontSize: '0.9rem', color: '#a2a8d3', lineHeight: '1.4' };

  return (
    <div style={menuStyle}>
      <div style={overlayStyle} /> {/* 다크 오버레이 주입 */}
      
      <h1 style={titleStyle}>🌍 대항해시대 네트워크 시뮬레이터</h1>
      <p style={subtitleStyle}>주경철 교수 《대항해시대》 기반 인터랙티브 역사 데이터 시각화</p>
      
      <div style={cardContainerStyle}>
        {[
          { id: 'ep1', emoji: '🥈', title: '에피소드 1', desc: '글로벌 은(Silver) 무역망과 제국의 명암', color: '#f3ca20' },
          { id: 'ep2', emoji: '🌽', title: '에피소드 2', desc: '생태학적 제국주의 (콜럼버스의 교환)', color: '#4ecca3' },
          { id: 'ep3', emoji: '⛓️', title: '에피소드 3', desc: '대서양 삼각 무역 (설탕과 노동력)', color: '#e94560' },
          { id: 'ep4', emoji: '👑', title: '에피소드 4', desc: '해양 패권의 이동 (왕실에서 주식회사로)', color: '#a2a8d3' }
        ].map(item => (
          <div 
            key={item.id} 
            style={cardStyleBase} 
            onClick={() => onSelect(item.id)} 
            onMouseOver={e => {
              e.currentTarget.style.backgroundColor = 'rgba(22, 33, 62, 0.7)';
              e.currentTarget.style.transform = 'translateY(-10px)'; // 살짝 위로 이동
              e.currentTarget.style.boxShadow = `0 15px 40px rgba(0,0,0,0.7), 0 0 15px ${item.color}50`; // 금빛 광채 추가
              e.currentTarget.querySelector('.card-emoji').style.transform = 'scale(1.1)';
              e.currentTarget.querySelector('.card-title').style.color = item.color;
            }} 
            onMouseOut={e => {
              e.currentTarget.style.backgroundColor = 'rgba(22, 33, 62, 0.4)';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.5)';
              e.currentTarget.querySelector('.card-emoji').style.transform = 'scale(1)';
              e.currentTarget.querySelector('.card-title').style.color = 'white';
            }}
          >
            <div style={emojiStyle} className="card-emoji">{item.emoji}</div>
            <h3 style={{...cardTitleStyleBase, color: 'white'}} className="card-title">{item.title}</h3>
            <p style={cardDescStyle}>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// =========================================================
// [화면 1] 에피소드 1: 은의 이동 (DB 연동 + 한글 폰트 적용 버전)
// =========================================================
function Episode1Silver({ onBack }) {
  const [typhoonFrequency, setTyphoonFrequency] = useState(0.1);
  const [mingStability, setMingStability] = useState(100);
  const [year, setYear] = useState(1500);
  const [historicalEvent, setHistoricalEvent] = useState('1500~1544년: 초기 교역기');

  const [nodes, setNodes] = useState([]);
  const [links, setLinks] = useState([]);

  useEffect(() => {
    axios.get('/api/network') 
      .then(res => {
        setNodes(res.data.nodes);
        setLinks(res.data.links);
      })
      .catch(err => console.error("API 데이터 로드 실패:", err));
  }, []);

  useEffect(() => {
    let newStability = 100 - Math.max(0, (300 - 400 * (1 - typhoonFrequency)) * 0.5);
    setMingStability(newStability.toFixed(1));
  }, [typhoonFrequency]);

  useEffect(() => {
    if (year >= 1571) setHistoricalEvent('1571년 마닐라 건설: 태평양 갤리온 무역 시작.');
    else if (year >= 1545) setHistoricalEvent('1545년 포토시 발견: 대서양 은 유입 폭증.');
    else setHistoricalEvent('1500~1544년: 제한적인 은 채굴기.');
  }, [year]);

  const enrichedLinks = links.map(link => {
    const sourceNode = nodes.find(n => n.id === link.source_id);
    const targetNode = nodes.find(n => n.id === link.target_id);
    return {
      ...link,
      sourcePos: sourceNode ? [sourceNode.lng, sourceNode.lat] : [0,0],
      targetPos: targetNode ? [targetNode.lng, targetNode.lat] : [0,0]
    };
  });

  // 💡 [핵심 추가 로직]: DB에서 불러온 노드 이름에서 한글 및 특수문자를 추출하여 Deck.gl이 인식할 수 있게 세팅합니다.
  const characterSet = useMemo(() => {
    if (nodes.length === 0) return undefined;
    const allText = nodes.map(n => n.name).join(''); // 모든 도시 이름을 한 줄로 합침
    const ascii = Array.from({length: 96}, (_, i) => String.fromCharCode(i + 32)); // 기본 영문/숫자/기호
    return Array.from(new Set([...ascii, ...allText])); // 중복을 제거한 글자 사전 완성
  }, [nodes]);

  const layers = [
    new ArcLayer({
      id: 'arc-layer', 
      data: enrichedLinks,
      getSourcePosition: d => d.sourcePos, 
      getTargetPosition: d => d.targetPos,
      getSourceColor: [255, 215, 0, 200],
      getTargetColor: d => (d.dependency === 'typhoon_frequency_pacific' && year >= 1571 && typhoonFrequency > 0.4) ? [233, 69, 96, 255] : [255, 215, 0, 200],
      getWidth: d => {
        if (d.dependency === 'typhoon_frequency_pacific') return year >= 1571 ? Math.max(1, 5 * (1 - typhoonFrequency)) : 0;
        return year >= 1545 ? 4 : 1.5;
      },
      updateTriggers: { getTargetColor: [typhoonFrequency, year], getWidth: [typhoonFrequency, year] }
    }),
    new ScatterplotLayer({ 
      id: 'nodes', 
      data: nodes, 
      getPosition: d => [d.lng, d.lat], 
      getFillColor: d => d.type === 'Mine' ? [255, 215, 0] : [78, 204, 163], 
      getRadius: 300000 
    }),
    
    // 💡 텍스트 레이어 폰트 및 한글 세팅 적용
    new TextLayer({ 
      id: 'text', 
      data: nodes, 
      getPosition: d => [d.lng, d.lat], 
      getText: d => d.name, 
      getSize: 14, 
      getColor: [255, 255, 255, 255], 
      getPixelOffset: [0, 25],
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif", // 모던한 산세리프 폰트 적용
      fontWeight: 'bold', // 가독성을 위해 굵게
      characterSet: characterSet // 추출한 한글 세트 주입!
    })
  ];

  // ... (return 하는 JSX UI 영역은 기존 코드와 완벽히 동일하므로 그대로 두시면 됩니다!) ...
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#1a1a2e', color: 'white', fontFamily: 'sans-serif' }}>
      
      <div style={{ padding: '20px', zIndex: 10, position: 'relative', backgroundColor: 'rgba(26,26,46,0.95)', borderBottom: '1px solid #0f3460' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
          <button 
            onClick={onBack} 
            style={{ padding: '10px 20px', fontSize: '16px', fontWeight: 'bold', backgroundColor: '#e94560', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginRight: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}
          >
            🔙 메인 메뉴로
          </button>
          <h2 style={{ margin: 0, color: '#f3ca20' }}>🥈 에피소드 1: 은의 네트워크 시뮬레이터</h2>
        </div>

        <div style={{ display: 'flex', gap: '20px', backgroundColor: '#0f3460', padding: '15px', borderRadius: '8px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
              <span>연도: {year}년</span>
              <span style={{ color: '#f3ca20', fontStyle: 'italic', fontSize: '14px' }}>{historicalEvent}</span>
            </div>
            <input type="range" min="1500" max="1650" step="1" value={year} onChange={e => setYear(parseInt(e.target.value))} style={{ width: '100%', cursor: 'pointer' }}/>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: '5px' }}>태평양 태풍 빈도: {typhoonFrequency} (명나라 안정도: {mingStability}%)</div>
            <input type="range" min="0" max="0.9" step="0.1" value={typhoonFrequency} onChange={e => setTyphoonFrequency(parseFloat(e.target.value))} style={{ width: '100%', cursor: 'pointer' }}/>
          </div>
        </div>
      </div>

      <div style={{ position: 'relative', flex: 1 }}>
        <DeckGL initialViewState={{longitude: -150, latitude: 20, zoom: 1.5, pitch: 45}} controller={true} layers={layers}>
          <Map mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json" />
        </DeckGL>
      </div>
    </div>
  );
}

// =========================================================
// [화면 2] 에피소드 2: 생태학적 제국주의 (DB 연동 + 한글 폰트 적용)
// =========================================================
function Episode2Ecology({ onBack }) {
  const [year, setYear] = useState(1490);
  const [eventText, setEventText] = useState('');
  const [nativePop, setNativePop] = useState(100); 
  const [europePop, setEuropePop] = useState(100); 

  // 💡 DB에서 가져올 State 선언
  const [allNodes, setAllNodes] = useState([]);
  const [allLinks, setAllLinks] = useState([]);

  useEffect(() => {
    axios.get('/api/network') 
      .then(res => {
        // DB 데이터 중 에피소드 2용 데이터(ID가 E_로 시작하는 것)만 필터링
        setAllNodes(res.data.nodes.filter(n => n.id.startsWith('E_')));
        setAllLinks(res.data.links.filter(l => l.source_id.startsWith('E_')));
      })
      .catch(err => console.error("API 데이터 로드 실패:", err));
  }, []);

  const INITIAL_VIEW_STATE = { longitude: -40, latitude: 25, zoom: 1.8, pitch: 40 };

  useEffect(() => {
    if (year < 1492) setEventText('1490년: 아메리카와 유라시아 생태계는 완벽히 단절되어 있습니다.');
    else if (year < 1518) setEventText('1492년~: 콜럼버스의 교환 시작. 말, 소, 돼지가 신대륙 생태계를 점령합니다.');
    else if (year < 1532) setEventText('1518년~: 천연두 창궐. 면역력이 없는 원주민 인구가 궤멸적인 타격을 입습니다.');
    else if (year < 1571) setEventText('1532년~: 감자와 옥수수 전파. 척박한 땅에서도 잘 자라는 작물이 유럽의 기아를 구원합니다.');
    else setEventText('1571년~: 고구마의 중국 유입. 명/청 시대 인구 폭발을 견인하는 기적의 구황작물이 됩니다.');

    // 원주민 인구 급감 및 유럽 인구 증가 로직
    if (year < 1518) setNativePop(100);
    else if (year >= 1518 && year <= 1600) setNativePop(Math.max(10, 100 - ((year - 1518) / 82) * 90));
    else setNativePop(10);

    if (year < 1530) setEuropePop(100);
    else setEuropePop(100 + ((year - 1530) / 120) * 50);
  }, [year]);

  // DB 데이터를 기반으로 좌표 병합 및 연동 (dependency 필드를 연도로 파싱)
  const enrichedLinks = allLinks.map(link => {
    const sourceNode = allNodes.find(n => n.id === link.source_id);
    const targetNode = allNodes.find(n => n.id === link.target_id);
    const startYear = parseInt(link.dependency) || 1500; // dependency에 저장된 연도 추출
    
    // 질병(위험도 높음)은 빨간색, 작물/동물은 초록/주황 계열로 자동 매핑
    let linkColor = [78, 204, 163, 200]; // 기본 초록 (작물)
    if (link.risk_factor >= 0.8) linkColor = [233, 69, 96, 255]; // 치명적 질병 (빨강)
    else if (link.risk_factor > 0) linkColor = [255, 165, 0, 200]; // 동물/기타 (주황)

    return {
      ...link,
      startYear,
      linkColor,
      sourcePos: sourceNode ? [sourceNode.lng, sourceNode.lat] : [0,0],
      targetPos: targetNode ? [targetNode.lng, targetNode.lat] : [0,0]
    };
  });

  // 💡 한글 폰트 지원 로직
  const characterSet = useMemo(() => {
    if (allNodes.length === 0 && allLinks.length === 0) return undefined;
    const allText = allNodes.map(n => n.name).join('') + allLinks.map(l => l.name).join('');
    const ascii = Array.from({length: 96}, (_, i) => String.fromCharCode(i + 32));
    return Array.from(new Set([...ascii, ...allText]));
  }, [allNodes, allLinks]);

  const layers = [
    new ArcLayer({ 
      id: 'eco-arc', 
      data: enrichedLinks, 
      getSourcePosition: d => d.sourcePos, 
      getTargetPosition: d => d.targetPos, 
      getSourceColor: d => d.linkColor, 
      getTargetColor: d => d.linkColor, 
      // 역사적 연도(startYear)가 지나야 항로가 나타남
      getWidth: d => year >= d.startYear ? 4 : 0, 
      updateTriggers: { getWidth: [year] },
      getTooltip: d => d.name // 마우스 오버 시 교환 품목 표시
    }),
    
    new ScatterplotLayer({ 
      id: 'eco-nodes', 
      data: allNodes, 
      getPosition: d => [d.lng, d.lat], 
      getFillColor: d => d.id === 'E_EUR' || d.id === 'E_CHN' ? [40, 150, 255] : [255, 100, 100], 
      // 구대륙은 인구 팽창, 신대륙은 인구 수축 시각화
      getRadius: d => {
        const base = 250000;
        if (d.id === 'E_EUR' || d.id === 'E_CHN') return base * (europePop / 100);
        return base * (nativePop / 100);
      },
      updateTriggers: { getRadius: [nativePop, europePop] },
      transitions: { getRadius: { duration: 300 } }
    }),

    new TextLayer({ 
      id: 'eco-text', 
      data: allNodes, 
      getPosition: d => [d.lng, d.lat], 
      getText: d => d.name, 
      getSize: 15, 
      getColor: [255, 255, 255, 255], 
      getPixelOffset: [0, 25],
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
      fontWeight: 'bold',
      characterSet: characterSet
    })
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#1a1a2e', color: 'white', fontFamily: 'sans-serif' }}>
      <div style={{ padding: '20px', zIndex: 10, position: 'relative', backgroundColor: 'rgba(26,26,46,0.95)', borderBottom: '1px solid #0f3460' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
          <button onClick={onBack} style={{ padding: '10px 20px', fontSize: '16px', fontWeight: 'bold', backgroundColor: '#e94560', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginRight: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}>🔙 메인 메뉴로</button>
          <h2 style={{ margin: 0, color: '#4ecca3' }}>🌽 에피소드 2: 생태학적 제국주의 시뮬레이터</h2>
        </div>

        <div style={{ display: 'flex', gap: '20px', backgroundColor: '#0f3460', padding: '15px', borderRadius: '8px' }}>
          <div style={{ flex: 1.5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
              <span>연도: {year}년</span>
              <span style={{ color: '#f3ca20', fontStyle: 'italic', fontSize: '14px' }}>{eventText}</span>
            </div>
            <input type="range" min="1490" max="1650" step="1" value={year} onChange={e => setYear(parseInt(e.target.value))} style={{ width: '100%', cursor: 'pointer' }}/>
          </div>

          <div style={{ flex: 1, borderLeft: '1px solid #1a1a2e', paddingLeft: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ marginBottom: '8px', color: nativePop < 50 ? '#e94560' : 'white' }}>
              <strong>💀 신대륙 원주민 인구:</strong> 초기 대비 {nativePop.toFixed(1)}%
            </div>
            <div style={{ color: '#4ecca3' }}>
              <strong>🌾 구대륙 인구 부양력:</strong> 초기 대비 {europePop.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      <div style={{ position: 'relative', flex: 1 }}>
        <DeckGL initialViewState={INITIAL_VIEW_STATE} controller={true} layers={layers}>
          <Map mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json" />
        </DeckGL>
      </div>
    </div>
  );
}

// =========================================================
// [화면 3] 에피소드 3: 대서양 삼각 무역 (DB 연동 + 한글 폰트)
// =========================================================
function Episode3Triangle({ onBack }) {
  const [year, setYear] = useState(1500);
  const [eventText, setEventText] = useState('');
  const [euWealth, setEuWealth] = useState(100); 
  const [slaveVolume, setSlaveVolume] = useState(0); 

  const [allNodes, setAllNodes] = useState([]);
  const [allLinks, setAllLinks] = useState([]);

  useEffect(() => {
    axios.get('/api/network')
      .then(res => {
        setAllNodes(res.data.nodes.filter(n => n.id.startsWith('T_')));
        setAllLinks(res.data.links.filter(l => l.source_id.startsWith('T_')));
      })
      .catch(err => console.error("API 로드 실패:", err));
  }, []);

  const INITIAL_VIEW_STATE = { longitude: -35, latitude: 25, zoom: 2.2, pitch: 45 };

  useEffect(() => {
    if (year < 1518) setEventText('1500년~: 탐험기. 대규모 삼각 무역망이 형성되기 전입니다.');
    else if (year < 1650) setEventText('1518년~: 노예 직항로 개설. 플랜테이션의 태동.');
    else if (year < 1750) setEventText('1650년~: 카리브해 설탕 혁명. "하얀 황금"을 향한 광기.');
    else setEventText('1750년~: 삼각 무역의 절정. 유럽 산업혁명의 자본적 토대가 됩니다.');

    if (year < 1518) setSlaveVolume(0);
    else if (year < 1650) setSlaveVolume(((year - 1518) / 132) * 20);
    else setSlaveVolume(20 + ((year - 1650) / 150) * 80);

    if (year < 1600) setEuWealth(100);
    else setEuWealth(Math.min(500, 100 * Math.pow(1.008, year - 1600))); 
  }, [year]);

  const enrichedLinks = allLinks.map(link => {
    const sourceNode = allNodes.find(n => n.id === link.source_id);
    const targetNode = allNodes.find(n => n.id === link.target_id);
    
    // 항로 종류에 따른 색상 매핑
    let linkColor = [255, 245, 225, 255]; // 기본 설탕(흰색)
    if (link.target_id === 'T_AFR') linkColor = [100, 150, 255, 200]; // 공산품(파란색)
    if (link.target_id === 'T_AME') linkColor = [233, 69, 96, 255]; // 노예(빨간색)

    return {
      ...link, linkColor,
      sourcePos: sourceNode ? [sourceNode.lng, sourceNode.lat] : [0,0],
      targetPos: targetNode ? [targetNode.lng, targetNode.lat] : [0,0]
    };
  });

  const characterSet = useMemo(() => {
    if (!allNodes.length) return undefined;
    const allText = allNodes.map(n => n.name).join('') + allLinks.map(l => l.name).join('');
    return Array.from(new Set([...Array.from({length: 96}, (_, i) => String.fromCharCode(i + 32)), ...allText]));
  }, [allNodes, allLinks]);

  const layers = [
    new ArcLayer({ 
      id: 'tri-arc', data: enrichedLinks, 
      getSourcePosition: d => d.sourcePos, getTargetPosition: d => d.targetPos, 
      getSourceColor: d => d.linkColor, getTargetColor: d => d.linkColor, 
      getWidth: d => {
          if (year < parseInt(d.dependency)) return 0;
          const baseWidth = (slaveVolume / 100) * 10;
          return d.target_id === 'T_AFR' ? Math.max(1, baseWidth * 0.5) : Math.max(1, baseWidth);
      },
      updateTriggers: { getWidth: [slaveVolume, year] },
      getTooltip: d => d.name
    }),
    new ScatterplotLayer({ 
      id: 'tri-nodes', data: allNodes, getPosition: d => [d.lng, d.lat], 
      getFillColor: d => d.id === 'T_EUR' ? [255, 215, 0] : d.id === 'T_AFR' ? [100, 100, 100] : [78, 204, 163], 
      getRadius: d => {
        const base = 200000;
        if (d.id === 'T_EUR') return base * (euWealth / 100);
        if (d.id === 'T_AFR') return base * Math.max(0.5, 1 - (slaveVolume / 200));
        return base;
      },
      updateTriggers: { getRadius: [euWealth, slaveVolume] },
      transitions: { getRadius: { duration: 300 } }
    }),
    new TextLayer({ 
      id: 'tri-text', data: allNodes, getPosition: d => [d.lng, d.lat], getText: d => d.name, 
      getSize: 16, getColor: [255, 255, 255, 255], getPixelOffset: [0, 25],
      fontFamily: "'Noto Sans KR', sans-serif", fontWeight: 'bold', characterSet
    })
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#1a1a2e', color: 'white' }}>
      <div style={{ padding: '20px', zIndex: 10, position: 'relative', backgroundColor: 'rgba(26,26,46,0.95)' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
          <button onClick={onBack} style={{ padding: '10px 20px', fontSize: '16px', fontWeight: 'bold', backgroundColor: '#e94560', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginRight: '20px' }}>🔙 메인 메뉴로</button>
          <h2 style={{ margin: 0, color: '#e94560' }}>⛓️ 에피소드 3: 대서양 삼각 무역 시뮬레이터</h2>
        </div>
        <div style={{ display: 'flex', gap: '20px', backgroundColor: '#0f3460', padding: '15px', borderRadius: '8px' }}>
          <div style={{ flex: 1.5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
              <span>연도: {year}년</span><span style={{ color: '#f3ca20', fontStyle: 'italic', fontSize: '14px' }}>{eventText}</span>
            </div>
            <input type="range" min="1500" max="1800" step="1" value={year} onChange={e => setYear(parseInt(e.target.value))} style={{ width: '100%', cursor: 'pointer' }}/>
          </div>
          <div style={{ flex: 1, borderLeft: '1px solid #1a1a2e', paddingLeft: '20px' }}>
            <div style={{ marginBottom: '8px', color: '#e94560' }}><strong>🩸 노예 무역 규모:</strong> 지수 {slaveVolume.toFixed(0)}</div>
            <div style={{ color: '#f3ca20' }}><strong>💰 유럽 자본 축적:</strong> +{((euWealth - 100)).toFixed(0)}%</div>
          </div>
        </div>
      </div>
      <div style={{ position: 'relative', flex: 1 }}>
        <DeckGL initialViewState={INITIAL_VIEW_STATE} controller={true} layers={layers}><Map mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json" /></DeckGL>
      </div>
    </div>
  );
}

// =========================================================
// [화면 4] 에피소드 4: 해양 패권의 이동 (DB 연동 + 한글 폰트)
// =========================================================
function Episode4Hegemony({ onBack }) {
  const [year, setYear] = useState(1500);
  const [eventText, setEventText] = useState('');
  const [powerIberia, setPowerIberia] = useState(100);
  const [powerDutch, setPowerDutch] = useState(10);
  const [powerBritish, setPowerBritish] = useState(10);

  const [allNodes, setAllNodes] = useState([]);
  const [allLinks, setAllLinks] = useState([]);

  useEffect(() => {
    axios.get('/api/network')
      .then(res => {
        setAllNodes(res.data.nodes.filter(n => n.id.startsWith('H_')));
        setAllLinks(res.data.links.filter(l => l.source_id.startsWith('H_')));
      })
      .catch(err => console.error("API 로드 실패:", err));
  }, []);

  const INITIAL_VIEW_STATE = { longitude: 20, latitude: 20, zoom: 1.8, pitch: 45 };

  useEffect(() => {
    if (year < 1588) setEventText('1500년~: 이베리아의 시대. 에스파냐/포르투갈 왕실의 독점.');
    else if (year < 1602) setEventText('1588년: 무적함대 패배. 이베리아의 해상 통제력이 흔들립니다.');
    else if (year < 1650) setEventText('1602년~: 네덜란드 동인도 회사(VOC) 설립! 주식회사가 왕실을 압도합니다.');
    else if (year < 1700) setEventText('1650년~: 네덜란드 황금기. 암스테르담이 세계 금융의 중심이 됩니다.');
    else if (year < 1757) setEventText('1700년~: 영국 동인도 회사(EIC)의 부상.');
    else setEventText('1757년~: 플라시 전투 승리. 대영제국이 글로벌 상업 패권의 승리자가 됩니다.');

    if (year < 1580) { setPowerIberia(100); setPowerDutch(10); setPowerBritish(10); } 
    else if (year < 1650) {
      const p = (year - 1580) / 70;
      setPowerIberia(100 - (p * 70)); setPowerDutch(10 + (p * 90)); setPowerBritish(10 + (p * 30));
    } else if (year < 1750) {
      const p = (year - 1650) / 100;
      setPowerIberia(30 - (p * 20)); setPowerDutch(100 - (p * 60)); setPowerBritish(40 + (p * 60));
    } else {
      const p = (year - 1750) / 50;
      setPowerIberia(10); setPowerDutch(40 - (p * 20)); setPowerBritish(100 + (p * 50));
    }
  }, [year]);

  const enrichedLinks = allLinks.map(link => {
    const sourceNode = allNodes.find(n => n.id === link.source_id);
    const targetNode = allNodes.find(n => n.id === link.target_id);
    
    let linkColor = [243, 202, 32, 200]; // 이베리아(노랑)
    if (link.dependency === 'Dutch') linkColor = [255, 140, 0, 200]; // 네덜란드(주황)
    if (link.dependency === 'British') linkColor = [233, 69, 96, 200]; // 영국(빨강)

    return {
      ...link, linkColor,
      sourcePos: sourceNode ? [sourceNode.lng, sourceNode.lat] : [0,0],
      targetPos: targetNode ? [targetNode.lng, targetNode.lat] : [0,0]
    };
  });

  const characterSet = useMemo(() => {
    if (!allNodes.length) return undefined;
    const allText = allNodes.map(n => n.name).join('') + allLinks.map(l => l.name).join('');
    return Array.from(new Set([...Array.from({length: 96}, (_, i) => String.fromCharCode(i + 32)), ...allText]));
  }, [allNodes, allLinks]);

  const layers = [
    new ArcLayer({ 
      id: 'heg-arc', data: enrichedLinks, 
      getSourcePosition: d => d.sourcePos, getTargetPosition: d => d.targetPos, 
      getSourceColor: d => d.linkColor, getTargetColor: d => d.linkColor, 
      getWidth: d => {
        let power = d.dependency === 'Iberia' ? powerIberia : d.dependency === 'Dutch' ? powerDutch : powerBritish;
        return Math.max(0, (power / 100) * 8);
      },
      updateTriggers: { getWidth: [powerIberia, powerDutch, powerBritish] },
      getTooltip: d => d.name
    }),
    new ScatterplotLayer({ 
      id: 'heg-nodes', data: allNodes, getPosition: d => [d.lng, d.lat], 
      getFillColor: d => d.type === 'Hegemon' && d.id.includes('IBE') ? [243, 202, 32] : d.id.includes('NLD') ? [255, 140, 0] : d.id.includes('GBR') ? [233, 69, 96] : [78, 204, 163], 
      getRadius: d => {
        const base = 150000;
        if (d.id === 'H_IBE') return base + (powerIberia * 2000);
        if (d.id === 'H_NLD') return base + (powerDutch * 3000);
        if (d.id === 'H_GBR') return base + (powerBritish * 3000);
        return base;
      },
      updateTriggers: { getRadius: [powerIberia, powerDutch, powerBritish] },
      transitions: { getRadius: { duration: 300 } }
    }),
    new TextLayer({ 
      id: 'heg-text', data: allNodes, getPosition: d => [d.lng, d.lat], getText: d => d.name, 
      getSize: 15, getColor: [255, 255, 255, 255], getPixelOffset: [0, 25],
      fontFamily: "'Noto Sans KR', sans-serif", fontWeight: 'bold', characterSet
    })
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#1a1a2e', color: 'white' }}>
      <div style={{ padding: '20px', zIndex: 10, position: 'relative', backgroundColor: 'rgba(26,26,46,0.95)' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
          <button onClick={onBack} style={{ padding: '10px 20px', fontSize: '16px', fontWeight: 'bold', backgroundColor: '#e94560', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginRight: '20px' }}>🔙 메인 메뉴로</button>
          <h2 style={{ margin: 0, color: '#a2a8d3' }}>👑 에피소드 4: 해양 패권의 이동 시뮬레이터</h2>
        </div>
        <div style={{ display: 'flex', gap: '20px', backgroundColor: '#0f3460', padding: '15px', borderRadius: '8px' }}>
          <div style={{ flex: 1.5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
              <span>연도: {year}년</span><span style={{ color: '#f3ca20', fontStyle: 'italic', fontSize: '14px' }}>{eventText}</span>
            </div>
            <input type="range" min="1500" max="1800" step="1" value={year} onChange={e => setYear(parseInt(e.target.value))} style={{ width: '100%', cursor: 'pointer' }}/>
          </div>
          <div style={{ flex: 1, borderLeft: '1px solid #1a1a2e', paddingLeft: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '5px' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}><span style={{ width: '100px', fontSize: '12px', color: '#f3ca20' }}>이베리아 왕실</span><div style={{ height: '8px', backgroundColor: '#f3ca20', width: `${powerIberia}%`, transition: 'width 0.3s' }}></div></div>
            <div style={{ display: 'flex', alignItems: 'center' }}><span style={{ width: '100px', fontSize: '12px', color: '#ff8c00' }}>네덜란드 VOC</span><div style={{ height: '8px', backgroundColor: '#ff8c00', width: `${Math.min(100, powerDutch)}%`, transition: 'width 0.3s' }}></div></div>
            <div style={{ display: 'flex', alignItems: 'center' }}><span style={{ width: '100px', fontSize: '12px', color: '#e94560' }}>영국 EIC</span><div style={{ height: '8px', backgroundColor: '#e94560', width: `${Math.min(100, powerBritish)}%`, transition: 'width 0.3s' }}></div></div>
          </div>
        </div>
      </div>
      <div style={{ position: 'relative', flex: 1 }}>
        <DeckGL initialViewState={INITIAL_VIEW_STATE} controller={true} layers={layers}><Map mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json" /></DeckGL>
      </div>
    </div>
  );
}

// =========================================================
// [최상위] App 컴포넌트 (라우터 역할)
// =========================================================
function App() {
  const [currentView, setCurrentView] = useState('menu'); 

  return (
    <>
      {currentView === 'menu' && <MainMenu onSelect={setCurrentView} />}
      {currentView === 'ep1' && <Episode1Silver onBack={() => setCurrentView('menu')} />}
      {currentView === 'ep2' && <Episode2Ecology onBack={() => setCurrentView('menu')} />}
      {currentView === 'ep3' && <Episode3Triangle onBack={() => setCurrentView('menu')} />}
      {currentView === 'ep4' && <Episode4Hegemony onBack={() => setCurrentView('menu')} />}
    </>
  );
}

export default App;