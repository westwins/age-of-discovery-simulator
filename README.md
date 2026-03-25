# 🌍 대항해시대 글로벌 네트워크 시뮬레이터 (Age of Discovery Simulator)

주경철 교수의 저서 《대항해시대》에서 영감을 받아, 15~18세기 글로벌 무역망과 생태계의 극적인 변화를 데이터로 시각화한 인터랙티브 3D 웹 애플리케이션입니다.

## 🚀 프로젝트 개요
단순한 지도를 넘어, 특정 연도의 역사적 이벤트와 기후 변수(태풍 빈도 등)에 따라 동적으로 변화하는 글로벌 네트워크를 풀스택(React + Node.js + DB)으로 구현했습니다.

### 🎬 4부작 에피소드
1. **에피소드 1: 은(Silver)의 네트워크**
   - 포토시 은광에서 스페인, 그리고 마닐라 갤리온을 거쳐 명나라로 빨려 들어가는 은의 흐름 시각화.
2. **에피소드 2: 생태학적 제국주의 (콜럼버스의 교환)**
   - 구대륙과 신대륙 간의 질병(천연두), 가축, 작물(감자, 옥수수) 교환에 따른 인구 증감 시뮬레이션.
3. **에피소드 3: 대서양 삼각 무역 (설탕과 노동력)**
   - 아프리카 노예 무역과 카리브해 플랜테이션을 통한 유럽의 자본 축적 과정(복리 계산) 시각화.
4. **에피소드 4: 해양 패권의 이동**
   - 이베리아 왕실 ➔ 네덜란드(VOC) ➔ 영국(EIC)으로 이어지는 300년간의 패권 노드 이동 및 팽창.

## 🛠 기술 스택 (Tech Stack)
- **Frontend:** React, Vite, Deck.gl (3D WebGL 시각화), Maplibre
- **Backend:** Node.js, Express
- **Database:** MariaDB (역사적 노드 및 링크 데이터 구축)
- **Infrastructure:** Docker, Docker Compose, Nginx Proxy Manager

## ⚙️ 로컬 실행 방법 (How to Run)
이 프로젝트는 Docker 컨테이너 환경으로 구성되어 있습니다.

```bash
# 1. 저장소 클론
git clone [https://github.com/westwins/silver-automata.git](https://github.com/westwins/silver-automata.git)
cd silver-automata

# 2. 도커 컴포즈 실행
docker-compose up -d