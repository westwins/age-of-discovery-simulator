import { create } from 'zustand';
import axios from 'axios';

export const useAutomataStore = create((set, get) => ({
  nodes: [],
  links: [],
  // 시뮬레이션 파라미터 (주경철 교수를 압도할 변수들)
  typhoonFrequency: 0.1, // 태평양 태풍 빈도
  
  // 파생 상태 (연쇄 반응 결과)
  mingStability: 100, // 명나라 안정도 지수

  fetchNetwork: async () => {
    // 실제 운영 시에는 NPM에 설정한 백엔드 도메인으로 변경해야 합니다.
    const res = await axios.get('http://localhost:5000/api/network'); 
    set({ nodes: res.data.nodes, links: res.data.links });
    get().calculateAutomata();
  },

  setTyphoonFrequency: (val) => {
    set({ typhoonFrequency: val });
    get().calculateAutomata(); // 변수가 변하면 즉시 연쇄 계산
  },

  calculateAutomata: () => {
    const { typhoonFrequency, nodes, links } = get();
    
    // 1. 갈레온 선단 은 수송량 계산 (태풍이 잦으면 수송량 급감)
    const baseFlow = 400; // 마닐라 갈레온 기본 수송량
    const actualFlow = baseFlow * (1 - typhoonFrequency);

    // 2. 명나라 안정도 계산 로직 (일조편법: 은이 안 들어오면 반란이 일어난다)
    // 수송량이 300 이하면 안정도가 급격히 깎임
    let newStability = 100 - Math.max(0, (300 - actualFlow) * 0.5);
    
    set({ mingStability: newStability.toFixed(1) });
  }
}));