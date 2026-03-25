-- 테이블 초기화 (외래키 제약조건 방지를 위해 links부터 삭제)
DROP TABLE IF EXISTS links;
DROP TABLE IF EXISTS nodes;

-- 테이블 생성 (스키마 유지)
CREATE TABLE nodes (
    id VARCHAR(10) PRIMARY KEY,
    name VARCHAR(50),
    type VARCHAR(20),
    lat FLOAT,
    lng FLOAT,
    silver_output INT DEFAULT 0,
    absorption_capacity INT DEFAULT 0
);

CREATE TABLE links (
    id INT AUTO_INCREMENT PRIMARY KEY,
    source_id VARCHAR(10),
    target_id VARCHAR(10),
    name VARCHAR(50),
    base_capacity INT,
    risk_factor FLOAT,
    dependency VARCHAR(50) DEFAULT NULL,
    FOREIGN KEY (source_id) REFERENCES nodes(id),
    FOREIGN KEY (target_id) REFERENCES nodes(id)
);

-- ==========================================
-- [에피소드 1] 글로벌 은 네트워크 리얼 데이터
-- ==========================================
INSERT INTO nodes (id, name, type, lat, lng, silver_output, absorption_capacity) VALUES
('N_POT', 'Potosi (포토시)', 'Mine', -19.58, -65.75, 1000, 0),
('N_ZAC', 'Zacatecas (사카테카스)', 'Mine', 22.77, -102.58, 400, 0),
('N_ACA', 'Acapulco (아카풀코)', 'Port', 16.85, -99.82, 0, 0),
('N_HAV', 'Havana (아바나)', 'Hub', 23.11, -82.36, 0, 0),
('N_IWA', 'Iwami (이와미)', 'Mine', 35.11, 132.43, 300, 0),
('N_MAN', 'Manila (마닐라)', 'Hub', 14.59, 120.98, 0, 0),
('N_CAN', 'Guangzhou (광저우)', 'Market', 22.19, 113.54, 0, 1500),
('N_SEV', 'Seville (세비야)', 'Market', 37.38, -5.98, 0, 800);

INSERT INTO links (source_id, target_id, name, base_capacity, risk_factor, dependency) VALUES
('N_ZAC', 'N_ACA', 'Overland Route (육로)', 400, 0.02, NULL),
('N_ACA', 'N_MAN', 'Manila Galleon (Westbound)', 500, 0.35, 'typhoon_frequency_pacific'),
('N_MAN', 'N_ACA', 'Tornaviaje (Eastbound)', 400, 0.40, 'typhoon_frequency_pacific'),
('N_POT', 'N_HAV', 'Pacific/Caribbean Transit', 800, 0.10, NULL),
('N_HAV', 'N_SEV', 'Flota de Indias (Atlantic)', 1000, 0.25, 'piracy_level_caribbean'),
('N_MAN', 'N_CAN', 'Fujian Merchant Junks', 600, 0.15, 'ming_ban_trade'),
('N_IWA', 'N_CAN', 'Sino-Japanese Smuggling', 300, 0.20, 'wako_piracy_level');

-- ==========================================
-- [에피소드 2] 생태학적 제국주의 리얼 데이터
-- ==========================================
-- 노드: 대륙 단위의 거시적 관점으로 렌더링하기 위한 생태 거점
INSERT INTO nodes (id, name, type, lat, lng, silver_output, absorption_capacity) VALUES
('E_EUR', 'Europe (유라시아 생태계)', 'Continent', 45.0, 10.0, 0, 0),
('E_CAR', 'Hispaniola (카리브 병원균 기점)', 'Island', 18.9, -71.2, 0, 0),
('E_MES', 'Mesoamerica (옥수수 기원지)', 'Continent', 19.4, -99.1, 0, 0),
('E_AND', 'Andes (감자 기원지)', 'Continent', -13.5, -71.9, 0, 0),
('E_CHN', 'Ming China (구황작물 최대수혜)', 'Continent', 35.0, 105.0, 0, 0);

-- 항로: 작물, 동물, 질병의 이동 (dependency 필드에 '시작 연도'를 기록하여 슬라이더와 연동)
-- risk_factor가 높을수록 치명적인 질병, 낮을수록 유익한 작물로 시각화 예정
INSERT INTO links (source_id, target_id, name, base_capacity, risk_factor, dependency) VALUES
('E_EUR', 'E_CAR', 'Smallpox & Measles (천연두/홍역)', 900, 0.90, '1518'), -- 1518년 히스파니올라 창궐, 90% 치사율
('E_EUR', 'E_MES', 'Horses, Cattle, Pigs (가축)', 600, 0.10, '1493'),    -- 콜럼버스 2차 항해 때 유입
('E_AND', 'E_EUR', 'Potato (감자)', 1000, 0.00, '1532'),                -- 피사로의 잉카 정복 이후 유럽 전파
('E_MES', 'E_EUR', 'Maize & Tomato (옥수수/토마토)', 800, 0.00, '1500'),  -- 아메리카 주식의 유럽 도입
('E_MES', 'E_CHN', 'Sweet Potato (고구마)', 700, 0.00, '1571'),         -- 마닐라 갤리온을 타고 중국으로 들어가 인구 폭발 견인
('E_CAR', 'E_EUR', 'Syphilis (매독)', 400, 0.30, '1493');               -- 신대륙에서 구대륙으로 역수출된 질병

-- ==========================================
-- [에피소드 3] 대서양 삼각 무역 (설탕과 노동력) 리얼 데이터
-- ==========================================
INSERT INTO nodes (id, name, type, lat, lng, silver_output, absorption_capacity) VALUES
('T_EUR', 'Western Europe (리버풀/낭트)', 'Capital', 50.0, -3.0, 0, 2000), -- 자본이 최종적으로 축적되는 곳
('T_AFR', 'Gulf of Guinea (서아프리카)', 'Exploited', 5.0, 0.0, 0, 0),    -- 노동력(노예) 공급처
('T_AME', 'Caribbean/Brazil (카리브/브라질)', 'Plantation', 15.0, -70.0, 0, 0); -- 설탕 플랜테이션

-- dependency 필드: 무역이 본격화되는 연도
-- risk_factor: 항로의 가혹함이나 비인도성 (노예선이 가장 높음)
INSERT INTO links (source_id, target_id, name, base_capacity, risk_factor, dependency) VALUES
('T_EUR', 'T_AFR', 'Manufactured Goods (공산품/무기)', 500, 0.1, '1518'),
('T_AFR', 'T_AME', 'Middle Passage (노예 직항로)', 1000, 0.9, '1518'),  -- 가장 치명적이고 비극적인 항로
('T_AME', 'T_EUR', 'Sugar & Cotton (설탕/면화)', 1200, 0.2, '1518');

-- ==========================================
-- [에피소드 4] 해양 패권의 이동 (왕실에서 주식회사로) 리얼 데이터
-- ==========================================
INSERT INTO nodes (id, name, type, lat, lng, silver_output, absorption_capacity) VALUES
('H_IBE', 'Iberian Royal (이베리아 왕실)', 'Hegemon', 38.7, -8.0, 0, 0),
('H_NLD', 'Amsterdam VOC (네덜란드 동인도회사)', 'Hegemon', 52.3, 4.9, 0, 0),
('H_GBR', 'London EIC (영국 동인도회사)', 'Hegemon', 51.5, -0.1, 0, 0),
('H_IND', 'India (인도: 향료/면직물)', 'Colony', 15.0, 75.0, 0, 0),
('H_BAT', 'Batavia (바타비아: 정향/육두구)', 'Colony', -6.2, 106.8, 0, 0),
('H_NAM', 'North America (북미 식민지)', 'Colony', 40.0, -75.0, 0, 0);

-- dependency: 패권국 소속 (프론트엔드에서 이 값으로 선 색상과 두께를 제어)
INSERT INTO links (source_id, target_id, name, base_capacity, risk_factor, dependency) VALUES
('H_IBE', 'H_IND', 'Carreira da Índia (인도 항로)', 600, 0.3, 'Iberia'),
('H_IBE', 'H_NAM', 'Flota (아메리카 함대)', 800, 0.2, 'Iberia'),
('H_NLD', 'H_BAT', 'VOC Spice Route (향료 독점망)', 1200, 0.1, 'Dutch'), -- 자본주의적 효율성 (리스크 낮음, 수송량 많음)
('H_GBR', 'H_IND', 'EIC Cotton & Tea (면직물/홍차)', 1500, 0.1, 'British'),
('H_GBR', 'H_NAM', 'Colonial Trade (대서양 상업망)', 1000, 0.1, 'British');