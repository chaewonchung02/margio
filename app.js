/* 마지오 MARGIO · 품목 분류 → 관세 분석 → 가격 협상
   세율과 금액은 규칙표·수식으로만 계산하고, AI는 품목 분류와 메일 초안에만 써요.
   AI(claude.use("sample"))가 없으면 키워드 규칙과 기본 템플릿으로 동작해요.
   UX 참고: 토스(리스트 행, 하단 고정 버튼, 토스트·되돌리기, 숫자 모션), Ramp(인사이트 알림) */
{
const CODES = [
  { hts: "8480.49.0010", kr: "8480.49-0000", name: "주철관 원심주조용 금형", grp: "금형", annex: "부속서 III", src: "2026년 4월·6월 부속서 III 목록", icon: "pipe" },
  { hts: "8480.71.8045", kr: "8480.71-0000", name: "고무·플라스틱용 사출 금형", grp: "금형", annex: "부속서 III", src: "2026년 4월·6월 부속서 III 목록", icon: "inject" },
  { hts: "8480.71.8060", kr: "8480.71-0000", name: "고무·플라스틱용 압축 금형", grp: "금형", annex: "부속서 III", src: "2026년 4월·6월 부속서 III 목록", icon: "press" },
  { hts: "8480.79.9010", kr: "8480.79-0000", name: "고무·플라스틱용 블로우 금형", grp: "금형", annex: "부속서 III", src: "2026년 4월·6월 부속서 III 목록", icon: "bottle" },
  { hts: "8480.41.00", kr: "8480.41-0000", name: "금속용 사출·압축 금형 (다이캐스팅)", grp: "금형", annex: "미검증 세율 가정", src: "부속서 미등재 (추론, 확인 필요)", icon: "cast" },
  { hts: "8480.20.00", kr: "8480.20-0000", name: "몰드베이스", grp: "금형", annex: "미검증 세율 가정", src: "부속서 미등재 (추론, 확인 필요)", icon: "base" },
  { hts: "8480.49.0090", kr: "8480.49-0000", name: "금속용 금형 (원심주조 외 기타)", grp: "금형", annex: "미검증 세율 가정", src: "부속서 미등재 (추론, 확인 필요)", icon: "cast" },
  { hts: "8480.79.9090", kr: "8480.79-0000", name: "고무·플라스틱용 금형 (블로우 외 기타)", grp: "금형", annex: "미검증 세율 가정", src: "부속서 미등재 (추론, 확인 필요)", icon: "inject" },
  { hts: "8480.10.00", kr: "8480.10-0000", name: "금속 주조용 주형틀 (플라스크)", grp: "금형", annex: "미검증 세율 가정", src: "부속서 미등재 (추론, 확인 필요)", icon: "base" },
  { hts: "8480.30.00", kr: "8480.30-0000", name: "주형용 모형 (패턴)", grp: "금형", annex: "미검증 세율 가정", src: "부속서 미등재 (추론, 확인 필요)", icon: "cast" },
  { hts: "8480.50.00", kr: "8480.50-0000", name: "유리 성형용 금형", grp: "금형", annex: "미검증 세율 가정", src: "부속서 미등재 (추론, 확인 필요)", icon: "bottle" },
  { hts: "8480.60.00", kr: "8480.60-0000", name: "광물 성형용 금형 (콘크리트·세라믹)", grp: "금형", annex: "미검증 세율 가정", src: "부속서 미등재 (추론, 확인 필요)", icon: "press" },
  { hts: "8207.30.6095", kr: "8207.30-0000", name: "프레스·스탬핑·펀칭 금형 (다이)", grp: "프레스 금형·다이", annex: "부속서 III", src: "2026년 4월·6월 부속서 III 목록 (8207.30.6062도 등재)", icon: "die" },
  { hts: "8207.20.0070", kr: "8207.20-0000", name: "금속 인발·압출용 다이", grp: "프레스 금형·다이", annex: "부속서 III", src: "2026년 4월·6월 부속서 III 목록", icon: "die" },
  { hts: "7318.15.80", kr: "7318.15-0000", name: "철강 볼트·나사 (지름 6mm 이상)", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.15.60", kr: "7318.15-0000", name: "철강 볼트·나사 (지름 6mm 미만)", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.16.00", kr: "7318.16-0000", name: "철강 너트", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.22.00", kr: "7318.22-0000", name: "철강 와셔", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "8481.90.9060", kr: "8481.90-0000", name: "밸브 몸체 (바디)", grp: "밸브", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (알루미늄 파생)", icon: "valve" },
  { hts: "8481.90.9085", kr: "8481.90-0000", name: "밸브·콕 부품 (기타)", grp: "밸브", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (알루미늄 파생)", icon: "valve" },
  { hts: "8481.80", kr: "8481.80-0000", name: "산업용 밸브 완제품", grp: "밸브", annex: "미검증 세율 가정", src: "부속서 미등재 (추론, 확인 필요)", icon: "valve" },
  { hts: "8413.81.00", kr: "8413.81-0000", name: "액체용 펌프 (기타)", grp: "펌프", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "pump" },
  { hts: "8413.91.9096", kr: "8413.91-0000", name: "펌프 부품 (기타)", grp: "펌프", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "pump" },
  { hts: "8413.70", kr: "8413.70-0000", name: "원심펌프 완제품", grp: "펌프", annex: "미검증 세율 가정", src: "부속서 미등재 (추론, 확인 필요)", icon: "pump" },
  { hts: "8482.10.5068", kr: "8482.10-0000", name: "볼베어링 (기타)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.10.5012", kr: "8482.10-0000", name: "리니어 볼베어링", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.99.35", kr: "8482.99-0000", name: "볼베어링 부품 (기타)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8483.40.90", kr: "8483.40-0000", name: "기어·기어링 (기타)", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.10.50", kr: "8483.10-0000", name: "전동축 (기타)", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.50.90", kr: "8483.50-0000", name: "플라이휠·풀리 (기타)", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.60.80", kr: "8483.60-0000", name: "축 커플링 (유니버설 조인트 제외)", grp: "기어·동력전달", annex: "부속서 III", src: "2026년 4월·6월 부속서 III 목록", icon: "gear" },
  { hts: "8483.90.20", kr: "8483.90-0000", name: "하우징 베어링 유닛 부품", grp: "기어·동력전달", annex: "부속서 III", src: "2026년 4월·6월 부속서 III 목록", icon: "gear" },
  { hts: "8207.30.6062", kr: "8207.30-0000", name: "프레스·스탬핑·펀칭 금형 (통계 6062)", grp: "프레스 금형·다이", annex: "부속서 III", src: "2026년 4월·6월 부속서 III 목록", icon: "die" },
  { hts: "7318.11.00", kr: "7318.11-0000", name: "철강 코치 스크루", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.12.00", kr: "7318.12-0000", name: "철강 목재용 나사", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.13.00", kr: "7318.13-0000", name: "철강 스크루 훅·스크루 링", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.14.10", kr: "7318.14-0000", name: "철강 셀프태핑 나사 (지름 6mm 미만)", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.14.50", kr: "7318.14-0000", name: "철강 셀프태핑 나사 (지름 6mm 이상)", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.15.20", kr: "7318.15-0000", name: "철강 볼트 (너트·와셔와 함께 수입)", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.15.40", kr: "7318.15-0000", name: "철강 머신 스크루", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.15.50", kr: "7318.15-0000", name: "철강 스터드 볼트", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.19.00", kr: "7318.19-0000", name: "철강 나사류 (기타)", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.21.00", kr: "7318.21-0000", name: "철강 스프링 와셔·잠금 와셔", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.23.00", kr: "7318.23-0000", name: "철강 리벳", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.24.00", kr: "7318.24-0000", name: "철강 코터·코터 핀", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "7318.29.00", kr: "7318.29-0000", name: "철강 비나사 체결구 (기타)", grp: "볼트·너트", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록 (철강 파생)", icon: "bolt" },
  { hts: "8413.91.9055", kr: "8413.91-0000", name: "유압 펌프 부품 (플루이드 엔드 블록)", grp: "펌프", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "pump" },
  { hts: "8413.91.9060", kr: "8413.91-0000", name: "유압 펌프 부품 (기타)", grp: "펌프", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "pump" },
  { hts: "8482.10.5004", kr: "8482.10-0000", name: "볼베어링 (연삭 전)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.10.5008", kr: "8482.10-0000", name: "스러스트 볼베어링", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.10.5016", kr: "8482.10-0000", name: "앵귤러 콘택트 베어링 (휠 허브, 플랜지형)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.10.5024", kr: "8482.10-0000", name: "앵귤러 콘택트 베어링 (휠 허브, 비플랜지형)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.10.5028", kr: "8482.10-0000", name: "앵귤러 콘택트 볼베어링 (기타)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.10.5032", kr: "8482.10-0000", name: "단열 레이디얼 볼베어링 (최대 용량형)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.10.5036", kr: "8482.10-0000", name: "단열 레이디얼 볼베어링 (외경 9mm 미만)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.10.5052", kr: "8482.10-0000", name: "단열 레이디얼 볼베어링 (외경 52~100mm)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.10.5056", kr: "8482.10-0000", name: "단열 레이디얼 볼베어링 (외경 100mm 초과)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.10.5060", kr: "8482.10-0000", name: "복열 레이디얼 볼베어링", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.10.5064", kr: "8482.10-0000", name: "레이디얼 볼베어링 (기타)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.20.0064", kr: "8482.20-0000", name: "테이퍼 롤러 베어링 세트 (컵 외경 203~305mm)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.20.0067", kr: "8482.20-0000", name: "테이퍼 롤러 베어링 세트 (컵 외경 305mm 초과)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.20.0090", kr: "8482.20-0000", name: "테이퍼 롤러 콘 어셈블리 (203mm 초과)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.99.05", kr: "8482.99-0000", name: "볼베어링 내륜·외륜", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.99.15", kr: "8482.99-0000", name: "테이퍼 롤러 베어링 내륜·외륜", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.99.25", kr: "8482.99-0000", name: "기타 베어링 내륜·외륜", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.99.45", kr: "8482.99-0000", name: "테이퍼 롤러 베어링 부품 (기타)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8482.99.65", kr: "8482.99-0000", name: "볼·롤러 베어링 부품 (기타)", grp: "베어링", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "bearing" },
  { hts: "8483.10.1010", kr: "8483.10-0000", name: "철강 전동축 (통계 1010)", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.10.1050", kr: "8483.10-0000", name: "철강 전동축 (통계 1050)", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.20.40", kr: "8483.20-0000", name: "하우징 베어링 (플랜지·테이크업·카트리지·행거형)", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.20.80", kr: "8483.20-0000", name: "하우징 베어링 (기타)", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.30.40", kr: "8483.30-0000", name: "베어링 하우징 (베어링 없음)", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.30.80", kr: "8483.30-0000", name: "베어링 하우징 (기타)", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.40.10", kr: "8483.40-0000", name: "기어·기어링 (통계 40.10)", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.40.5020", kr: "8483.40-0000", name: "풍력 터빈용 기어박스·변속기", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.50.60", kr: "8483.50-0000", name: "플라이휠·풀리", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.60.40", kr: "8483.60-0000", name: "클러치·축 이음", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.90.30", kr: "8483.90-0000", name: "전동축·기어 부품", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.90.50", kr: "8483.90-0000", name: "플라이휠·풀리 부품", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.90.5020", kr: "8483.90-0000", name: "풍력 터빈 기어박스 부품", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (알루미늄 파생)", icon: "gear" },
  { hts: "8483.90.70", kr: "8483.90-0000", name: "하우징 베어링 부품", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8483.90.80", kr: "8483.90-0000", name: "동력전달 장치 부품 (기타)", grp: "기어·동력전달", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8477.10.90", kr: "8477.10-0000", name: "사출성형기 (기타)", grp: "성형기·공작기계", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8477.10.30", kr: "8477.10-0000", name: "신발 제조용 사출성형기", grp: "성형기·공작기계", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8477.90.25", kr: "8477.90-0000", name: "사출성형기 부품 (베이스·플래튼·클램프 실린더 등)", grp: "성형기·공작기계", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8477.90.8601", kr: "8477.90-0000", name: "고무·플라스틱 가공기계 부품 (기타)", grp: "성형기·공작기계", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8457.10.00", kr: "8457.10-0000", name: "머시닝센터", grp: "성형기·공작기계", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8455.30.00", kr: "8455.30-0000", name: "압연기용 롤", grp: "성형기·공작기계", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8455.90.80", kr: "8455.90-0000", name: "압연기 부품 (기타)", grp: "성형기·공작기계", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8454.20.0010", kr: "8454.20-0000", name: "제강용 주괴 주형·레이들 (통계 0010)", grp: "성형기·공작기계", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "cast" },
  { hts: "8428.70.00", kr: "8428.70-0000", name: "산업용 로봇", grp: "산업설비·공조", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8428.33.00", kr: "8428.33-0000", name: "벨트 컨베이어", grp: "산업설비·공조", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8428.39.00", kr: "8428.39-0000", name: "연속식 컨베이어 (기타)", grp: "산업설비·공조", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8421.29.00", kr: "8421.29-0000", name: "액체 여과·정제기 (기타)", grp: "산업설비·공조", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "pump" },
  { hts: "8424.89.90", kr: "8424.89-0000", name: "분사·분무 기기 (기타)", grp: "산업설비·공조", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "pump" },
  { hts: "8417.90.00", kr: "8417.90-0000", name: "산업용 노(爐) 부품", grp: "산업설비·공조", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8474.90.00", kr: "8474.90-0000", name: "광물 가공기계 부품", grp: "산업설비·공조", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8479.90.95", kr: "8479.90-0000", name: "기타 산업기계 부품 (8479.90.95)", grp: "산업설비·공조", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8504.23.00", kr: "8504.23-0000", name: "대형 변압기 (10,000kVA 초과)", grp: "산업설비·공조", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8415.82.01", kr: "8415.82-0000", name: "에어컨 (냉동기 내장, 기타)", grp: "산업설비·공조", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8415.90.80", kr: "8415.90-0000", name: "에어컨 부품", grp: "산업설비·공조", annex: "부속서 III", src: "2026년 6월 부속서 III 목록 (철강 파생)", icon: "machine" },
  { hts: "8412.21.00", kr: "8412.21-0000", name: "유압 실린더 (직선 작동형)", grp: "유압·압축기·모터", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "pump" },
  { hts: "8412.29.80", kr: "8412.29-0000", name: "유압 기관 (기타)", grp: "유압·압축기·모터", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "pump" },
  { hts: "8412.90.9075", kr: "8412.90-0000", name: "유압·공압 기관 부품", grp: "유압·압축기·모터", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (알루미늄 파생)", icon: "pump" },
  { hts: "8414.80.16", kr: "8414.80-0000", name: "공기 압축기 (회전식 등)", grp: "유압·압축기·모터", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "pump" },
  { hts: "8414.90.41", kr: "8414.90-0000", name: "공기·가스 압축기 부품", grp: "유압·압축기·모터", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "pump" },
  { hts: "8501.53.80", kr: "8501.53-0000", name: "대형 교류 전동기 (75kW 초과)", grp: "유압·압축기·모터", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8503.00.95", kr: "8503.00-0000", name: "전동기·발전기 부품 (기타)", grp: "유압·압축기·모터", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8467.29.00", kr: "8467.29-0000", name: "전동 수공구 (기타)", grp: "유압·압축기·모터", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8487.90.0080", kr: "8487.90-0000", name: "기타 기계 부품 (비전기)", grp: "유압·압축기·모터", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "gear" },
  { hts: "8479.90.85", kr: "8479.90-0000", name: "기타 산업기계 부품 (8479.90.85)", grp: "유압·압축기·모터", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (철강 파생)", icon: "machine" },
  { hts: "7307.19.90", kr: "7307.19-0000", name: "주조 관이음쇠 (기타)", grp: "관이음·플랜지", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "pipe" },
  { hts: "7307.21.50", kr: "7307.21-0000", name: "스테인리스 플랜지 (단조 외)", grp: "관이음·플랜지", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "pipe" },
  { hts: "7307.91.50", kr: "7307.91-0000", name: "철강 플랜지 (기타)", grp: "관이음·플랜지", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "pipe" },
  { hts: "7307.93.30", kr: "7307.93-0000", name: "맞대기 용접식 관이음쇠", grp: "관이음·플랜지", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "pipe" },
  { hts: "7307.99.50", kr: "7307.99-0000", name: "철강 관이음쇠 (기타)", grp: "관이음·플랜지", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "pipe" },
  { hts: "7320.10.90", kr: "7320.10-0000", name: "판 스프링 (기타)", grp: "스프링·체인·단조품", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "spring" },
  { hts: "7320.20.50", kr: "7320.20-0000", name: "코일 스프링 (기타)", grp: "스프링·체인·단조품", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "spring" },
  { hts: "7320.90.50", kr: "7320.90-0000", name: "스프링 (기타)", grp: "스프링·체인·단조품", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "spring" },
  { hts: "7315.11.00", kr: "7315.11-0000", name: "롤러 체인", grp: "스프링·체인·단조품", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "spring" },
  { hts: "7326.19.00", kr: "7326.19-0000", name: "단조·형단조 철강 제품 (기타)", grp: "스프링·체인·단조품", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "cast" },
  { hts: "7325.99.50", kr: "7325.99-0000", name: "주조 철강 제품 (기타)", grp: "스프링·체인·단조품", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "cast" },
  { hts: "7326.90.8688", kr: "7326.90-0000", name: "기타 철강 제품", grp: "스프링·체인·단조품", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "cast" },
  { hts: "7308.90.95", kr: "7308.90-0000", name: "철강 구조물 (기타)", grp: "스프링·체인·단조품", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "cast" },
  { hts: "7616.99.5190", kr: "7616.99-0000", name: "알루미늄 제품 (기타)", grp: "알루미늄 제품", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "cast" },
  { hts: "7616.10.9090", kr: "7616.10-0000", name: "알루미늄 못·나사·리벳 등 (기타)", grp: "알루미늄 제품", annex: "부속서 I-A", src: "2026년 4월 부속서 I-A 목록", icon: "bolt" },
  { hts: "7616.99.5140", kr: "7616.99-0000", name: "알루미늄 제품 (통계 5140)", grp: "알루미늄 제품", annex: "부속서 I-B", src: "2026년 4월 부속서 I-B 목록 (알루미늄 파생)", icon: "cast" }
];
const GRPS = [...new Set(CODES.map((c) => c.grp))];
const RATES0 = { "부속서 I-A": [.5, .5], "부속서 I-B": [.25, .25], "부속서 III": [.15, .25], "미검증 세율 가정": [.125, .125] };
const THR = .15, D28 = new Date(2028, 0, 1);
/* 예시 회사: (가상) 이화정밀금형 · 직원 10명
   - 단가 = 금형 무게(가정) × 2025년 한국→미국 kg당 실제 수출단가 (UN Comtrade, 한국 관세청 보고치)
     848071 $19.70/kg · 848079 $22.67/kg · 848041 $11.88/kg · 848020 $2.58/kg · 820730 $11.03/kg
   - 원가 = 단가 × 94.4% (금형 업종 평균 제조원가 78.8% + 판관비 15.6%, 2025 뿌리산업 실태조사 · 영업이익률 5.6%)
   - 규모 = 10명 × 1인당 매출 2.43억 원(업종 평균) = 연 24억 원, 미국 비중 30%(가정)
   - DDP 품목은 지금 관세(2026년 세율)를 이미 판매가에 얹어 받고 있다고 봐요(incl). 2028년 인상분이 새 부담이에요. */
const SAMPLE = [
  ["가전 하우징 사출금형", "냉장고 외장 하우징을 만드는 플라스틱 사출금형. 약 5톤.", "8480.71-0000", "8480.71.8045", .90, 98509, 92993, "A사 (가전)", 2, "ok"],
  ["화장품 용기 다캐비티 사출금형", "화장품 뚜껑을 한 번에 여러 개 찍는 다캐비티 플라스틱 사출금형. 약 1.8톤.", "8480.71-0000", "8480.71.8045", .88, 35463, 33477, "C사 (화장품·음료)", 3, "ai"],
  ["자동차 도어 프레스 금형", "자동차 도어 패널을 찍어내는 프레스(스탬핑) 금형. 금속 판재용. 약 9톤.", "8207.30-0000", "8207.30.6095", .97, 99236, 93679, "B사 (자동차부품)", 1, "ai"],
  ["PET 병 블로우 금형", "PET 음료병을 부풀려 만드는 블로우 금형. 약 0.9톤.", "8480.79-0000", "8480.79.9010", .90, 20404, 19261, "C사 (화장품·음료)", 2, "ai"],
  ["알루미늄 다이캐스팅 금형", "알루미늄 하우징 다이캐스팅 금형. 녹인 금속을 주입. 약 2.5톤.", "8480.41-0000", "8480.41.00", .95, 29712, 28048, "B사 (자동차부품)", 1, "ok"],
  ["몰드베이스", "사출금형용 몰드베이스 (금형 틀만). 약 1.2톤.", "8480.20-0000", "8480.20.00", .98, 3091, 2918, "A사 (가전)", 6, "ok"]
];
const BUYERS = {
  "A사 (가전)": { c1: "#3DDC97", c2: "#0FA968", g: "fridge", city: "미국 켄터키", term: "DDP" },
  "B사 (자동차부품)": { c1: "#5B9DFF", c2: "#1E5BE6", g: "car", city: "미국 미시간", term: "FCA", note: "자동차 부품 회사지만 우리가 파는 건 부품을 찍는 금형(8480·8207)이에요. 그래서 자동차 232조(부품 15%)가 아니라 금속 232조 부속서가 붙어요." },
  "C사 (화장품·음료)": { c1: "#FF8DB8", c2: "#E8457F", g: "beauty", city: "미국 뉴저지", term: "FOB" }
};
const FX0 = 1333.7; /* 2026.12.1 서울외국환중개 매매기준율 */
const DATA_VER = 5;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const unitUSD = (n) => Number.isFinite(n) ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) : "산출 보류";
const targetUSD = (n) => unitUSD(Math.ceil((n - 1e-9) * 100) / 100);
const usdx = (n) => !Number.isFinite(n) ? "산출 보류" : (n < 0 ? "-" : "") + "$" + Math.round(Math.abs(n)).toLocaleString("en-US");
const krw = (n) => { if (!Number.isFinite(n)) return "산출 보류"; const v = Math.round(Math.abs(n) * (S.fx || FX0)), sg = n < 0 ? "-" : ""; if (v >= 1e8) { const e = Math.floor(v / 1e8), m = Math.round((v % 1e8) / 1e4); return `${sg}${e}억${m ? " " + m.toLocaleString() + "만" : ""}원`; } if (v >= 1e4) return `${sg}${Math.round(v / 1e4).toLocaleString()}만원`; return `${sg}${v.toLocaleString()}원`; };
const usd = (n) => (typeof S !== "undefined" && S.cur === "krw") ? krw(n) : usdx(n);
const pct = (n) => { if (!Number.isFinite(n)) return "산출 보류"; const v = n * 100; return (Math.abs(v % 1) > 0.05 ? v.toFixed(1) : Math.round(v)) + "%"; };
const money = (n) => `<span class="${n < 0 ? "neg-v" : ""}">${usd(n)}</span>`;
const ic = (name, cls = "") => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const code = (h) => CODES.find((c) => c.hts === h) || { hts: h || "미입력", kr: "", name: "지원 범위 밖", grp: "미지원", annex: "미지원", src: "코드·세율 확인 필요", icon: "alert", unsupported: true };
/* 72·73·74·76류(철강·구리·알루미늄 제품)는 금속 무게 기준 없이 그대로, 그 밖의 I-B·III 물건은 금속 15% 미만이면 일반 트랙 */
const NOTHR = /^(72|73|74|76)/;
const hasThr = (c) => (c.annex === "부속서 III" || c.annex === "부속서 I-B") && !NOTHR.test(c.hts);
const track = (c, metal) => hasThr(c) && metal < THR ? "미검증 세율 가정" : c.annex;
const ruleText = (c, metal) => c.annex === "미검증 세율 가정" ? "부속서 미등재만으로 다른 관세가 확정되지는 않아요. 기존 12.5%는 비교용 미검증 가정으로만 유지해요."
  : !hasThr(c) ? `${c.annex}는 금속 무게 기준 없이 전체 가격에 매겨요.`
  : `금속 무게 ${fmtM(metal)}${metal >= THR ? "가 기준(15%) 이상이라 부속서에 남아요." : "가 기준(15%) 미만이라 부속서에서 빠져 일반 트랙이 돼요."}`;
const ruleShort = (c, metal) => hasThr(c) ? `금속 ${fmtM(metal)} ${metal >= THR ? "≥ 15% → 부속서 유지" : "< 15% → 일반 트랙"}<br>` : c.annex === "부속서 I-A" ? "I-A는 금속 무게 기준 없음<br>" : "";
const CN = () => (S.company && S.company.name) || "이화정밀금형";
const CNfull = () => (S.company && S.company.name) || "(가상) 이화정밀금형";
const CNen = () => (S.company && (S.company.en || S.company.name)) || "Ewha Precision Mold (sample company)";
const tile = (it) => `<span class="tile">${ic(code(it.hts).icon)}</span>`;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 규칙 분류 (AI가 없을 때) ---------- */
const RULES = [
  [/(성형기|사출기).*(부품|플래튼|베이스|클램프)/, "8477.90.25", "사출성형기 부품(베이스·플래튼 등)으로 봤어요.", 1],
  [/사출성형기|사출기|성형기계/, "8477.10.90", "금형이 아니라 금형을 거는 사출성형기로 봤어요. 6월 부속서 III라 2028년에 올라요.", 1],
  [/머시닝|공작기계|CNC/i, "8457.10.00", "머시닝센터로 봤어요.", 1],
  [/압연롤|압연기/, "8455.30.00", "압연기용 롤로 봤어요.", 1],
  [/로봇/, "8428.70.00", "산업용 로봇으로 봤어요.", 1],
  [/컨베이어/, "8428.33.00", "벨트 컨베이어로 봤어요. 벨트식이 아니면 8428.39예요.", 1],
  [/변압기/, "8504.23.00", "대형 변압기로 봤어요. 10,000kVA 이하면 목록 밖일 수 있어요.", 1],
  [/에어컨|공조/, "8415.82.01", "에어컨(냉동기 내장)으로 봤어요. 6월에 가정용 공조가 부속서 III에 들어갔어요.", 1],
  [/유압실린더|실린더/, "8412.21.00", "유압 실린더로 봤어요.", 1],
  [/압축기.*부품|컴프레서.*부품/, "8414.90.41", "압축기 부품으로 봤어요.", 1],
  [/공기압축기|압축기|컴프레서/, "8414.80.16", "공기 압축기로 봤어요.", 1],
  [/모터.*부품|전동기.*부품/, "8503.00.95", "전동기 부품으로 봤어요.", 1],
  [/모터|전동기/, "8501.53.80", "75kW 넘는 대형 교류 전동기로 봤어요. 작은 모터는 목록 밖일 수 있어요.", 1],
  [/플랜지/, "7307.91.50", "철강 플랜지로 봤어요. 스테인리스면 7307.21이에요.", 1],
  [/관이음|엘보|티이음|레듀서/, "7307.99.50", "철강 관이음쇠로 봤어요. 맞대기 용접식이면 7307.93이에요.", 1],
  [/판스프링/, "7320.10.90", "판 스프링으로 봤어요.", 1],
  [/스프링/, "7320.20.50", "코일 스프링으로 봤어요.", 1],
  [/체인/, "7315.11.00", "롤러 체인으로 봤어요.", 1],
  [/단조/, "7326.19.00", "단조 철강 제품으로 봤어요.", 1],
  [/주물|주조품/, "7325.99.50", "주조 철강 제품으로 봤어요.", 1],
  [/알루미늄(제품|부품|프레임|브래킷)/, "7616.99.5190", "알루미늄 제품으로 봤어요. 76류라 금속 무게 기준 없이 매겨요.", 1],
  [/프레스|스탬핑|펀칭|프로그레시브|판금/, "8207.30.6095", "금속 판재를 눌러 찍는 프레스(스탬핑) 금형이라 8480이 아니라 8207.30 공구로 봤어요."],
  [/인발|압출다이|압출금형/, "8207.20.0070", "금속을 뽑아내거나 밀어내는 인발·압출 다이로 봤어요."],
  [/와셔/, "7318.22.00", "철강 와셔로 봤어요."],
  [/너트/, "7318.16.00", "철강 너트로 봤어요."],
  [/볼트|나사|스크류|스크루/, "7318.15.80", "철강 볼트·나사로 봤어요. 지름이 6mm 미만이면 7318.15.60이에요."],
  [/밸브(바디|몸체)/, "8481.90.9060", "밸브 몸체(바디)만 따로 파는 경우로 봤어요."],
  [/밸브.*(부품|시트|디스크|스템)/, "8481.90.9085", "밸브 부품으로 봤어요."],
  [/밸브/, "8481.80", "완성된 산업용 밸브로 봤어요. 완제품은 부속서에 없지만 부품은 I-B예요."],
  [/임펠러|펌프.*(부품|케이싱)/, "8413.91.9096", "펌프 부품으로 봤어요."],
  [/원심펌프/, "8413.70", "원심펌프 완제품으로 봤어요."],
  [/펌프/, "8413.81.00", "기타 액체용 펌프로 봤어요."],
  [/레이스|베어링.*(부품|리테이너)/, "8482.99.35", "베어링 부품으로 봤어요."],
  [/리니어/, "8482.10.5012", "리니어 볼베어링으로 봤어요."],
  [/베어링/, "8482.10.5068", "볼베어링으로 봤어요."],
  [/커플링/, "8483.60.80", "축 커플링으로 봤어요."],
  [/풀리|플라이휠/, "8483.50.90", "풀리·플라이휠로 봤어요."],
  [/샤프트|전동축/, "8483.10.50", "동력을 전하는 전동축으로 봤어요."],
  [/기어|감속기/, "8483.40.90", "기어·기어링으로 봤어요."],
  [/유리병|유리용|유리성형/, "8480.50.00", "유리를 성형하는 금형으로 봤어요."],
  [/콘크리트|세라믹|석고|광물/, "8480.60.00", "광물(콘크리트·세라믹) 성형용 금형으로 봤어요."],
  [/플라스크|주형틀/, "8480.10.00", "금속 주조용 주형틀로 봤어요."]
];
function ruleClassify(desc, kr) {
  const t = String(desc).replace(/\s/g, "");
  let hts = "", reason = "", ask = "사출인지 압축인지, 플라스틱용인지 금속용인지 확인해 주세요.", need = false;
  const isMold = /금형|몰드|mold/i.test(t);
  const hit = RULES.find(([re, , , noMold]) => re.test(t) && !(noMold && isMold));
  if (hit) { hts = hit[1]; reason = hit[2]; const g = code(hts).grp; if (g !== "금형") ask = g === "프레스 금형·다이" ? "금속 판재를 찍는 금형인지(8207), 플라스틱·고무용 금형인지(8480) 확인해 주세요." : "재질(철강·알루미늄)과 금속 무게, 완제품인지 부품인지 확인해 주세요."; }
  else if (/다이캐스팅|알루미늄|금속용|아연|녹인금속/.test(t)) { hts = "8480.41.00"; reason = "녹인 금속을 넣는 다이캐스팅 금형이라 금속용 금형으로 봤어요."; }
  else if (/몰드베이스/.test(t)) { hts = "8480.20.00"; reason = "금형 본체가 아니라 몰드베이스(틀)로 봤어요."; }
  else if (/블로우|PET|병/.test(t)) { hts = "8480.79.9010"; reason = "병을 부풀려 만드는 블로우 금형으로 봤어요."; }
  else if (/주철관|원심/.test(t)) { hts = "8480.49.0010"; reason = "주철관 원심주조용 금형으로 봤어요."; }
  else if (/압축|패킹/.test(t)) { hts = "8480.71.8060"; reason = "눌러서 찍어내는 압축 성형 금형으로 봤어요."; }
  else if (/사출|플라스틱|injection/i.test(t)) { hts = "8480.71.8045"; reason = "'사출'이나 '플라스틱'이 보여서 플라스틱용 사출 금형으로 봤어요."; }
  if (!hts) { need = true; const k = kr && CODES.find((c) => c.kr === kr); hts = k ? k.hts : "8480.71.8045"; reason = `설명에서 금형 종류나 품목을 알 수 있는 단서를 못 찾았어요.${k ? " 한국 HS에 맞는 첫 후보를 임시로 넣었어요." : " 임시로 사출 금형 코드를 넣었어요."} 설명을 보완해 주세요.`; ask = "무엇을 만드는 금형인지(사출·압축·다이캐스팅·프레스 등), 재질과 완제품 여부를 적어 주세요."; }
  if (/교체|코어|캐비티세트/.test(t)) reason += " 금형 부품 세트라 부품 코드로 따로 볼 수도 있어요.";
  if (!need && kr && code(hts).kr !== kr) { const alt = CODES.find((c) => c.kr === kr); if (alt) { hts = alt.hts; reason += " 한국 HS 코드에 맞춰 조정했어요."; } }
  return { hts, confidence: null, reason, ask, by: "rule", need };
}

/* ---------- 상태 ---------- */
const fresh = () => ({
  items: SAMPLE.map(([name, desc, kr, hts, metal, price, cost, buyer, qty, status], i) => {
    const r = ruleClassify(desc, kr);
    const ddp = (BUYERS[buyer] || {}).term === "DDP";
    return { id: "s" + i, name, desc, kr, hts, aiHts: hts, metal, price, cost, buyer, qty, status, payer: ddp ? "us" : "buyer", incl: ddp, conf: null, need: r.need, reason: r.reason, ask: r.ask, by: "rule" };
  }),
  rates: JSON.parse(JSON.stringify(RATES0)),
  sel: "s2", open: {}, buyer: "A사 (가전)", basis: "inc", ratio: 50, filter: "all", q: "", sort: "inc", lossOnly: false, mailed: {}, notify: { rate: true, dday: true, weekly: false, voucher: false, ch: "카카오 알림톡" }, big: false, cur: "usd", fx: FX0, fxr: { q: FX0, pre: 30, hedge: 0, hr: FX0 }, myEvents: [], calY: 0, calM: -1, calSel: "", newsF: "all"
});
let S = fresh();
try { const v = JSON.parse(localStorage.getItem("margio-v3") || "null"); if (v && Array.isArray(v.items)) {
  if ((v.dataVer || 1) < DATA_VER) { const f = fresh(), own = v.items.filter((x) => !/^s\d+$/.test(x.id)); v.items = [...f.items, ...own]; v.buyer = f.buyer; v.sel = f.sel; v.mailed = {}; v.open = {}; v.fx = f.fx; v.fxr = f.fxr; v.alt = null; }
  if (v.rates && v.rates["일반(301조)"]) { v.rates["미검증 세율 가정"] = v.rates["일반(301조)"]; delete v.rates["일반(301조)"]; }
  S = { ...S, ...v }; } } catch (e) { }
if (S.dataVer !== DATA_VER) { S.dataVer = DATA_VER; try { localStorage.setItem("margio-v3", JSON.stringify(S)); } catch (e) { } }
const save = () => { try { localStorage.setItem("margio-v3", JSON.stringify(S)); } catch (e) { } };

/* ---------- 바이어 로고 (가상 회사, 토스식 둥근 네모 + 업종 그림) ---------- */
const BG = {
  car: '<path d="M5 15.5l1.6-4.6A2.5 2.5 0 0 1 9 9.2h6a2.5 2.5 0 0 1 2.4 1.7l1.6 4.6v3a1 1 0 0 1-1 1h-1.2a1 1 0 0 1-1-1v-1H7.2v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z" fill="#fff"/><circle cx="8.3" cy="15.6" r="1.3" fill="var(--c2)"/><circle cx="15.7" cy="15.6" r="1.3" fill="var(--c2)"/><path d="M7.7 13.3l.9-2.4h6.8l.9 2.4z" fill="var(--c2)" opacity=".45"/>',
  fridge: '<rect x="7" y="3.5" width="10" height="17" rx="2.4" fill="#fff"/><rect x="7" y="9" width="10" height="1.4" fill="var(--c2)" opacity=".5"/><rect x="9" y="5.4" width="1.4" height="2.4" rx=".7" fill="var(--c2)"/><rect x="9" y="11.8" width="1.4" height="3.4" rx=".7" fill="var(--c2)"/>',
  beauty: '<rect x="9" y="11" width="6" height="9.5" rx="1.6" fill="#fff"/><path d="M10 11V7.2L14 4.5V11z" fill="#fff" opacity=".85"/><rect x="9" y="13.2" width="6" height="1.2" fill="var(--c2)" opacity=".45"/>',
  medical: '<path d="M10 4.5h4v5.5h5.5v4H14v5.5h-4V14H4.5v-4H10z" fill="#fff"/>',
  drink: '<path d="M10 3.5h4v2.2l1.8 2.4V19a1.5 1.5 0 0 1-1.5 1.5H9.7A1.5 1.5 0 0 1 8.2 19V8.1L10 5.7z" fill="#fff"/><rect x="8.2" y="11" width="7.6" height="4.2" fill="var(--c2)" opacity=".45"/>',
  ev: '<path d="M13.2 3.5L6.5 13.2h4.6l-1.3 7.3 6.7-9.7h-4.6z" fill="#fff"/>',
  dig: '<rect x="4" y="15" width="11" height="4.5" rx="2.2" fill="#fff"/><rect x="6" y="10.5" width="6" height="4.5" rx="1" fill="#fff"/><path d="M11.5 11.5l5-4.5 2.5 3.5-1.6 1-1.4-1.9-3.7 3.3z" fill="#fff" opacity=".9"/><path d="M17.6 11.4l2.4 1v3.2l-3-1.2z" fill="#fff"/>',
  plant: '<path d="M4 20V11l4.5 3V11l4.5 3V8h3.5v-3.5h2.5V20z" fill="#fff"/><rect x="7" y="16.5" width="2" height="2" rx=".5" fill="var(--c2)" opacity=".5"/><rect x="11" y="16.5" width="2" height="2" rx=".5" fill="var(--c2)" opacity=".5"/>',
  all: '<rect x="5" y="5" width="6" height="6" rx="1.8" fill="#fff"/><rect x="13" y="5" width="6" height="6" rx="1.8" fill="#fff" opacity=".75"/><rect x="5" y="13" width="6" height="6" rx="1.8" fill="#fff" opacity=".75"/><rect x="13" y="13" width="6" height="6" rx="1.8" fill="#fff" opacity=".5"/>'
};
const splitBuyer = (b) => { const m = String(b).match(/^(.+?)\s*\((.+)\)$/); return m ? [m[1], m[2]] : [String(b), ""]; };
function blogo(b, size = 44) {
  const k = b === "__all" ? { c1: "#4A5468", c2: "#191F28", g: "all" } : BUYERS[b];
  if (!k) { const n = splitBuyer(b)[0]; return `<span class="blogo" style="--c1:#B0B8C4;--c2:#8B95A1;width:${size}px;height:${size}px"><b>${esc(n.slice(0, 1))}</b></span>`; }
  return `<span class="blogo" style="--c1:${k.c1};--c2:${k.c2};width:${size}px;height:${size}px"><svg viewBox="0 0 24 24" aria-hidden="true">${BG[k.g]}</svg></span>`;
}

/* ---------- 계산 ---------- */
/* 관세 내는 쪽: us(우리·DDP) / buyer(바이어가 수입자·FCA·FOB·DAP) / ""(미확인 → 계산 보류) */
const payerOf = (it) => Object.prototype.hasOwnProperty.call(it, "payer") ? (["us", "buyer"].includes(it.payer) ? it.payer : "") : (S.company && ["us", "buyer"].includes(S.company.payer) ? S.company.payer : "");
const PYL = { us: "우리 회사 부담", buyer: "바이어 부담", "": "부담자 미확인" };
/* c* = 미국 통관 때 붙는 관세 전체, d*·inc = 그중 우리 회사가 직접 내는 몫, p* = 우리 이익 */
function decisionInput(it) {
  const c = code(it.hts), t = track(c, it.metal), rates = S.rates[t] || [NaN, NaN];
  return { sale: it.salePrice, customs: it.price, cost: it.cost, logistics: it.logistics ?? 0,
    qty: it.qty, payer: payerOf(it), nowRate: rates[0], futureRate: rates[1],
    passThrough: (it.indirectPct ?? 0) / 100, customsLink: it.customsLink ?? 0,
    variableCost: it.variableCost };
}
function migrateContracts() {
  S.items = S.items.map((it) => MargioEngine.migrateItem(it, (S.rates[track(code(it.hts), it.metal)] || [NaN])[0], payerOf(it)));
  S.logicVersion = 1;
}
migrateContracts(); save();
function calc(it) {
  const c = code(it.hts), t = track(c, it.metal), x = decisionInput(it), py = x.payer, mine = py === "us" ? 1 : 0;
  const n = MargioEngine.evaluate(x, { future: false }), f = MargioEngine.evaluate(x);
  const directFuture = MargioEngine.evaluate(x, { sale: x.sale });
  const q = it.qty, L = x.customs * x.nowRate, M = x.customs * x.futureRate;
  const issues = [];
  if (!n.valid || !f.valid) issues.push("입력 누락·범위 오류: " + [...new Set([...n.errors, ...f.errors])].join(", "));
  if (c.unsupported) issues.push("지원 범위 밖 HTS");
  if (it.status !== "ok" || it.need) issues.push("품목 분류 미확인");
  if (t === "미검증 세율 가정") issues.push("세율 근거 미검증");
  if (it.priceSource === "legacy-assumption") issues.push("기존 단가에서 계약가격을 추정함");
  const valid = n.valid && f.valid && !c.unsupported;
  return { c, t, now: x.nowRate, fut: x.futureRate, K: x.sale - x.cost - x.logistics, L, M, py, mine,
    add: x.sale - x.customs, sale: x.sale, futureSale: f.sale, base: x.customs * q, rev: n.revenue, futureRev: f.revenue,
    cNow: n.duty, cFut: f.duty, cInc: f.duty - n.duty, dNow: n.sellerDuty, dFut: f.sellerDuty,
    inc: f.sellerDuty - n.sellerDuty, indirectLoss: (x.sale - f.sale) * q,
    pNow: n.profit, pFut: f.profit, pFutDirect: directFuture.profit, contribution: f.contribution,
    thresholds: MargioEngine.thresholds(x), valid, issues, checked: valid && issues.length === 0 };
}
/* 적자 전환 = 지금 이익 0 이상 → 2028 이익 0 미만 (원래 적자인 품목은 빼요) */
const newLoss = (r) => r.pNow >= 0 && r.pFut < 0;
const fmtM = (m) => `${+(m * 100).toFixed(2)}%`;
const sum = (rows, f) => rows.reduce((a, x) => a + f(x), 0);
const todo = () => S.items.filter((x) => x.status !== "ok");

/* ---------- 공통 UI: 숫자 모션, 토스트, 하단 버튼 ---------- */
function countUp(el, to, fmt) {
  if (!Number.isFinite(to)) { el.textContent = "산출 보류"; delete el.dataset.v; return; }
  const from = +(el.dataset.v || 0); el.dataset.v = to;
  if (reduce || from === to) { el.innerHTML = fmt(to); return; }
  const t0 = performance.now(), dur = 600;
  const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.innerHTML = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
let toastT = 0;
function toast(msg, act, fn) {
  $("toastMsg").textContent = msg; const b = $("toastAct");
  b.hidden = !act; b.textContent = act || ""; b.onclick = () => { $("toast").hidden = true; if (fn) fn(); };
  $("toast").hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $("toast").hidden = true; }, 4000);
}
function renderCta(view) {
  const n = todo().length, btn = $("ctaBtn");
  if (view === "classify") {
    if (n) { btn.innerHTML = `다음 품목 확인하기 · ${n}개 남음`; btn.onclick = goNext; }
    else { btn.innerHTML = `관세 분석 보기 ${ic("next")}`; btn.onclick = () => { location.hash = "analysis"; }; }
  } else if (view === "analysis") { btn.innerHTML = `대응 전략 보기 ${ic("next")}`; btn.onclick = () => { location.hash = "strategy"; }; }
  else if (view === "strategy") { btn.innerHTML = `가격 협상하러 가기 ${ic("next")}`; btn.onclick = () => { location.hash = "negotiate"; }; }
  else if (view === "news") { btn.innerHTML = `${ic("chat")}이번 주 관세 소식 물어보기`; btn.onclick = () => { openChat(); ask("이번 주 관세 뉴스 중에 우리 회사에 중요한 거 알려줘요"); }; }
  else { btn.innerHTML = `${ic("spark")}이 조건으로 메일 쓰기`; btn.onclick = () => { $("draft").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); $("btnDraft").click(); }; }
  $("bottomCta").hidden = false;
}

/* ---------- 진행 단계 ---------- */
function renderJourney(view) {
  const ok = S.items.length - todo().length, rows = S.items.map((it) => ({ it, r: calc(it) }));
  const loss = rows.filter((x) => newLoss(x.r)).length, buyers = [...new Set(S.items.map((x) => x.buyer))], mailed = buyers.filter((b) => S.mailed[b]).length;
  const steps = [
    ["classify", "check", "품목 확인", `${ok}/${S.items.length}개 확인`, S.items.length ? ok / S.items.length : 0],
    ["analysis", "chart", "관세 분석", loss ? `적자 전환 ${loss}개` : "적자 품목 없음", ok === S.items.length ? 1 : .5],
    ["negotiate", "deal", "가격 협상", `메일 초안 ${mailed}/${buyers.length}명`, buyers.length ? mailed / buyers.length : 0]
  ];
  $("journey").innerHTML = steps.map(([id, icn, t, s, p]) => `<li><a href="#${id}" ${id === view ? 'aria-current="step"' : ""}>
    <span class="tile ${p >= 1 ? "green" : ""}">${ic(p >= 1 ? "check" : icn)}</span>
    <span class="jt"><b>${t}</b><small>${esc(s)}</small><span class="bar"><i style="width:${Math.round(p * 100)}%"></i></span></span>${ic("next", "go")}</a></li>`).join("");
}

/* ---------- AI ---------- */
async function ai() { try { if (typeof claude === "undefined") return null; return await claude.use("sample"); } catch (e) { return null; } }
async function aiClassify(desc, kr) {
  const sample = await ai(); if (!sample) return null;
  const list = CODES.map((c) => `${c.hts} | ${c.grp} | ${c.name} | 한국 ${c.kr}`).join("\n");
  const q = `너는 미국 관세 품목 분류를 돕는 보조야. 아래 후보 중에서만 하나를 골라.\n후보:\n${list}\n\n제품 설명: ${desc}\n한국 HS: ${kr || "모름"}\n\nJSON만 답해: {"hts":"후보 코드 그대로","confidence":0~1 숫자,"reason":"쉬운 해요체 한국어 2문장","ask":"관세사에게 확인할 질문 1개, 해요체"}`;
  try {
    const res = await sample(q, { modelTier: "quick" }); const m = (res.text || "").match(/\{[\s\S]*\}/); if (!m) return null;
    const o = JSON.parse(m[0]); return CODES.some((c) => c.hts === o.hts) ? { ...o, by: "ai" } : null;
  } catch (e) { return null; }
}

/* ---------- 1. 품목 분류 ---------- */
function visibleItems() {
  const q = S.q.trim().toLowerCase();
  return S.items.filter((it) => (S.filter === "all" || (S.filter === "todo" ? it.status !== "ok" : it.status === "ok"))
    && (!q || [it.name, it.hts, it.buyer, it.desc].join(" ").toLowerCase().includes(q)));
}
function renderList() {
  const n = todo().length;
  $("filters").innerHTML = [["all", "전체", S.items.length], ["todo", "확인 필요", n], ["ok", "확인 완료", S.items.length - n]]
    .map(([k, l, c]) => `<button type="button" data-filter="${k}" aria-pressed="${S.filter === k}">${l} <em>${c}</em></button>`).join("");
  const list = visibleItems();
  $("itemList").innerHTML = list.length ? list.map((it) => `<li><button type="button" data-id="${esc(it.id)}" aria-current="${it.id === S.sel}">
    ${tile(it)}<span class="txt"><span class="nm">${esc(it.name)}</span><span class="cd">${esc(it.hts)}</span></span>
    ${it.status === "ok" ? `<span class="okmark" title="확인 완료" aria-label="확인 완료">${ic("check")}</span>` : `<span class="badge ai">${it.by === "ai" ? "AI 추천" : "규칙 추천"}</span>`}</button></li>`).join("")
    : `<li class="empty">조건에 맞는 품목이 없어요</li>`;
}
function candidates(it) {
  const pick = code(it.hts), ai0 = code(it.aiHts);
  const set = [ai0, pick, ...CODES.filter((c) => c.kr === ai0.kr)];
  if (set.length < 4) set.push(...CODES.filter((c) => c.grp === ai0.grp && c.hts !== ai0.hts));
  if (set.length < 3) set.push(...CODES.filter((c) => c.annex === "부속서 III"));
  return [...new Map(set.map((c) => [c.hts, c])).values()].slice(0, 4);
}
function renderDetail() {
  const it = S.items.find((x) => x.id === S.sel) || S.items[0];
  if (!it) { $("detail").innerHTML = '<p class="empty">품목을 추가해 주세요.</p>'; return; }
  S.sel = it.id;
  const r = calc(it), diff = it.status === "ok" && it.hts !== it.aiHts, n = todo().length;
  const field = (k, label, v, step) => `<label>${label}<input data-f="${k}" type="number" min="0" step="${step}" value="${v}"></label>`;
  $("detail").innerHTML = `
    <div class="d-head">${tile(it)}<div>
      <h2>${esc(it.name)} ${it.status === "ok" ? `<span class="badge ok">${ic("check")}사용자 확인 완료</span>` : `<span class="badge ai">${ic("spark")}${it.by === "ai" ? "AI 추천" : "규칙 추천"} · 확인 전</span>`}</h2>
      <p>${esc(it.desc)}</p><p class="muted">한국 HS ${esc(it.kr || "모름")} · 바이어 ${esc(it.buyer)}</p><div class="payseg">미국 관세 내는 쪽 ${[["us", "우리 (DDP)"], ["buyer", "바이어 (FCA·FOB·DAP)"], ["", "모름"]].map(([v, l]) => `<button type="button" data-pay="${v}" aria-pressed="${(it.payer || "") === v}">${l}</button>`).join("")}${payerOf(it) ? "" : `<small class="muted">모르면 부담자를 확인할 때까지 손익 계산을 보류해요</small>`}</div>${BUYERS[it.buyer] && BUYERS[it.buyer].note ? `<p class="bnote">${ic("alert")}${esc(BUYERS[it.buyer].note)}</p>` : ""}</div></div>
    <div class="dl">${field("metal", "금속 무게 (%)", +(it.metal * 100).toFixed(2), 0.01)}${field("price", "과세가격 / 개 (USD)", it.price, 0.01)}${field("salePrice", "실제 계약 판매가 / 개 (USD)", it.salePrice, 0.01)}${field("cost", "제품원가＋배부 판관비 / 개 (USD)", it.cost, 0.01)}${field("logistics", "별도 판매자 물류비 / 개 (USD)", it.logistics ?? 0, 0.01)}${field("qty", "연간 수량", it.qty, 1)}</div>
    <p class="muted">한 행은 동일 바이어·계약조건의 연간 거래예요. 원가에 이미 포함된 물류비·관세를 중복 입력하지 마세요. 계약가격은 세율·부담자를 바꿔도 자동 변경되지 않아요.</p>
    <div class="dl">${field("indirectPct", "바이어 추가 관세의 단가 인하 전가율 (%)", it.indirectPct ?? 0, 1)}${field("variableCost", "선택: 제품 변동비 / 개 (USD)", it.variableCost ?? "", 0.01)}
    <label>가격 변경 시 과세가격 가정<select data-f="customsLink"><option value="0" ${!it.customsLink ? "selected" : ""}>과세가격 고정 (민감도 분석)</option><option value="1" ${it.customsLink === 1 ? "selected" : ""}>계약가격 증감액만큼 과세가격 변경</option></select></label></div>
    <p class="muted">전가율은 바이어가 관세를 부담하는 거래에만 적용해요. 과세가격 가정은 법적 판정이 아니며, 실제 계약 변경 시 재확인이 필요해요. 변동비를 넣으면 공헌이익을 계산해요. 공헌이익 0 가격은 최종 최소 수용가가 아니에요.</p>
    ${r.issues.length ? `<p class="needbox">${esc(r.issues.join(" · "))}</p>` : '<p class="muted">사용자가 확인한 입력 기준 계산 · 세관 확정 결과 아님</p>'}
    <h2 class="mini" style="margin:0">미국 HTS 후보</h2>
    <div class="cands">${candidates(it).map((c) => {
      const t = track(c, it.metal), rr = S.rates[t] || [NaN, NaN], chosen = c.hts === it.hts, isAi = c.hts === it.aiHts, done = chosen && it.status === "ok";
      return `<div class="cand ${chosen ? "pick" : ""}"><span class="tile ${chosen ? "" : "gray"}">${ic(c.icon)}</span>
        <div class="body"><span class="code">${esc(c.hts)}</span> ${isAi ? `<span class="badge ai">${ic("spark")}${it.by === "ai" ? "AI 추천" : "규칙 추천"}</span>` : ""} ${done ? `<span class="badge ok">${ic("check")}확인됨</span>` : ""}
          <div class="meta">${esc(c.name)} · ${esc(t)} · 지금 ${pct(rr[0])} → 2028 ${pct(rr[1])}</div></div>
        ${done ? '<span class="muted">계산에 사용 중</span>' : `<button type="button" class="btn ${isAi ? "" : "ghost"}" data-confirm="${esc(c.hts)}">${isAi && n > 1 ? "확인하고 다음" : "이 코드로 확인"}</button>`}</div>`;
    }).join("")}</div>
    <div class="why"><h3>${ic("spark")}${it.by === "ai" ? "AI 판단 근거" : "판단 근거 · 키워드 규칙"}</h3><p>${esc(it.reason)}</p>
      ${it.need ? `<p class="needbox">${ic("alert")}설명에서 금형 종류(사출·압축·다이캐스팅·프레스 등)를 못 찾았어요. 품목 설명을 보완하고 다시 판단해 주세요.</p>` : ""}<p class="muted" style="margin-top:8px">${it.by === "ai" ? "AI가 코드표 안의 후보 중에서 골랐어요. AI가 말한 확신도는 검증되지 않아서 숫자로 보여주지 않아요." : "설명 속 단어로 고른 규칙 추천이에요. AI 판단이 아니에요."}</p>${it.ask ? `<p class="muted" style="margin-top:8px">확인할 점 · ${esc(it.ask)}</p>` : ""}
    <h3 style="margin-top:14px">${ic("chart")}세율 규칙</h3><p>${esc(r.c.hts)}는 ${esc(r.c.src)}에 따라 <b>${esc(r.c.annex)}</b>예요. ${ruleText(r.c, it.metal)}</p>
      ${diff ? '<p class="muted" style="margin-top:6px">사용자가 추천과 다른 코드로 확인했어요.</p>' : ""}</div>
    <div class="row"><button type="button" class="btn ghost" id="reAi">${ic("spark")}AI로 다시 판단</button></div>`;
}
function goNext() {
  const list = todo(); if (!list.length) { location.hash = "analysis"; return; }
  const i = list.findIndex((x) => x.id === S.sel); S.sel = (list[i + 1] || list[0]).id;
  if (S.filter === "ok") S.filter = "all";
  save(); renderAll();
  if (location.hash !== "#classify") location.hash = "classify";
  $("detail").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
$("filters").addEventListener("click", (e) => { const b = e.target.closest("[data-filter]"); if (!b) return; S.filter = b.dataset.filter; save(); renderList(); });
$("q").addEventListener("input", (e) => { S.q = e.target.value; renderList(); });
$("itemList").addEventListener("click", (e) => { const b = e.target.closest("button[data-id]"); if (!b) return; S.sel = b.dataset.id; save(); renderList(); renderDetail(); });
$("detail").addEventListener("click", async (e) => {
  const it = S.items.find((x) => x.id === S.sel); if (!it) return;
  const pb = e.target.closest("[data-pay]"); if (pb) { it.payer = pb.dataset.pay; save(); renderAll(); toast(pb.dataset.pay ? `관세를 ${pb.dataset.pay === "us" ? "우리가" : "바이어가"} 내는 걸로 계산해요` : "관세 내는 쪽을 '모름'으로 바꿨어요. 부담자를 확인할 때까지 계산을 보류해요"); return; }
  if (e.target.closest("[data-next]")) { goNext(); return; }
  const c = e.target.closest("[data-confirm]");
  if (c) {
    const prev = { hts: it.hts, status: it.status }, wasAi = c.dataset.confirm === it.aiHts;
    it.hts = c.dataset.confirm; it.status = "ok"; it.need = false; save();
    toast(`'${it.name}' 코드를 확인했어요`, "되돌리기", () => { Object.assign(it, prev); S.sel = it.id; save(); renderAll(); });
    if (wasAi && todo().length) goNext(); else renderAll();
    return;
  }
  const re = e.target.closest("#reAi");
  if (re) {
    re.disabled = true; re.innerHTML = `${ic("spark")}AI가 설명을 읽고 있어요`;
    const o = (await aiClassify(it.desc, it.kr)) || ruleClassify(it.desc, it.kr);
    Object.assign(it, { aiHts: o.hts, hts: o.hts, conf: o.confidence, reason: o.reason, ask: o.ask, by: o.by, need: !!o.need, status: "ai" });
    save(); renderAll(); toast(o.by === "ai" ? "AI가 다시 판단했어요" : "AI 연결이 없어서 규칙으로 다시 판단했어요");
  }
});
$("detail").addEventListener("change", (e) => {
  const k = e.target.dataset.f; if (!k) return;
  const it = S.items.find((x) => x.id === S.sel); if (!it) return;
  const raw = e.target.value, v = Number(raw);
  if (k === "variableCost" && raw === "") { delete it.variableCost; save(); renderAll(); return; }
  if (raw === "" || !Number.isFinite(v) || v < 0 || (["metal", "indirectPct"].includes(k) && v > 100) || (k === "qty" && (v < 1 || !Number.isInteger(v))) || (k === "variableCost" && v > it.cost) || (k === "cost" && it.variableCost != null && v < it.variableCost)) {
    toast("0 이상 숫자를 입력하세요. 비율은 0~100%, 수량은 1 이상 정수, 변동비는 제품원가 이하여야 해요."); renderDetail(); return;
  }
  it[k] = k === "metal" ? v / 100 : v;
  if (k === "salePrice") it.priceSource = "user";
  if (k === "metal") { it.status = "ai"; }
  save(); renderAll();
});
$("addForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(e.target), btn = e.target.querySelector("button");
  btn.disabled = true; btn.innerHTML = `${ic("spark")}AI가 분류하고 있어요`;
  const desc = String(f.get("desc")), kr = String(f.get("kr"));
  const o = (await aiClassify(desc, kr)) || ruleClassify(desc, kr);
  if (o.need) { btn.disabled = false; btn.innerHTML = `${ic("spark")}AI로 분류하고 추가`; toast("설명에서 금형 종류를 못 찾았어요. 사출·압축·다이캐스팅·프레스처럼 무엇을 만드는 금형인지 적어 주세요"); e.target.querySelector("textarea").focus(); return; }
  const it = { id: "u" + Date.now(), payer: String(f.get("payer") || ""), name: String(f.get("name")), desc, kr: kr || code(o.hts).kr, hts: o.hts, aiHts: o.hts, metal: (+f.get("metal") || 0) / 100, price: +f.get("price") || 0, salePrice: +f.get("salePrice"), priceSource: "user", logistics: +f.get("logistics") || 0, cost: +f.get("cost") || 0, buyer: String(f.get("buyer") || "신규 바이어"), qty: +f.get("qty") || 1, status: "ai", conf: o.confidence, reason: o.reason, ask: o.ask, by: o.by };
  S.items.push(it); S.sel = it.id; S.filter = "all"; save(); e.target.reset(); $("addBox").open = false;
  btn.disabled = false; btn.innerHTML = `${ic("spark")}AI로 분류하고 추가`; renderAll(); toast(`'${it.name}'을 추가했어요. 코드를 확인해 주세요`);
});

/* ---------- 2. 관세 분석 ---------- */
function renderAnalysis() {
  const rows = S.items.map((it) => ({ it, r: calc(it) }));
  const inc = sum(rows, (x) => x.r.inc), now = sum(rows, (x) => x.r.pNow), fut = sum(rows, (x) => x.r.pFut);
  const dNow = sum(rows, (x) => x.r.dNow), dFut = sum(rows, (x) => x.r.dFut), be = dFut ? 1 - dNow / dFut : 0;
  const cInc = sum(rows, (x) => x.r.cInc), cNow = sum(rows, (x) => x.r.cNow), cFut = sum(rows, (x) => x.r.cFut), unk = rows.filter((x) => !x.r.py).length;
  const days = Math.max(0, Math.ceil((D28 - new Date()) / 864e5)), pend = todo().length;
  const indirect = sum(rows, (x) => x.r.indirectLoss), recovery = Math.max(0, now - fut);
  $("dday").innerHTML = `${ic("cal")}세율 인상까지 D-${days}`;
  if (!$("k1")) $("kpis").innerHTML = `
    <div class="kpi"><span class="tile">${ic("coin")}</span><div><div class="l">2028년 우리가 더 내는 관세 (1년)</div><div class="v" id="k1"></div><div class="s" id="k1s"></div></div></div>
    <div class="kpi"><span class="tile">${ic("chart")}</span><div><div class="l">그대로 두면 2028년 이익</div><div class="v" id="k2"></div><div class="s" id="k2s"></div></div></div>
    <div class="kpi"><span class="tile">${ic("deal")}</span><div><div class="l">기존 이익 회복에 필요한 순개선액</div><div class="v" id="k3"></div><div class="s">직접·간접 부담 포함 · 실제 제안가는 협상 화면에서</div></div></div>`;
  countUp($("k1"), inc, (v) => "+" + usd(v)); $("k1s").textContent = `미국 통관 전체로는 +${usd(cInc)}`;
  countUp($("k2"), fut, (v) => money(v)); $("k2s").textContent = `지금 ${usd(now)} 대비 ${pct(now ? (fut - now) / now : 0)}`;
  countUp($("k3"), recovery, (v) => usd(v));
  const loss = rows.filter((x) => newLoss(x.r)), top = rows.slice().sort((a, b) => b.r.inc - a.r.inc)[0];
  $("insights").innerHTML = `
    <div class="ins"><span class="tile ${loss.length ? "red" : "green"}">${ic(loss.length ? "alert" : "check")}</span><p><b>${loss.length ? `적자로 바뀌는 품목 ${loss.length}개` : "적자로 바뀌는 품목 없음"}</b>2028년 관세 인상 때문에</p>${loss.length ? `<button type="button" data-ins="loss">${S.lossOnly ? "전체 보기" : "모아 보기"}</button>` : ""}</div>
    <div class="ins"><span class="tile">${ic("coin")}</span><p><b>${top ? esc(top.it.name) : "-"}</b>관세가 가장 많이 늘어요 · +${top ? usd(top.r.inc) : "$0"}</p>${top ? `<button type="button" data-ins="top" data-id="${esc(top.it.id)}">근거 보기</button>` : ""}</div>
    <div class="ins"><span class="tile ${pend ? "" : "green"}">${ic(pend ? "spark" : "check")}</span><p><b>${pend ? `코드 확인 전 ${pend}개` : "모든 코드 확인 완료"}</b>${pend ? "확인하면 숫자가 바뀔 수 있어요" : "코드 확인과 세율 근거 검증은 별도예요"}</p>${pend ? '<button type="button" data-ins="todo">확인하기</button>' : ""}</div>`;
  const lossAll = rows.filter((x) => newLoss(x.r));
  $("heroA").innerHTML = `<svg class="mascot" aria-hidden="true"><use href="#mascot"/></svg><div class="ht"><div class="who">${esc(CN())} 사장님,</div>
    <div class="big">2028년부터 1년에 <em>${usd(inc)}</em>를<br>관세로 더 내요</div>
    <p class="sub">그대로 두면 이익이 지금의 ${pct(now ? Math.max(0, fut) / now : 0)}만 남아요${lossAll.length ? ` · ${lossAll.length}개 품목은 적자로 바뀌어요` : ""}</p>${cInc - inc > 0.5 || unk ? `<p class="sub" style="margin-top:4px">미국 통관 때 늘어나는 관세는 +${usd(cInc)}예요.${cInc - inc > 0.5 ? ` 이 중 ${usd(cInc - inc)}는 바이어가 수입자로 직접 내요(FCA·FOB·DAP 품목).` : ""}${unk ? ` 부담자를 모르는 ${unk}개 때문에 합계 산출을 보류했어요.` : ""}</p>` : ""}</div>${gaugeHTML("gA")}`;
  if (!S.items.length) $("heroA").innerHTML = `<svg class="mascot" aria-hidden="true"><use href="#mascot"/></svg><div class="ht"><div class="who">${esc(CN())} 사장님,</div><div class="big">품목을 올리면<br>2028년 영향을 계산해 드려요</div><p class="sub">품목 분류 화면에서 엑셀로 한 번에 올리거나 하나씩 추가해 주세요.</p></div><a class="btn" href="#classify">품목 올리러 가기 ${ic("next")}</a>`;
  setGauge("gA", now ? fut / now : 0, "지금 이익 대비");
  const byInc = rows.slice().sort((a, b) => b.r.inc - a.r.inc).slice(0, 5);
  $("topInc").innerHTML = `<h2>관세가 많이 오르는 품목 TOP 5</h2><ol>${byInc.map((x, i) => `<li><span class="no">${i + 1}</span>${tile(x.it)}<span class="nm"><b>${esc(x.it.name)}</b><small>${esc(x.it.hts)} · ${esc(x.it.buyer)}</small></span><span class="amt">+${usd(x.r.inc)}<small>2028 이익 ${money(x.r.pFut)}</small></span></li>`).join("")}</ol>`;
  const COLORS = ["#315CFF", "#1FA971", "#7A5AF8", "#F59E0B", "#0EA5E9", "#64748B"];
  const buyers = [...new Set(S.items.map((x) => x.buyer))].map((b, i) => { const rs = rows.filter((x) => x.it.buyer === b); return { b, i, n: rs.length, inc: sum(rs, (x) => x.r.inc), fut: sum(rs, (x) => x.r.pFut) }; }).sort((a, b) => b.inc - a.inc);
  $("topBuyer").innerHTML = `<h2>바이어별 관세 증가</h2><ol>${buyers.map((x, k) => `<li><span class="no">${k + 1}</span><span class="avatar" style="background:${COLORS[x.i % COLORS.length]}">${esc(x.b.trim().charAt(0))}</span><span class="nm"><b>${esc(x.b)}</b><small>${x.n}개 품목 · 2028 이익 ${money(x.fut)}</small></span><span class="amt">+${usd(x.inc)}<small><button type="button" class="link" data-goB="${esc(x.b)}">협상하기</button></small></span></li>`).join("")}</ol>`;
  $("sorts").innerHTML = [["inc", "증가 큰 순"], ["profit", "이익 낮은 순"], ["name", "이름순"]].map(([k, l]) => `<button type="button" data-sort="${k}" aria-pressed="${S.sort === k}">${l}</button>`).join("")
    + `<button type="button" data-loss aria-pressed="${S.lossOnly}">적자 전환만</button>`;
  const maxInc = Math.max(1, ...rows.map((x) => x.r.inc));
  const list = rows.filter((x) => !S.lossOnly || newLoss(x.r));
  list.sort(S.sort === "inc" ? (a, b) => b.r.inc - a.r.inc : S.sort === "profit" ? (a, b) => a.r.pFut - b.r.pFut : (a, b) => a.it.name.localeCompare(b.it.name, "ko"));
  const head = `<thead><tr><th>품목</th><th>미국 HTS</th><th>분류</th><th><button type="button" class="term" data-term="track">트랙</button></th><th>관세 내는 쪽</th><th class="n">지금 관세<small>통관</small></th><th class="n">2028 관세<small>통관</small></th><th class="n">우리 부담 증가</th><th class="n">지금 이익</th><th class="n">2028 이익</th></tr></thead>`;
  const body = list.map(({ it, r }) => {
    const open = !!S.open[it.id];
    const main = `<tr class="${open ? "open" : ""}"><td><button type="button" class="rowbtn" data-open="${esc(it.id)}" aria-expanded="${open}">${ic("next", "chev")}${tile(it)}${esc(it.name)}</button></td>
      <td class="num">${esc(it.hts)}</td><td>${it.status === "ok" ? `<span class="badge ok">${ic("check")}확인</span>` : `<span class="badge ai">${ic("spark")}확인 전</span>`}</td><td><span class="badge track">${esc(r.t)}</span></td><td><span class="badge ${r.py === "buyer" ? "ok" : r.py ? "track" : "ai"}">${r.py === "buyer" ? "바이어" : r.py ? "우리" : "미확인"}</span></td>
      <td class="n">${usd(r.cNow)}</td><td class="n">${usd(r.cFut)}</td><td class="n"><span class="incbar"><i><b style="width:${Math.round(r.inc / maxInc * 100)}%"></b></i>+${usd(r.inc)}</span></td><td class="n">${money(r.pNow)}</td><td class="n">${money(r.pFut)}</td></tr>`;
    const detail = open ? `<tr class="basis"><td colspan="10"><div class="calc">
      <div><h4>① 세율 판단</h4><p>${esc(it.hts)} → ${esc(r.c.annex)}<br>${ruleShort(r.c, it.metal)}지금 ${pct(r.now)} → 2028 ${pct(r.fut)}</p></div>
      <div><h4>② 가격과 관세</h4><p>계약 판매가 ${usd(r.sale)}/개<br>과세가격 ${usd(it.price)}/개 × ${it.qty}개<br>현재 통관 관세 ${usd(r.cNow)} → 시나리오 ${usd(r.cFut)}<br>바이어 단가 인하 요구 ${usd(r.indirectLoss)}/년</p></div>
      <div><h4>③ 예상 거래손익</h4><p>매출 ${usd(r.futureRev)} − 제품원가 ${usd(it.cost * it.qty)} − 별도 물류비 ${usd((it.logistics || 0) * it.qty)} − 판매자 관세 ${usd(r.dFut)} = ${money(r.pFut)}<br>공헌이익: ${r.contribution === null ? "변동비 입력 필요" : usd(r.contribution)}<br>${esc(r.issues.join(" · ") || "사용자 확인 입력 기준")}</p></div>
      </div><p class="muted" style="margin:8px 0 0">근거: ${esc(r.c.src)}${it.status !== "ok" ? " · 추천 코드라 품목 분류에서 확인이 필요해요" : ""}</p></td></tr>` : "";
    return main + detail;
  }).join("") || `<tr><td colspan="10" class="empty">적자로 바뀌는 품목이 없어요</td></tr>`;
  const foot = `<tfoot><tr><td>합계${pend ? ` <span class="muted">(확인 전 ${pend}개 포함)</span>` : ""}</td><td></td><td></td><td></td><td></td><td class="n">${usd(cNow)}</td><td class="n">${usd(cFut)}</td><td class="n">+${usd(inc)}</td><td class="n">${money(now)}</td><td class="n">${money(fut)}</td></tr></tfoot>`;
  $("anaTbl").innerHTML = head + "<tbody>" + body + "</tbody>" + foot;
  const checked = rows.filter((x) => x.r.checked), pending = rows.filter((x) => !x.r.checked), blocked = rows.filter((x) => !x.r.valid);
  $("qualitySummary").innerHTML = `<h2>계산 범위와 간접 부담</h2><p>위 합계는 <b>가정 포함 시나리오</b>예요. 사용자 확인 입력 ${checked.length}건 / 추가 확인 ${pending.length}건 / 산출 보류 ${blocked.length}건.</p>
    <div class="alt-out"><div><small>사용자 확인 입력만의 예상 손익 (${checked.length}건)</small><b>${checked.length ? money(sum(checked, (x) => x.r.pFut)) : "해당 없음"}</b></div><div><small>바이어 단가 인하 요구 합계</small><b>${usd(indirect)}</b></div><div><small>직접 부담만 반영한 손익</small><b>${money(sum(rows, (x) => x.r.pFutDirect))}</b></div></div>
    <p class="muted">분류 확인은 세율의 법적 검증을 뜻하지 않아요. 미검증 세율은 기존 비교를 위한 가정값이며, 미지원 코드·부담자 미확인은 합계도 보류해요. 간접 부담은 매출에서 한 번만 차감해요.</p>`;
  $("rateTbl").innerHTML = `<thead><tr><th>트랙</th><th class="n">지금 ~ 2027 (%)</th><th class="n">2028 ~ (%)</th></tr></thead><tbody>` + Object.entries(S.rates).map(([k, v]) =>
    `<tr><td>${esc(k)}</td>${[0, 1].map((j) => `<td class="n"><input aria-label="${esc(k)} ${j ? "2028" : "지금"} 세율" data-rate="${esc(k)}" data-j="${j}" type="number" step="0.5" value="${+(v[j] * 100).toFixed(1)}"></td>`).join("")}</tr>`).join("") + "</tbody>";
}
$("insights").addEventListener("click", (e) => {
  const b = e.target.closest("[data-ins]"); if (!b) return;
  if (b.dataset.ins === "loss") { S.lossOnly = !S.lossOnly; S.sort = "profit"; }
  if (b.dataset.ins === "top") { S.open[b.dataset.id] = true; S.lossOnly = false; S.sort = "inc"; }
  if (b.dataset.ins === "todo") { S.filter = "todo"; S.sel = (todo()[0] || {}).id || S.sel; save(); location.hash = "classify"; renderAll(); return; }
  save(); renderAnalysis(); $("anaTbl").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
});
$("sorts").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.sort) S.sort = b.dataset.sort; if (b.hasAttribute("data-loss")) S.lossOnly = !S.lossOnly; save(); renderAnalysis(); });
$("anaTbl").addEventListener("click", (e) => { const pb = e.target.closest("[data-pay]"); if (pb) { const it = S.items.find((x) => x.id === pb.dataset.pid); if (it) { it.payer = pb.dataset.pay; save(); renderAll(); toast(`'${it.name}' 관세를 ${pb.dataset.pay === "us" ? "우리가" : "바이어가"} 내는 걸로 바꿨어요`); } return; } const b = e.target.closest("[data-open]"); if (!b) return; S.open[b.dataset.open] = !S.open[b.dataset.open]; save(); renderAnalysis(); const nb = document.querySelector(`[data-open="${CSS.escape(b.dataset.open)}"]`); if (nb) nb.focus(); });
$("rateTbl").addEventListener("change", (e) => { const t = e.target; if (!t.dataset.rate) return; if (t.value === "" || !Number.isFinite(+t.value) || +t.value < 0) { toast("세율은 0 이상 숫자여야 해요"); renderAnalysis(); return; } S.rates[t.dataset.rate][+t.dataset.j] = +t.value / 100; save(); renderAll(); toast("세율 가정을 바꿨어요. 모든 계산에 반영했어요"); });
$("reset").onclick = () => { const old = JSON.stringify(S); S = fresh(); save(); renderAll(); toast("예시 데이터로 되돌렸어요", "취소", () => { S = JSON.parse(old); save(); renderAll(); }); };

/* ---------- 경쟁국과 비교 (부속서 III 금형) ---------- */
const COMP = [
  { c: "한국", f: "🇰🇷", mfn: 0, why: "한미 FTA 협정세율 0%", me: true },
  { c: "일본", f: "🇯🇵", mfn: 0, why: "미일 무역협정 0%" },
  { c: "독일 (EU)", f: "🇩🇪", mfn: .031, why: "일반세율 3.1% (FTA 없음)" },
  { c: "대만", f: "🇹🇼", mfn: .031, why: "일반세율 3.1% (FTA 없음)" }
];
function renderComp() {
  const r3 = S.rates["부속서 III"] || [.15, .25];
  const mold = S.items.filter((it) => it.hts === "8480.71.8045" && track(code(it.hts), it.metal) === "부속서 III");
  const rev = sum(mold, (it) => it.price * it.qty);
  const rows = COMP.map((x) => { const now = Math.max(r3[0], x.mfn), fut = x.mfn + r3[1]; return { ...x, now, fut }; });
  const kr = rows[0];
  $("comp").innerHTML = `<div class="panel-head"><h2>${ic("globe")}경쟁국과 비교 · 부속서 III 금형</h2><span class="muted">사출 금형 8480.71.8045 기준</span></div>
    <p class="comp-say">지금 15%는 <b>한국만의 혜택이 아니에요.</b> 독일·일본·대만 금형도 같은 조건이라, 2028년엔 <b>다 같이</b> 올라요.${rev ? ` 우리 사출 금형(8480.71.8045) 매출 ${usd(rev)}로 보면, 2028년엔 FTA 덕분에 독일·대만산보다 미국 통관 관세가 1년에 ${usd(rev * .031)} 덜 붙어요.` : ""}</p>
    <div class="comp">${rows.map((x) => `<div class="cc ${x.me ? "me" : ""}"><div class="cn"><span class="fl" aria-hidden="true">${x.f}</span><b>${esc(x.c)}</b>${x.me ? '<span class="badge ok">우리</span>' : ""}</div>
      <div class="cr"><span><small>지금 ~ 2027</small><b>${pct(x.now)}</b></span><span class="ar">${ic("next")}</span><span><small>2028 ~</small><b class="${x.fut > kr.fut ? "hi" : ""}">${pct(x.fut)}</b></span></div>
      <small class="muted">${esc(x.why)}</small></div>`).join("")}</div>
    <p class="muted" style="margin:10px 0 0">기본관세는 미국 HTS 일반세율 3.1%(한국·일본은 협정세율 0%) 기준이에요. 2028년 세율은 포고문이 '25%'를 직접 쓰지 않고 다른 조항 세율을 가리켜서 해석이 두 가지예요. 이 표는 '기본관세 + 25%'(로펌 해석), 우리 회사 계산은 '합산 25%'로 봤어요. 한국 금형은 한미 FTA로 기본관세가 0%라 어느 쪽이든 우리 회사 결과는 같아요. 중국산은 301조 중국 관세가 따로 붙어서 이 표보다 훨씬 높아요. 실제 신고 전 관세사 확인이 필요해요.</p>`;
}

/* ---------- 환율 리스크 (원가는 원화, 매출·관세는 달러) ---------- */
/* 원가: 견적(계약) 때 환율로 원화가 정해짐 / 선금: 받은 날(=계약일) 환율로 고정 / 헤지: 선물환·환변동보험 환율로 고정 / 나머지 매출과 DDP 관세: 그날 환율 */
const won = (v) => krw(v / (S.fx || FX0));
function fxCalc(fx) {
  const F = S.fxr || (S.fxr = { q: FX0, pre: 30, hedge: 0, hr: FX0 }), x = fx || S.fx || FX0, pre = F.pre / 100, h = F.hedge / 100;
  const rows = S.items.map((it) => ({ it, r: calc(it) }));
  const cost = sum(rows, (o) => o.it.cost * o.it.qty), rev28 = sum(rows, (o) => o.r.futureRev), duty28 = sum(rows, (o) => o.r.dFut + (o.it.logistics || 0) * o.it.qty);
  const locked = rev28 * (pre * F.q + (1 - pre) * h * F.hr), open = rev28 * (1 - pre) * (1 - h) - duty28, costW = cost * F.q;
  const prof = (z) => locked + open * z - costW;
  const be = open !== 0 ? (costW - locked) / open : NaN;
  return { x, rev28, cost, duty28, locked, open, costW, prof, be, room: be > 0 ? x / be - 1 : 1, p: prof(x) };
}
function renderFx() {
  const F = S.fxr || (S.fxr = { q: FX0, pre: 30, hedge: 0, hr: FX0 }), f = fxCalc();
  const tone = f.room < 0 ? "red" : f.room < .03 ? "warn" : "ok", say = !Number.isFinite(f.p) ? "입력 확인 전 손익 산출 보류" : f.open < 0 ? "순달러 지급 노출: 환율 상승 시 불리해요" : f.room < 0 ? "지금 환율이면 2028년 미국 사업이 적자예요" : f.room < .03 ? "원화가 조금만 더 강해져도 적자예요" : "아직 여유가 있어요";
  const rows = [-.1, -.05, 0, .05, .1].map((d) => { const z = f.x * (1 + d), p = f.prof(z); return `<tr><td>${d > 0 ? "+" : ""}${Math.round(d * 100)}%</td><td class="n">${Math.round(z).toLocaleString()}원</td><td class="n ${p < 0 ? "neg-v" : ""}">${won(p)}</td><td class="n">${f.rev28 ? pct(p / (f.rev28 * z)) : "-"}</td></tr>`; }).join("");
  $("fxr").innerHTML = `<div class="panel-head"><h2>${ic("chart")}환율 리스크 · 2028년 기준</h2><span class="muted">제품원가는 원화, 매출·관세·별도 물류비는 달러로 가정</span></div>
    <p class="muted hint">금형 원가(인건비·소재비)는 계약 때 원화로 정해지는데, 돈은 달러로 나중에 들어와요. 원화가 강해지면 같은 달러를 받아도 이익이 줄어요.</p>
    <div class="alt-out" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr))"><div><small>가정상 손익분기 환율</small><b>${f.be > 0 ? Math.round(f.be).toLocaleString() + "원" : "-"}</b></div><div><small>지금 환율 (1달러)</small><b>${f.x.toLocaleString()}원<em> · 손익분기까지 ${f.be > 0 ? (f.room >= 0 ? "" : "−") + pct(Math.abs(f.room)) : "-"}</em></b></div><div><small>2028 예상 거래손익 (지금 환율)</small><b class="${f.p < 0 ? "neg-v" : ""}">${won(f.p)}</b></div></div>
    <p class="alt-say"><span class="badge ${tone === "red" ? "red" : tone === "warn" ? "track" : "ok"}">${say}</span> 원화가 손익분기보다 강해지면(환율이 내려가면) 관세를 빼고 남는 이익이 사라져요.</p>
    <div class="alt-in"><label>견적·계약 때 환율 (원가 기준)<input id="fxQ" type="number" step="0.1" min="500" value="${F.q}"></label>
      <label>환전 완료 선금 비율 (%)<input id="fxPre" type="number" step="5" min="0" max="100" value="${F.pre}"></label>
      <label>미수취 매출 헤지 비율 (%) · 매도 선물환 가정<input id="fxH" type="number" step="10" min="0" max="100" value="${F.hedge}"></label>
      <label>헤지 환율<input id="fxHr" type="number" step="0.1" min="500" value="${F.hr}"></label></div>
    <div class="row" style="margin:6px 0 12px"><button type="button" class="btn ghost" id="fxLive">최신 환율 불러오기</button><span class="muted" id="fxLiveMsg">기본값: 2026.12.1 매매기준율 1,333.70원 (서울외국환중개)</span></div>
    <div class="scroll"><table class="tbl"><thead><tr><th>가정 환율 변화</th><th class="n">환율</th><th class="n">2028 예상 거래손익</th><th class="n">이익률</th></tr></thead><tbody>${rows}</tbody></table></div>
    <details style="margin-top:12px"><summary>환율은 언제 기준이에요? · 계약서마다 달라요</summary>
      <ul class="muted" style="margin:8px 0 0;padding-left:18px;line-height:1.7">
        <li><b>원가</b>: 견적·계약 때 원화로 정해져요 → 위 '견적·계약 때 환율'</li>
        <li><b>실제로 손에 쥐는 돈</b>: 선금·중도금·잔금이 들어온 날 환율이에요. 금형은 보통 나눠 받아요 → '환전 완료 선금 비율'만큼은 입력한 계약 환율로 고정 (동일 환율 가정)</li>
        <li><b>회계 매출</b>: 물건 통제가 넘어가는 날(FOB·FCA는 보통 선적일) 환율, 미리 받은 선수금은 받은 날 환율 그대로예요(K-IFRS 1115·1021). 차이는 외환차손익</li>
        <li><b>미국 관세</b>: 달러 송장이면 환율 영향이 없어요. 원화 송장이면 미국 세관이 수출일 기준 뉴욕 연준 환율로 바꿔요(19 CFR 159). DDP로 우리가 관세를 내면 낸 날 환율로 원화 부담이 정해져요</li>
      </ul>
      <p class="muted" style="margin:8px 0 0"><b>대응</b> ① 계약서에 기준 환율을 적고 ±5% 넘게 움직이면 단가를 다시 정하는 조항 ② 선금 비율 높이기 ③ 선물환·환변동보험으로 미래 입금분 고정. 실제 손익은 바이어별 결제 일정에 따라 달라요.</p></details>`;
}
$("fxr").addEventListener("change", (e) => {
  const F = S.fxr, v = +e.target.value, id = e.target.id;
  if (id === "fxQ") F.q = Math.max(500, v || FX0); else if (id === "fxPre") F.pre = Math.min(100, Math.max(0, v || 0)); else if (id === "fxH") F.hedge = Math.min(100, Math.max(0, v || 0)); else if (id === "fxHr") F.hr = Math.max(500, v || FX0); else return;
  save(); renderFx(); renderNoti();
});
$("fxr").addEventListener("click", async (e) => {
  if (e.target.id !== "fxLive") return;
  try { const r = await fetch("https://open.er-api.com/v6/latest/USD"), j = await r.json(), k = j && j.rates && j.rates.KRW; if (!k) throw 0;
    S.fx = Math.round(k * 100) / 100; save(); renderAll(); toast(`최신 환율로 바꿨어요 · 1달러 = ${S.fx.toLocaleString()}원`);
  } catch (err) { toast("지금은 환율을 불러올 수 없어요. '세율 가정 바꾸기'에서 직접 넣어 주세요"); }
});

/* ---------- 품목별 대응 전략 (2028년 기준 분기) ---------- */
const STRAT = [
  { k: "verify", t: "입력·분류 확인 필요", tone: "warn", icon: "alert", act: "입력 확인", go: "verify", when: "협상 전", why: "미지원 코드·부담자 누락·분류 미확인 거래예요. 가정 결과를 확정된 협상 근거로 쓰지 마세요." },
  { k: "loss", t: "적자로 바뀌는 품목", tone: "red", icon: "alert", act: "단가 재협상", go: "neg", when: "지금 바로", why: "2028년 관세가 마진보다 커져요. 이 품목부터 바이어와 가격을 다시 정하세요." },
  { k: "iii", t: "15% → 25% 오르는 금형 (우리 부담)", tone: "", icon: "inject", act: "관세 나누기 협상", go: "neg", when: "2027년 상반기", why: "이익은 남지만 크게 줄어요. 2027년 안에 바이어와 나눌 비율을 정하세요." },
  { k: "byr", t: "바이어가 관세를 내는 품목", tone: "", icon: "deal", act: "인하 요구 대비", go: "neg", when: "협상 전", why: "늘어난 관세는 바이어가 내요. 입력한 단가 인하 전가율에 따라 우리 이익도 줄어들 수 있어요. 협상 시나리오를 비교하세요." },
  { k: "edge", t: "금속 15% 경계 품목", tone: "", icon: "machine", act: "금속 무게 바꿔 보기", go: "sim", when: "설계 검토 때", why: "금속 무게를 15% 밑으로 낮추면 232조가 빠지고 일반 트랙이 돼요." },
  { k: "ia", t: "지금도 50%인 품목 (부속서 I-A)", tone: "", icon: "bolt", act: "코드표에서 확인", go: "codes", when: "관세사 확인 때", why: "세율이 가장 높지만 2028년에 더 오르진 않아요. 단가 반영 여부와 다른 코드 가능성을 확인하세요." },
  { k: "ib", t: "25% 그대로인 부품 (부속서 I-B)", tone: "", icon: "valve", act: "지금 단가 점검", go: "neg", when: "여유 있을 때", why: "2028년에도 세율은 같아요. 이미 내는 관세가 지금 단가에 들어가 있는지만 보세요." },
  { k: "gen", t: "별도 세율 확인 필요", tone: "warn", icon: "alert", act: "코드·근거 확인", go: "codes", when: "계약 검토 전", why: "12.5%는 미검증 비교 가정이에요. 실제 적용 근거부터 확인하세요." }
];
function stratKey(it, r) {
  if (!r.valid || it.status !== "ok" || it.need) return "verify";
  if (newLoss(r)) return "loss";
  if (!r.mine && r.cInc > 0) return "byr";
  if (hasThr(r.c) && r.t !== "미검증 세율 가정" && it.metal < .3) return "edge";
  return { "부속서 III": "iii", "부속서 I-A": "ia", "부속서 I-B": "ib" }[r.t] || "gen";
}
const simCands = () => S.items.filter((it) => hasThr(code(it.hts))).sort((x, y) => x.metal - y.metal);
function simHTML() {
  const list = simCands(); if (!list.length) return '<p class="muted">금속 무게 기준이 적용되는 품목(부속서 I-B·III, 72·73·74·76류 제외)이 없어요.</p>';
  S.strat = S.strat || {}; let it = list.find((x) => x.id === S.strat.id) || list[0]; S.strat.id = it.id;
  if (S.strat.m == null || S.strat.for !== it.id) { S.strat.m = +(it.metal * 100).toFixed(2); S.strat.for = it.id; }
  const c = code(it.hts), rev = it.price * it.qty, m = S.strat.m / 100;
  const t0 = track(c, it.metal), t1 = track(c, m), d0 = rev * S.rates[t0][1], d1 = rev * S.rates[t1][1], save = d0 - d1;
  return `<div class="sim-in"><label>품목<select id="simItem">${list.map((x) => `<option value="${esc(x.id)}" ${x.id === it.id ? "selected" : ""}>${esc(x.name)} · 지금 금속 ${fmtM(x.metal)}</option>`).join("")}</select></label>
    <label>바꾼 뒤 금속 무게 <b id="simMv">${S.strat.m}%</b><input id="simM" type="range" min="0" max="100" step="1" value="${S.strat.m}"></label></div>
    <div class="alt-out" id="simOut"><div><small>지금 설계 (금속 ${fmtM(it.metal)})</small><b>${esc(t0)} · ${pct(S.rates[t0][1])}<em>2028 관세 ${usd(d0)}/년</em></b></div>
      <div><small>바꾼 설계 (금속 ${S.strat.m}%)</small><b class="${save > 0 ? "good" : ""}">${esc(t1)} · ${pct(S.rates[t1][1])}<em>${save > 0 ? `가정상 차이 ${usd(save)}/년` : "세율이 그대로예요"}</em></b></div></div>
    <p class="alt-say">${save > 0 ? `금속 비중 변경 시 미검증 세율 가정과 비교한 차이는 ${usd(save)}예요. 실제 절감액으로 사용할 수 없으며 적용세율·원가를 재확인해야 해요.` : `금속 무게가 15% 이상이면 세율이 같아요. 15% 미만에서는 다른 관세를 별도로 확인해야 해요. 비교용 세율 ${pct(S.rates["미검증 세율 가정"][1])}는 미검증 가정이에요.`}</p>
    <p class="muted">미국 세관 안내(CSMS 68253075): 부속서 I-B·III 물건이라도 72·73·74·76류가 아니고 철강·알루미늄·구리를 합친 무게가 15% 미만이면 232조가 빠져요. 금형은 대부분 강재라 현실적으로 어렵고, 금속이 적은 부품·조립품에서 쓸 만해요. 성능·바이어 승인·원가를 함께 보고 관세사와 확인하세요.</p>`;
}
let stratOpen = new Set(["loss"]);
function renderStrat() {
  const rows = S.items.map((it) => ({ it, r: calc(it) })), g = {};
  rows.forEach((x) => { const k = stratKey(x.it, x.r); (g[k] = g[k] || []).push(x); });
  const list = STRAT.filter((b) => g[b.k]), totInc = sum(rows, (x) => x.r.inc);
  $("stratSum").innerHTML = list.map((b, i) => `<a href="#st-${b.k}" class="ss ${b.tone}" data-jump="${b.k}"><span class="no">${i + 1}</span><b>${esc(b.t.replace(/\s*\(.*\)/, ""))}</b><em>${g[b.k].length}개</em></a>`).join("");
  $("strat").innerHTML = list.map((b, i) => {
    const xs = g[b.k].slice().sort((a, c) => c.r.inc - a.r.inc || a.r.pFut - c.r.pFut), inc = sum(xs, (x) => x.r.inc), fut = sum(xs, (x) => x.r.pFut), now = sum(xs, (x) => x.r.pNow);
    return `<article class="sg ${b.tone}" id="st-${b.k}">
      <div class="sg-top"><span class="no">${i + 1}</span><span class="tile ${b.tone}">${ic(b.icon)}</span>
        <div class="sg-t"><h3>${esc(b.t)} <em>${xs.length}개</em></h3><p>${esc(b.why)}</p></div>
        <div class="sg-n"><div><small>우리가 더 내는 관세</small><b>${inc > 0 ? "+" + usd(inc) : "없음"}</b></div><div><small>2028 이익</small><b>${money(fut)}</b><small>지금 ${usd(now)}</small></div></div>
        <div class="sg-a"><small>${esc(b.when)}</small><button type="button" class="btn" data-sgo="${b.go}" data-sk="${b.k}">${esc(b.act)} ${ic("next")}</button></div></div>
      <details data-sk="${b.k}" ${stratOpen.has(b.k) ? "open" : ""}><summary>품목 ${xs.length}개 보기</summary>
        <div class="scroll"><table class="tbl sg-tbl"><thead><tr><th>품목</th><th>바이어</th><th>트랙</th><th class="n">우리 부담 증가</th><th class="n">2028 이익</th></tr></thead><tbody>${xs.map((x) => `<tr><td>${tile(x.it)}${esc(x.it.name)}</td><td>${esc(x.it.buyer)}</td><td><span class="badge track">${esc(x.r.t)}</span></td><td class="n">${x.r.inc > 0 ? "+" + usd(x.r.inc) : '<span class="muted">-</span>'}</td><td class="n">${money(x.r.pFut)}</td></tr>`).join("")}</tbody></table></div></details>
    </article>`; }).join("") || '<p class="empty">품목을 올리면 할 일별로 나눠 드려요.</p>';
  $("stratLead").innerHTML = `${list.length}개 묶음 · 2028년 우리가 더 내는 관세 합계 <b>+${usd(totInc)}</b>`;
  $("sim").innerHTML = simHTML();
}
$("strat").addEventListener("toggle", (e) => { const d = e.target; if (d.tagName !== "DETAILS") return; if (d.open) stratOpen.add(d.dataset.sk); else stratOpen.delete(d.dataset.sk); }, true);
$("stratSum").addEventListener("click", (e) => { const a = e.target.closest("[data-jump]"); if (!a) return; e.preventDefault(); const el = $("st-" + a.dataset.jump); if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); });
$("strat").addEventListener("click", (e) => {
  const b = e.target.closest("[data-sgo]"); if (!b) return;
  const rows = S.items.map((it) => ({ it, r: calc(it) })).filter((x) => stratKey(x.it, x.r) === b.dataset.sk);
  if (b.dataset.sgo === "verify") { if (rows[0]) S.sel = rows[0].it.id; save(); location.hash = "classify"; renderAll(); return; }
  if (b.dataset.sgo === "neg") { const by = {}; rows.forEach((x) => { by[x.it.buyer] = (by[x.it.buyer] || 0) + x.r.inc; }); const top = Object.entries(by).sort((a, c) => c[1] - a[1])[0]; if (top) S.buyer = top[0]; save(); location.hash = "negotiate"; renderAll(); window.scrollTo(0, 0); }
  else if (b.dataset.sgo === "sim") { if (rows[0]) { S.strat = { id: rows[0].it.id }; $("sim").innerHTML = simHTML(); } $("simPanel").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); }
  else if (b.dataset.sgo === "codes") openCodes();
  else if (b.dataset.sgo === "news") location.hash = "news";
});
$("simPanel").addEventListener("change", (e) => { if (e.target.id === "simItem") { S.strat = { id: e.target.value }; save(); $("sim").innerHTML = simHTML(); } });
$("simPanel").addEventListener("input", (e) => { if (e.target.id !== "simM") return; S.strat.m = +e.target.value; save(); const v = e.target.value; const h = simHTML(); const tmp = document.createElement("div"); tmp.innerHTML = h; $("simOut").replaceWith(tmp.querySelector("#simOut")); $("simMv").textContent = v + "%"; const say = tmp.querySelector(".alt-say"); document.querySelector("#sim .alt-say").replaceWith(say); });

/* ---------- 바이어가 다른 걸 요구하면? ---------- */
function renderAlt() {
  const rows = negRows();
  S.alt = { days: 60, rate: 4.63, credit: 100, discount: 100, logistics: 0, ...S.alt };
  const a = S.alt, totals = Array.from({ length: 4 }, () => ({ economic: 0, revenue: 0, duty: 0, funding: 0, buyerCost: 0 }));
  for (const row of rows) {
    const options = MargioEngine.alternatives(decisionInput(row.it), row.newPrice, { creditShare: a.credit / 100, days: a.days, annualRate: a.rate / 100, dutyDiscountShare: a.discount / 100, transferLogistics: a.logistics / 100 });
    options.forEach((o, i) => { for (const key of Object.keys(totals[i])) totals[i][key] += key === "duty" ? o.sellerDuty : o[key]; });
  }
  const labels = ["A · 변경 후 조건 유지", "B · 현재 가격 협상안", "C · B안 + 결제 연장", "D · B안 + 관세·물류 부담 이전"];
  const ddp = rows.filter((r) => r.r.mine).length;
  $("alt").innerHTML = `<div class="panel-head"><h2>계약 대안 통합 비교</h2><span class="muted">${esc(S.buyer === "__all" ? "전체 바이어" : S.buyer)} · 연간 동일 물량</span></div>
    <div class="dl"><label>결제 연장일<input id="altDays" type="number" min="0" step="1" value="${a.days}"></label><label>연 금융비용률 (%)<input id="altRate" type="number" min="0" step="0.01" value="${a.rate}"></label><label>연장 대상 외상 비율 (%)<input id="altCredit" type="number" min="0" max="100" value="${a.credit}"></label><label>D안: 기존 판매자 관세만큼 가격 인하 (%)<input id="altDiscount" type="number" min="0" max="100" value="${a.discount}"></label><label>D안: 판매자 물류비 이전 비율 (%)<input id="altLogistics" type="number" min="0" max="100" value="${a.logistics}"></label></div>
    <div class="scroll"><table class="tbl"><thead><tr><th>대안</th><th>판매자 수취액</th><th>판매자 관세</th><th>추가 금융비용</th><th>예상 경제적 손익</th><th>A안 대비 개선</th><th>바이어 비용*</th></tr></thead><tbody>${totals.map((v,i) => `<tr><td>${labels[i]}${i === 3 && !ddp ? " (이전 대상 없음)" : ""}</td><td>${usd(v.revenue)}</td><td>${usd(v.duty)}</td><td>${usd(v.funding)}</td><td>${money(v.economic)}</td><td>${money(v.economic - totals[0].economic)}</td><td>${usd(v.buyerCost)}</td></tr>`).join("")}</tbody></table></div>
    <p class="muted">금융비용 = B안 수취액 × 외상 비율 × 연 금리 × 연장일/365. 기존 결제조건 대비 추가 비용이며 회계상 영업이익과 달라요. 선금은 외상 비율에서 제외하세요.</p>
    <p class="muted">D안은 판매자 관세 부담 거래 ${ddp}건만 바이어 부담으로 전환하고, 이전한 물류비도 판매가에서 차감해요. 완전한 FCA 계약 판정이 아닌 비용 이전 시나리오예요. 과세가격은 품목별 선택 가정으로 재계산해요.</p>
    <p class="muted">*바이어 비용 = 판매자에게 지급할 대금 + 바이어 관세 + 이번에 이전한 물류비. 기존 바이어 물류비·보험료·통관 수수료 등은 포함하지 않은 비교용 금액이에요. 미검증 입력은 가정이며, 음수 가격·과세가격이 발생하면 산출을 보류해요.</p>`;
}
$("alt").addEventListener("change", (e) => {
  const keys = { altDays: "days", altRate: "rate", altCredit: "credit", altDiscount: "discount", altLogistics: "logistics" }, k = keys[e.target.id];
  if (!k) return;
  const v = Number(e.target.value);
  if (e.target.value === "" || !Number.isFinite(v) || v < 0 || (["credit", "discount", "logistics"].includes(k) && v > 100) || (k === "days" && !Number.isInteger(v))) { toast("범위에 맞는 값을 입력해 주세요"); renderAlt(); return; }
  S.alt[k] = v; save(); renderAlt();
});

/* ---------- 3. 가격 협상: all results use the same scenario engine ---------- */
function negRows(buyer = S.buyer) {
  return S.items.filter((it) => buyer === "__all" || it.buyer === buyer).map((it) => {
    const r = calc(it), x = decisionInput(it);
    const base = (S.basis === "inc" ? Math.max(0, r.M - r.L) : r.M) * r.mine;
    const per = base * S.ratio / 100, newPrice = Math.round((r.futureSale + per) * 100) / 100;
    const result = MargioEngine.evaluate(x, { sale: newPrice });
    return { it, r, per, extra: (newPrice - r.sale) * it.qty, newPrice, profit: result.profit, result };
  });
}
function keepLine(rows) {
  const missing = sum(rows, (x) => x.r.pNow - x.r.pFut);
  const gain = sum(rows, (x) => (S.basis === "inc" ? Math.max(0, x.r.M - x.r.L) : x.r.M) * x.r.mine * x.it.qty * (1 - x.r.fut * (x.it.customsLink || 0)));
  return missing <= 0 ? 0 : gain > 0 ? missing / gain : NaN;
}
function renderNeg() {
  const buyers = [...new Set(S.items.map((x) => x.buyer))];
  if (S.buyer !== "__all" && !buyers.includes(S.buyer)) S.buyer = buyers[0] || "__all";
  $("buyers").innerHTML = ["__all", ...buyers].map((b) => {
    const rows = negRows(b), impact = sum(rows, (x) => x.r.pNow - x.r.pFut);
    const [nm, ind] = b === "__all" ? ["전체 바이어", `${buyers.length}곳`] : splitBuyer(b);
    return `<button type="button" role="radio" data-buyer="${esc(b)}" aria-checked="${S.buyer === b}">${blogo(b)}<span class="bt"><b>${esc(nm)}</b><span class="ind">${esc(ind)}</span></span><span class="foot"><span class="amt">${usd(impact)}<em>이익 감소 / 년</em></span><span class="cnt">${rows.length}개 거래</span></span></button>`;
  }).join("");
  document.querySelectorAll("input[name=basis]").forEach((x) => { x.checked = x.value === S.basis; });
  const rows = negRows(), keep = keepLine(rows), keepP = Math.ceil(keep * 100 - 1e-9);
  $("ratio").value = S.ratio; $("ratioV").textContent = S.ratio + "%";
  const quick = [...new Set([0, 25, 50, 100, ...(Number.isFinite(keepP) && keepP >= 0 && keepP <= 200 ? [keepP] : [])])].sort((a,b) => a-b);
  $("quick").innerHTML = quick.map((v) => `<button type="button" data-q="${v}" aria-pressed="${S.ratio === v}">${v}%${v === keepP ? " · 이익 회복선" : ""}</button>`).join("");
  const now = sum(rows, (x) => x.r.pNow), base = sum(rows, (x) => x.r.pFut), prof = sum(rows, (x) => x.profit), extra = sum(rows, (x) => x.extra);
  const pending = rows.filter((x) => !x.r.checked).length, blocked = rows.some((x) => !x.result.valid);
  $("negOut").innerHTML = `<h2>${esc(S.buyer === "__all" ? "전체 바이어" : S.buyer)} · 협상 결과</h2>
    <p class="muted">가정 포함 시나리오 · 추가 확인 ${pending}건${blocked ? " · 계산 보류 있음" : ""}</p>
    <div class="alt-out"><div><small>현재 연간 거래손익</small><b>${money(now)}</b></div><div><small>협상 전 예상 거래손익</small><b>${money(base)}</b></div><div><small>협상 후 예상 거래손익</small><b>${money(prof)}</b></div></div>
    <p>현재 계약 대비 수취액 증감 <b>${money(extra)}</b> · 협상 전 대비 손익 개선 <b>${money(prof-base)}</b></p>
    <p class="verdict ${prof >= now ? "ok" : ""}">${!Number.isFinite(prof) ? "누락·오류 입력을 먼저 확인해 주세요." : prof >= now - .005 ? "선택한 가정에서 기존 이익을 회복해요." : `기존 이익까지 ${usd(now-prof)} 부족해요.`}</p>
    <p class="muted">${Number.isFinite(keep) ? `가격 조정액이 기준 관세액의 ${pct(keep)}일 때 이익 회복 (${keep > 2 ? "슬라이더 범위 초과 · 거래별 목표가 참고" : "선택한 과세가격 가정 기준"}).` : "이 조정 방식만으로 이익 회복선을 산출할 수 없어요. 거래별 목표가격을 확인하세요."} 비율은 분담 성공률이 아니에요. 바이어 부담 거래의 단가 인하율은 품목 분류에서 입력해요.</p>`;
  $("negTbl").innerHTML = `<thead><tr><th>거래</th><th>수량</th><th>현재 계약가 / 개 (USD)</th><th>과세가격 / 개 (USD)</th><th>제안 계약가 / 개 (USD)</th><th>제안 후 관세 (통관)</th><th>예상 연간 손익</th></tr></thead><tbody>${rows.map((x) => `<tr><td>${esc(x.it.name)}<small>${x.r.checked ? "사용자 확인 입력" : "추가 확인 필요"}</small></td><td>${x.it.qty}</td><td>${unitUSD(x.r.sale)}</td><td>${unitUSD(x.it.price)}</td><td>${unitUSD(x.newPrice)}</td><td>${usd(x.result.duty)}</td><td>${money(x.profit)}</td></tr>`).join("")}</tbody>`;
  $("thresholds").innerHTML = `<h2>거래별 협상 기준가격 (USD)</h2><div class="scroll"><table class="tbl"><thead><tr><th>거래</th><th>배부원가 손익분기 / 개</th><th>기존 이익 회복 / 개</th><th>공헌이익 0 / 개</th><th>변경 후 공헌이익 / 년</th></tr></thead><tbody>${rows.map(({it,r}) => `<tr><td>${esc(it.name)}</td><td>${r.thresholds.breakEven == null ? "산출 불가" : targetUSD(r.thresholds.breakEven)}</td><td>${r.thresholds.recover == null ? "산출 불가" : targetUSD(r.thresholds.recover)}</td><td>${r.thresholds.contributionFloor == null ? "변동비 입력·조건 확인 필요" : targetUSD(r.thresholds.contributionFloor)}</td><td>${r.contribution == null ? "변동비 입력 필요" : usd(r.contribution)}</td></tr>`).join("")}</tbody></table></div><p class="muted">가격은 동일 물량·비용 및 품목별 과세가격 가정 기준이에요. 공헌이익 0 가격은 회피 가능한 고정비·대체 수주·중단 비용을 포함하지 않으므로 최종 최소 수용가나 거래 중단 권고가 아니에요.</p>`;
  renderAlt();
  $("btnDraft").disabled = blocked || !rows.length;
  if (madeKey && madeKey !== draftKey()) { madeKey = null; $("dSubj").value = ""; $("dBody").value = ""; $("draftInfo").textContent = "계산 조건이 바뀌어 이전 초안을 숨겼어요. 다시 만들어 주세요."; }
}
$("buyers").addEventListener("click", (e) => { const b = e.target.closest("[data-buyer]"); if (!b) return; S.buyer = b.dataset.buyer; save(); renderNeg(); });
document.querySelectorAll("input[name=basis]").forEach((x) => x.onchange = () => { S.basis = x.value; save(); renderNeg(); });
$("ratio").oninput = (e) => { S.ratio = +e.target.value; save(); renderNeg(); };
$("quick").addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (!b) return; S.ratio = +b.dataset.q; save(); renderNeg(); });

const TRK_EN = { "부속서 III": "Section 232 Annex III", "부속서 I-B": "Section 232 Annex I-B", "부속서 I-A": "Section 232 Annex I-A", "미검증 세율 가정": "an unverified illustrative duty assumption" };
function draftFacts() {
  const rows = negRows();
  return { buyer: S.buyer === "__all" ? "our partners" : S.buyer, items: rows.map((x) => x.it.name),
    extra: sum(rows,(x)=>x.extra), inc: sum(rows,(x)=>x.r.inc), rev: sum(rows,(x)=>x.r.rev),
    profit: sum(rows,(x)=>x.profit), pending: rows.filter((x)=>!x.r.checked).length,
    details: rows.map((x)=>({ name: x.it.name, qty: x.it.qty, current: x.r.sale, proposed: x.newPrice, duty: x.result.duty })),
    ratio: S.ratio, basis: S.basis, tr: [], buyerPays: rows.filter((x)=>!x.r.mine).length, n: rows.length };
}
const draftKey = () => JSON.stringify({ buyer: S.buyer, facts: draftFacts(), items: S.items, rates: S.rates, alt: S.alt });
let madeKey = null;
function template(f) {
  const lines = f.details.map((x)=>`${x.name}: ${x.qty} units/year; current contract price ${unitUSD(x.current)}/unit; proposed contract price ${unitUSD(x.proposed)}/unit.`).join("\n");
  return { subject: "Draft pricing proposal for review", body: `Dear ${f.buyer} team,\n\nThank you for your continued partnership. We would like to discuss the following pricing scenario for the annual volumes listed below.\n\n${lines}\n\nThe total annual change in payments to us would be ${usdx(f.extra)}. This proposal uses scenario assumptions, including customs valuation and duty rates, which require confirmation before any agreement. It does not incorporate the separate payment-extension or cost-transfer alternatives.\n\nWe welcome your feedback on the price and payment terms.\n\nBest regards,\n${CNen()}` };
}
$("btnDraft").onclick = async () => {
  const f = draftFacts(), tone = $("tone").value, btn = $("btnDraft"), startedKey = draftKey();
  btn.disabled = true; btn.innerHTML = `${ic("spark")}AI가 쓰고 있어요`; $("skel").hidden = false; $("draftBody").hidden = true;
  let o = null; const sample = await ai();
  if (sample) {
    try {
      const res = await sample(`Write one brief English opening sentence for a business pricing discussion. Tone: ${tone}. No numbers, prices, dates, promises, legal claims, names or terms. Return JSON {"opening":"..."}.`, { modelTier: "default" });
      const m = (res.text || "").match(/\{[\s\S]*\}/), v = m ? JSON.parse(m[0]) : null;
      if (v && typeof v.opening === "string" && v.opening.length <= 250 && !/[0-9$%€£]/.test(v.opening)) o = v;
    } catch (e) { o = null; }
  }
  if (startedKey !== draftKey()) { $("skel").hidden = true; $("draftBody").hidden = false; renderNeg(); toast("계산 조건이 바뀌었어요. 새 조건으로 초안을 다시 작성하세요."); return; }
  const out = template(f);
  if (o) out.body = out.body.replace("Thank you for your continued partnership.", o.opening);
  $("dSubj").value = out.subject; $("dBody").value = out.body; $("skel").hidden = true; $("draftBody").hidden = false;
  $("draftInfo").textContent = `${o ? "도입 문장만 AI 작성" : "기본 템플릿"} · 숫자는 계산 결과에서 삽입 · 추가 확인 ${f.pending}건 · 발송 전 검토 필요`;
  madeKey = draftKey(); S.mailed[S.buyer] = true; save(); renderNeg(); renderJourney(currentView());
  btn.disabled = false; btn.innerHTML = `${ic("spark")}다시 쓰기`; toast("메일 초안을 만들었어요", "복사", copyDraft);
};
async function copyDraft() {
  try { await navigator.clipboard.writeText($("dSubj").value + "\n\n" + $("dBody").value); toast("복사했어요"); }
  catch (e) { toast("복사가 막혀 있어요. 본문을 직접 선택해서 복사해 주세요"); }
}
$("copy").onclick = copyDraft;

/* ---------- 품목 분류 히어로 ---------- */
function renderHeroC() {
  const n = todo().length;
  $("heroC").innerHTML = `<svg class="mascot" aria-hidden="true"><use href="#mascot"/></svg><div class="ht"><div class="who">${esc(CN())} 사장님,</div>
    ${n ? `<div class="big">확인할 품목이 <em>${n}개</em> 남았어요</div><p class="sub">AI·규칙이 고른 미국 코드를 한 번씩만 봐주세요. 확인한 코드로 관세를 계산해요.</p>`
      : `<div class="big">모든 품목 확인을 끝냈어요</div><p class="sub">이제 2028년에 관세와 이익이 어떻게 바뀌는지 볼 차례예요.</p>`}</div>
`;
}
$("heroC").addEventListener("click", (e) => { if (e.target.closest("[data-next]")) goNext(); });
$("topBuyer").addEventListener("click", (e) => { const b = e.target.closest("[data-goB]"); if (!b) return; S.buyer = b.getAttribute("data-goB"); save(); location.hash = "negotiate"; renderNeg(); });

/* ---------- 원형 계기판 (엔진 게이지): 지금 이익 대비 몇 %를 지키는지 ---------- */
const GMAX = 1.5, GR = 92, GL = GR * Math.PI * 1.5;
const gpt = (a, r) => { const t = a * Math.PI / 180; return [(120 + r * Math.cos(t)).toFixed(1), (120 + r * Math.sin(t)).toFixed(1)]; };
const garc = (a0, a1, r) => { const p0 = gpt(a0, r), p1 = gpt(a1, r); return `M${p0[0]} ${p0[1]}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p1[0]} ${p1[1]}`; };
function gaugeHTML(id) {
  const ticks = [0, .25, .5, .75, 1, 1.25, 1.5].map((v) => { const a = 135 + 270 * v / GMAX, p0 = gpt(a, 72), p1 = gpt(a, 80); return `<line x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0]}" y2="${p1[1]}" stroke="#B9C2D3" stroke-width="${v === 1 ? 3 : 2}" stroke-linecap="round"/>`; }).join("");
  const m0 = gpt(315, 102), m1 = gpt(315, 114), mt = gpt(315, 128), e0 = gpt(135, GR), e1 = gpt(45, GR);
  return `<div class="gauge" id="${id}"><svg viewBox="0 0 240 200" role="img" aria-label="지금 이익 대비 지키는 비율 계기판">
    <defs><linearGradient id="${id}g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7C9BFF"/><stop offset="1" stop-color="#315CFF"/></linearGradient></defs>
    <path d="${garc(135, 405, GR)}" fill="none" stroke="#E8EDF5" stroke-width="16" stroke-linecap="round"/>
    <path d="${garc(315, 405, GR)}" fill="none" stroke="#D6F1E4" stroke-width="16" stroke-linecap="round"/>
    <path class="prog" d="${garc(135, 405, GR)}" fill="none" stroke="url(#${id}g)" stroke-width="16" stroke-linecap="round" stroke-dasharray="0 ${GL}"/>
    ${ticks}
    <line x1="${m0[0]}" y1="${m0[1]}" x2="${m1[0]}" y2="${m1[1]}" stroke="#121A2E" stroke-width="3" stroke-linecap="round"/>
    <text x="${mt[0]}" y="${mt[1]}" font-size="11" font-weight="700" fill="#121A2E" text-anchor="middle">지금 이익</text>
    <text x="${e0[0]}" y="${+e0[1] + 20}" font-size="11" fill="#8A93A8" text-anchor="middle">0%</text>
    <text x="${e1[0]}" y="${+e1[1] + 20}" font-size="11" fill="#8A93A8" text-anchor="middle">150%</text>
    <g class="needle" style="transform-origin:120px 120px;transform:rotate(135deg)"><path d="M120 115L188 120L120 125Z" fill="#121A2E"/><circle cx="120" cy="120" r="10" fill="#121A2E"/><circle cx="120" cy="120" r="4" fill="#fff"/></g>
  </svg><div class="read" style="top:68%"><b></b><small></small></div></div>`;
}
function setGauge(id, v, label) {
  const g = $(id); if (!g) return;
  if (!Number.isFinite(v)) { g.querySelector(".read b").textContent = "산출 보류"; g.querySelector(".read small").textContent = "입력 확인 필요"; return; }
  const f = Math.max(0, Math.min(GMAX, v)) / GMAX, prog = g.querySelector(".prog");
  prog.setAttribute("stroke-dasharray", `${(f * GL).toFixed(1)} ${GL.toFixed(1)}`);
  prog.setAttribute("stroke", v < 0 ? "#E5484D" : v >= 1 ? "#1FA971" : `url(#${id}g)`);
  g.querySelector(".needle").style.transform = `rotate(${135 + 270 * f}deg)`;
  const b = g.querySelector(".read b"); b.textContent = v < 0 ? "적자" : pct(v); b.style.color = v < 0 ? "var(--red)" : v >= 1 ? "#1C7A4B" : "var(--ink)";
  g.querySelector(".read small").textContent = label;
}

/* ---------- 알림 센터 (계속 챙겨주기) ---------- */
function notis() {
  const rows = S.items.map((it) => ({ it, r: calc(it) })), loss = rows.filter((x) => newLoss(x.r)), pend = todo();
  const buyers = [...new Set(S.items.map((x) => x.buyer))].filter((b) => !S.mailed[b]);
  const days = Math.max(0, Math.ceil((D28 - new Date()) / 864e5));
  return [
    { icon: "cal", t: `세율 인상까지 D-${days}`, s: "2028년 1월 1일부터 부속서 III 금형이 15% → 25%로 올라요", when: "오늘", go: "analysis", act: true },
    loss.length && { icon: "alert", tone: "red", t: `적자로 바뀌는 품목 ${loss.length}개`, s: loss.map((x) => x.it.name).join(", "), when: "오늘", go: "analysis", act: true },
    (() => { const f = fxCalc(); return f.be > 0 && f.room < .03 && { icon: "alert", tone: f.room < 0 ? "red" : "", t: f.room < 0 ? `환율이 손익분기(${Math.round(f.be).toLocaleString()}원) 아래예요` : `환율이 손익분기까지 ${pct(f.room)} 남았어요`, s: `지금 1달러 = ${S.fx.toLocaleString()}원 · 2028년 기준 미국 사업 손익분기 ${Math.round(f.be).toLocaleString()}원`, when: "오늘", go: "analysis", act: true }; })(),
    pend.length && { icon: "spark", t: `코드 확인 전 품목 ${pend.length}개`, s: "확인하면 관세 계산이 확정돼요", when: "오늘", go: "classify", act: true },
    buyers.length && { icon: "deal", t: `협상 메일을 아직 안 쓴 바이어 ${buyers.length}곳`, s: buyers.join(", "), when: "오늘", go: "negotiate", act: true },
    ...allEvents().filter((e) => e.d && e.d >= ymd(new Date()) && dday(e.d) <= 31).map((e) => ({ icon: "cal", tone: e.cat === "s" ? "green" : "", t: `${e.t} · D-${dday(e.d)}`, s: e.s || "", when: e.d.slice(5).replace("-", "/"), go: "news", act: true })),
    { icon: "news", t: `새 관세 뉴스: ${NEWS[0].title}`, s: NEWS[0].impact, when: NEWS[0].d.slice(5).replace("-", "/"), go: "news", act: true },
    S.notify.voucher && { icon: "gift", tone: "green", t: "2027년 수출바우처 공고 알림 신청함", s: "공고가 나오면 바로 알려드릴게요 (2026년 공고는 2025년 12월 10일)", when: "신청함", go: "analysis" },
    { icon: "chart", tone: "gray", t: "6월 부속서 III 개정 반영", s: "금형 코드 4개가 계속 부속서 III에 있어요", when: "6월 4일", go: "classify" }
  ].filter(Boolean);
}
function renderNoti() {
  const list = notis(); $("bellN").textContent = list.filter((x) => x.act).length || "";
  $("notiList").innerHTML = list.map((n, i) => `<li><span class="tile ${n.tone || ""}">${ic(n.icon)}</span><p><b>${esc(n.t)}</b>${esc(n.s)}<br><button type="button" class="link" data-ngo="${n.go}">바로 가기</button></p><time>${esc(n.when)}</time></li>`).join("");
  document.querySelectorAll("[data-n]").forEach((x) => { x.checked = !!S.notify[x.dataset.n]; });
  $("nCh").value = S.notify.ch;
}
function openPanel(id) { closePanels(); $(id).hidden = false; $("scrim").hidden = false; $("fab").hidden = true; }
let closePanels = function () { $("chat").hidden = true; $("drawer").hidden = true; $("scrim").hidden = true; $("fab").hidden = false; }
$("bellBtn").onclick = () => { renderNoti(); openPanel("drawer"); };
$("drawerClose").onclick = () => closePanels(); $("scrim").onclick = () => closePanels();
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("scrim").hidden) closePanels(); });
$("notiList").addEventListener("click", (e) => { const b = e.target.closest("[data-ngo]"); if (!b) return; closePanels(); location.hash = b.dataset.ngo; });
$("drawer").addEventListener("change", (e) => {
  const k = e.target.dataset.n; if (k) S.notify[k] = e.target.checked; if (e.target.id === "nCh") S.notify.ch = e.target.value;
  save(); toast(`알림 설정을 저장했어요 · ${S.notify.ch}`);
});

/* ---------- 큰 글씨 (사장님 모드) ---------- */
function applyBig() { document.documentElement.classList.toggle("big", !!S.big); $("bigBtn").setAttribute("aria-pressed", String(!!S.big)); }
$("bigBtn").onclick = () => { S.big = !S.big; save(); applyBig(); toast(S.big ? "글씨를 크게 했어요" : "글씨를 원래대로 했어요"); };

/* ---------- 마지오 매니저 (상담 챗봇) ---------- */
const QUICK = ["우리 회사 관세 얼마나 올라요?", "15%는 한국만 받는 거예요?", "2028년 25%는 확정이에요?", "요즘 관세 뉴스 뭐가 중요해요?", "다가오는 일정 알려줘요", "적자 나는 품목이 뭐예요?", "바이어한테 얼마나 올려달라고 해요?", "받을 수 있는 정부 지원 있어요?", "2028년에 뭐가 바뀌어요?", "HTS 코드가 뭐예요?", "금속 15% 기준이 뭐예요?", "FTA 있어도 관세 내요?", "AI 분류 믿어도 돼요?", "자동차 부품 회사에 팔면 자동차 관세예요?", "금속을 줄이면 관세가 줄어요?", "바이어가 결제기일 늘려 달래요"];
const VIEWNAME = { classify: "품목 분류", analysis: "관세 분석", negotiate: "가격 협상", news: "일정·뉴스" };
let chatLog = [], chatBusy = false;
function ctx() {
  const rows = S.items.map((it) => ({ it, r: calc(it) }));
  const inc = sum(rows, (x) => x.r.inc), now = sum(rows, (x) => x.r.pNow), fut = sum(rows, (x) => x.r.pFut), dNow = sum(rows, (x) => x.r.dNow), dFut = sum(rows, (x) => x.r.dFut);
  const nr = negRows(), nNow = sum(nr, (x) => x.r.pNow), nProf = sum(nr, (x) => x.profit);
  return { rows, inc, now, fut, dNow, dFut, be: keepLine(rows.map((x) => ({...x}))), loss: rows.filter((x) => newLoss(x.r)), pend: todo(), days: Math.max(0, Math.ceil((D28 - new Date()) / 864e5)), nr, nNow, nProf };
}
function ctxText(c) {
  return `회사: ${CNfull()}, 미국에 금형 수출
세율 가정: 부속서 III 금형은 2027년까지 한국 합산 최대 15%, 2028년 1월 1일부터 25%. 부속서에 없는 품목의 12.5%는 미검증 예시 가정. 미등재만으로 301조 적용을 판단하지 말 것. 부속서 III는 금속 무게 15% 미만이면 빠짐.
전체: 관세 지금 ${usdx(c.dNow)} → 2028 ${usdx(c.dFut)} (연 +${usdx(c.inc)}), 이익 지금 ${usdx(c.now)} → 그대로 두면 ${usdx(c.fut)}. 기존 이익 회복 순개선액 ${usdx(Math.max(0,c.now-c.fut))}. 실제 목표가격은 협상 화면에서 과세가격 가정별 계산. 인상까지 D-${c.days}.
품목: ${c.rows.map((x) => `${x.it.name}(${x.it.hts}, ${x.r.t}, 바이어 ${x.it.buyer}, 관세 내는 쪽 ${PYL[x.r.py]}, 관세 +${usdx(x.r.inc)}/년, 2028 이익 ${usdx(x.r.pFut)}, ${x.it.status === "ok" ? "코드 확인" : "AI 추천·확인 전"})`).join("; ")}
최근 관세 뉴스: ${NEWS.slice(0, 5).map((n) => `${n.d} ${n.title} (영향: ${n.impact})`).join(" / ")}
다가오는 일정: ${allEvents().filter((e) => e.d && e.d >= ymd(new Date())).slice(0, 5).map((e) => `${e.d} ${e.t}`).join(" / ")}
지금 협상 화면: ${S.buyer === "__all" ? "전체 바이어" : S.buyer}, ${S.basis === "inc" ? "늘어난 관세" : "관세 전체"}의 ${S.ratio}%를 바이어가 부담 → 2028 이익 ${usdx(c.nProf)} (지금 ${usdx(c.nNow)})`;
}
function faq(q) {
  const c = ctx(), t = q.replace(/\s/g, "");
  if (/자동차부품|차부품|자동차관세|자동차232|자동차회사|전기차회사/.test(t)) return { text: "바이어가 자동차 회사여도, 우리가 파는 게 금형이면 자동차 232조가 아니에요.\n자동차 232조(부품 15%)는 범퍼·도어 같은 자동차 부품(8708 등)에 붙어요. 금형은 8480·8207로 분류돼서 금속 232조가 붙어요. 사출 금형은 부속서 III라 지금 15%, 2028년 25%예요.\n반대로 부품 자체를 판다면 대부분 자동차 232조만 붙고 금속 232조는 겹치지 않아요. 애매하면 관세사에게 확인해 주세요.", go: "classify" };
  if (/금속을줄|금속줄|설계변경|소재변경|15%밑|15%미만|경계/.test(t)) return { text: "네, 일부 품목은 별도 검토가 가능해요. 부속서 I-B·III 물건은 72·73·74·76류(철강·구리·알루미늄 제품)가 아니면, 철강·알루미늄·구리를 합친 무게가 15% 미만일 때 232조가 빠지고 다른 관세 적용 여부를 별도로 확인해야 해요. 앱의 12.5%는 미검증 비교 가정이에요.\n금형은 대부분 강재라 현실적으로 어렵고, 금속 비중이 낮은 부품·조립품에서 쓸 만해요. 관세 분석 → 품목별 대응 전략에서 금속 무게를 바꿔 보면 1년에 얼마 아끼는지 바로 보여 드려요.\n성능, 바이어 승인, 원가도 같이 따져 보고 관세사와 확인하세요.", go: "analysis" };
  if (/사출성형기|성형기|머시닝|로봇|컨베이어|설비|공작기계/.test(t)) return { text: "네, 금형뿐 아니라 사출성형기(8477.10), 성형기 부품(8477.90), 머시닝센터(8457.10), 압연기 롤(8455.30), 산업용 로봇(8428.70), 컨베이어(8428.33·39), 대형 변압기(8504.23)도 부속서 III예요.\n그래서 지금은 합산 15%, 2028년부터 25% 체계로 같이 올라요. 품목 분류 화면의 '관세 코드표'에서 '성형기·공작기계', '산업설비·공조'를 눌러 보세요.", go: "classify" };
  if (/플랜지|관이음|스프링|체인|단조|주물/.test(t)) return { text: "플랜지·관이음쇠(7307), 스프링(7320), 롤러 체인(7315), 단조·주조 철강 제품(7325·7326)은 부속서 I-A라 지금도 50%예요. 73류라 금속 무게 15% 기준도 없어요.\n관세 코드표의 '관이음·플랜지', '스프링·체인·단조품'에서 코드를 볼 수 있어요.", go: "classify" };
  if (/한국만|우리만|혜택|경쟁국|독일|일본|대만|다른나라/.test(t)) return { text: "아니에요. 금형이 들어간 부속서 III의 '합산 15%'는 정상교역국이면 어느 나라든 똑같이 받아요. 한국 이름이 따로 들어간 15% 상한은 이동식 기계(부속서 I-C)뿐이에요.\n그래서 2027년까지는 독일·일본·대만 금형과 같은 조건이고, 2028년엔 다 같이 25% 체계로 올라요. 다만 한국은 한미 FTA로 기본관세가 0%라, 기본관세(사출 금형 3.1%)를 내는 독일·대만보다 조금 유리할 수 있어요.\n관세 분석 화면의 '경쟁국과 비교'에서 볼 수 있어요.", go: "analysis" };
  if (/확정|진짜25|정말25|바뀔수|확실/.test(t)) return { text: "지금 포고문(2026년 4월 11021호, 6월 11032호)에 '2028년 1월 1일부터 부속서 III 품목은 I-B 세율'이라고 이미 적혀 있어요. I-B 세율이 25%라서 마지오는 25%로 계산해요.\n다만 조문이 '25%'를 직접 다시 쓰지 않고 다른 조항을 가리키는 방식이고, 나중 포고로 바뀔 수도 있어요. 확정된 건 '현행 규정상 25%로 돌아간다'까지예요. 세율 가정 바꾸기에서 15% 유지 경우도 비교해 보세요.", go: "analysis" };
  if (/AI|인공지능|믿어|정확도|틀리/.test(t)) return { text: `AI는 미국 코드 '후보'를 골라 드리는 거예요. 미국 세관 판정례로 만든 시험에서 가장 좋은 AI도 10자리 정답률이 40% 정도였어요(2025년 연구).\n마지오 자체 시험(정답을 매긴 15개 품목)에서는 키워드 규칙이 ${accRule().filter((x) => x.ok).length}개를 맞혔어요. 품목 분류 → 분류 정확도 시험에서 볼 수 있어요.\n그래서 마지오는 AI가 고른 코드를 사장님이 '확인'해야 계산을 확정하고, 헷갈리는 건 관세사 확인 요청서로 묶어 드려요. 세율과 이익 계산은 AI가 아니라 정해진 규칙으로 해요.`, go: "classify" };
  if (/추가요청|창구|1월|5월|9월|새품목|추가될/.test(t)) return { text: "예전엔 1·5·9월에 미국 업계가 품목 추가를 신청하는 창구가 있었는데, 2026년 4월 개편 때 없어졌어요.\n지금은 상무부·USTR이 필요할 때마다 직접 추가해요. 8월에도 14개 품목 추가를 제안했어요. 날짜를 미리 알 수 없어서 마지오가 관보를 보고 알려드릴게요.", go: "news" };
  if (/결제기일|결제|외상|대금|기일/.test(t)) return { text: "관세를 나누는 대신 결제기일을 늘려 달라는 바이어도 있어요. 그만큼 돈이 늦게 들어오니 이자 비용이 생겨요.\n가격 협상 화면 아래 '바이어가 다른 걸 요구하면?'에서 연장 일수와 금리를 넣으면, 그게 관세 몇 %를 떠안는 것과 같은지 계산해 드려요.", go: "negotiate" };
  if (/FCA|DDP|인도조건|조건바꾸|수입자/.test(t)) return { text: "DDP는 우리 회사가 미국 관세까지 내는 조건이고, FCA·FOB는 바이어가 수입자로 관세를 내요.\nFCA로 바꾸면 2028년 관세를 바이어가 직접 내는 대신, 보통 단가를 조금 낮춰 줘야 해요. 가격 협상 화면의 '바이어가 다른 걸 요구하면? → 인도조건 바꾸기'에서 얼마까지 낮춰도 되는지 볼 수 있어요.", go: "negotiate" };
  if (/301|과잉생산|공청회|12\.5/.test(t)) return { text: "부속서에 없는 품목은 232조 대신 301조 관세를 내요. 지금 한국은 12.5%(강제노동 301조)예요.\n11월 25일 USTR이 과잉생산 301조 관세안을 냈는데, 한국은 한미 합의대로 최대 15%예요. 의견서는 2027년 1월 5일까지, 공청회는 1월 25일이고 그 뒤 확정될 수 있어요. 232조가 붙는 금형에는 겹쳐 붙지 않아요.", go: "news" };
  if (/적자|손해|마이너스/.test(t)) return c.loss.length ? { text: `2028년에 적자로 바뀌는 품목은 ${c.loss.length}개예요.\n${c.loss.map((x) => `· ${x.it.name}: ${usd(x.r.pFut)}`).join("\n")}\n관세 분석 화면에서 '적자 품목만'을 누르면 모아서 볼 수 있어요.`, go: "analysis" } : { text: "지금 조건에서는 적자로 바뀌는 품목이 없어요.", go: "analysis" };
  if (/바이어|협상|올려|인상해|메일|가격/.test(t)) return { text: `선택한 시나리오에서 기존 이익 회복에 필요한 순개선액은 ${usd(Math.max(0,c.now-c.fut))}예요. 단가 조정 시 관세도 달라질 수 있으므로 협상 화면의 거래별 목표가격을 확인하세요.\n가격 협상 화면에서 바이어별로 비율을 바꿔 보고, 그대로 영어 메일 초안까지 만들 수 있어요.`, go: "negotiate" };
  if (/15|금속|무게/.test(t)) return { text: "부속서 I-B와 III에 있는 물건은 금속 무게가 전체의 15%보다 적으면 금속 관세 대상에서 빠져요.\n그런데 금형은 대부분 금속이라 85~98%예요. 그래서 설계를 바꿔 빠져나가기는 어려워요.", go: "classify" };
  if (/뉴스|소식|기사/.test(t)) return { text: `최근 관세 소식 중에 사장님 회사에 중요한 건 이거예요.\n${NEWS.filter((n) => n.hot).map((n) => `· ${n.d.slice(5).replace("-", "/")} ${n.title}\n  → ${n.impact}`).join("\n")}\n자세한 건 일정·뉴스 화면에서 볼 수 있어요.`, go: "news" };
  if (/일정|언제까지|마감|캘린더|달력/.test(t)) { const up = allEvents().filter((e) => e.d && e.d >= ymd(new Date())).slice(0, 4); return { text: `다가오는 주요 일정이에요.\n${up.map((e) => `· ${e.d.replace(/-/g, ".")} ${e.t} (D-${dday(e.d)})`).join("\n")}\n일정·뉴스 화면에서 구글 캘린더에 바로 넣을 수 있어요.`, go: "news" }; }
  if (/지원|바우처|정부|보조|도움/.test(t)) return { text: "중기부 수출바우처에 관세 대응 패키지가 합쳐져 있어요. 관세 피해 컨설팅, 대체 공급망 찾기 같은 서비스를 쓸 수 있고, 관세 대응 패키지를 쓰면 기업당 최대 5천만 원까지 한도를 더 받을 수 있어요.\n2026년 사용 기간은 11월 30일까지라, 2027년 공고가 나오면 알려드릴게요. 관세 분석 화면의 '받을 수 있는 정부 지원'에서 자세히 볼 수 있어요.", go: "analysis" };
  if (/환율|원화|원으로/.test(t)) return { text: `위쪽의 '원' 버튼을 누르면 모든 금액을 원화로 바꿔서 보여드려요. 지금은 1달러 = ${(S.fx || FX0).toLocaleString()}원으로 계산해요. 환율은 관세 분석 화면 맨 아래 '세율 가정 바꾸기'에서 바꿀 수 있어요.\n원가는 원화라서 원화가 강해지면 이익이 줄어요. 관세 분석 화면 '환율 리스크'에서 손익분기 환율을 볼 수 있어요.`, go: "analysis" };
  if (/볼트|너트|밸브|펌프|베어링|기어|커플링|프레스|다른품목|코드표/.test(t)) return { text: "금형 말고도 프레스 금형, 볼트·너트, 밸브, 펌프, 베어링, 기어까지 관세 코드표에 넣어 뒀어요.\n· 볼트·너트(7318)는 부속서 I-A라 지금도 50%예요.\n· 밸브·펌프 부품, 베어링, 기어 일부는 부속서 I-B(25%)예요.\n· 프레스 금형(8207.30)과 축 커플링 일부는 부속서 III라 2028년에 15% → 25%로 올라요.\n품목 분류 화면의 '관세 코드표 보기'에서 다 볼 수 있어요.", go: "classify" };
  if (/FTA|겹|중복|상호관세|같이/.test(t)) return { text: "232조 관세는 한미 FTA와 따로 붙어요. FTA로 기본 관세가 0%여도 232조 관세는 그대로 내요.\n대신 232조가 붙는 철강·금속 제품에는 상호관세가 겹쳐서 붙지 않아요. 한 물건에는 232조 세율이 하나만 적용돼요.\n자세한 건 관세사와 한 번 더 확인해 주세요.", go: "classify" };
  if (/HTS|코드|분류|HS/i.test(t)) return { text: "HTS 코드는 미국이 물건마다 붙이는 10자리 번호예요. 이 번호로 관세가 정해져요.\n한국은 사출·압축 금형을 8480.71-0000 하나로 신고하지만, 미국은 여러 줄로 나누고 줄마다 관세가 달라요. 그래서 마지오가 제품 설명을 보고 미국 코드를 골라드리고, 사장님이 확인하시면 돼요.", go: "classify" };
  if (/2028|언제|바뀌|변경|날짜/.test(t)) return { text: `2028년 1월 1일부터 부속서 III 금형의 관세가 합산 최대 15%에서 25%로 오른다고 보고 계산했어요. 오늘부터 D-${c.days}예요.\n그 전에 바이어와 가격 얘기를 시작해 두시는 게 좋아요.`, go: "analysis" };
  if (/얼마|관세|증가|올라|오르/.test(t)) return { text: `2028년부터 관세를 1년에 ${usd(c.inc)} 더 내게 돼요. 지금 ${usd(c.dNow)}에서 ${usd(c.dFut)}로 늘어요.\n그대로 두면 이익이 ${usd(c.now)}에서 ${usd(c.fut)}로 줄어요.`, go: "analysis" };
  return { text: "그 질문은 제가 아직 정확히 답하기 어려워요. 관세나 협상에 관한 거라면 아래 버튼 중에서 골라 보시겠어요?\n세율·신고처럼 중요한 결정은 관세사와 한 번 더 확인해 주세요.", go: null };
}
function addMsg(who, text, go) {
  const wrap = document.createElement("div"); wrap.className = who === "bot" ? "bot-row" : "";
  const m = document.createElement("div"); m.className = "msg " + who; m.textContent = text;
  if (go) { const b = document.createElement("button"); b.type = "button"; b.className = "go"; b.textContent = `${VIEWNAME[go]} 화면 보기 →`; b.onclick = () => { closePanels(); location.hash = go; }; m.appendChild(document.createElement("br")); m.appendChild(b); }
  if (who === "bot" && "speechSynthesis" in window) { const sp = document.createElement("button"); sp.type = "button"; sp.className = "speak"; sp.innerHTML = `${ic("speak")}읽어주기`; sp.onclick = () => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = "ko-KR"; u.rate = .95; speechSynthesis.speak(u); } catch (e) { toast("이 기기에서는 읽어주기를 쓸 수 없어요"); } }; m.appendChild(document.createElement("br")); m.appendChild(sp); }
  if (who === "bot") { wrap.innerHTML = '<svg class="mascot" aria-hidden="true"><use href="#mascot"/></svg>'; wrap.appendChild(m); $("chatBody").appendChild(wrap); }
  else { m.style.alignSelf = "flex-end"; $("chatBody").appendChild(m); }
  $("chatBody").scrollTop = $("chatBody").scrollHeight; return m;
}
async function ask(q) {
  q = q.trim(); if (!q || chatBusy) return; chatBusy = true;
  addMsg("me", q); chatLog.push({ role: "user", content: q }); $("chatIn").value = "";
  const row = document.createElement("div"); row.className = "bot-row"; row.innerHTML = '<svg class="mascot" aria-hidden="true"><use href="#mascot"/></svg><div class="msg bot typing"><i></i><i></i><i></i></div>';
  $("chatBody").appendChild(row); $("chatBody").scrollTop = $("chatBody").scrollHeight;
  let text = "", go = null; const sample = await ai();
  if (sample) {
    const hist = chatLog.slice(-6).map((m) => `${m.role === "user" ? "사장님" : "마지오"}: ${m.content}`).join("\n");
    const prompt = `너는 '마지오 매니저'야. 미국에 금형을 수출하는 50~60대 중소기업 사장님께 설명하듯, 쉬운 해요체로 3~4문장 이내로 답해. 전문용어는 풀어서 말해. 숫자는 아래 데이터에 있는 것만 쓰고 지어내지 마. 확실하지 않은 세율·신고 문제는 관세사 확인을 권해.
마지막 줄에 사장님이 볼 화면이 있으면 [화면:classify] [화면:analysis] [화면:negotiate] [화면:news] 중 하나만 붙여. 없으면 붙이지 마.

데이터:
${ctxText(ctx())}

대화:
${hist}
마지오:`;
    try {
      const res = await sample(prompt, { modelTier: "default", onText: ({ text: t }) => { const el = row.querySelector(".msg"); el.classList.remove("typing"); el.textContent = t.replace(/\[화면:\w+\]/g, "").trim(); $("chatBody").scrollTop = $("chatBody").scrollHeight; } });
      text = res.text || "";
      const m = text.match(/\[화면:(classify|analysis|negotiate|news)\]/); if (m) go = m[1];
      text = text.replace(/\[화면:\w+\]/g, "").trim();
    } catch (e) { text = ""; }
  }
  if (!text) { await new Promise((r) => setTimeout(r, 500)); const f = faq(q); text = f.text; go = f.go; }
  row.remove(); addMsg("bot", text, go); chatLog.push({ role: "assistant", content: text }); chatBusy = false;
}
function openChat() {
  openPanel("chat");
  if (!$("chatBody").children.length) addMsg("bot", "안녕하세요, 마지오 매니저예요.\n관세나 바이어 협상 때문에 궁금한 걸 편하게 물어보세요. 아래 버튼을 누르거나, 마이크를 눌러 말로 물어보셔도 돼요.");
  $("chatQuick").innerHTML = QUICK.map((q) => `<button type="button" data-qq="${esc(q)}">${esc(q)}</button>`).join("");
  ai().then((s) => { $("chatMode").textContent = s ? "AI 상담 · 우리 회사 숫자로 답해요" : "기본 상담 · 자주 묻는 질문으로 답해요"; });
  setTimeout(() => $("chatIn").focus(), 50);
}
$("fab").onclick = openChat; $("chatClose").onclick = () => closePanels();
$("chatQuick").addEventListener("click", (e) => { const b = e.target.closest("[data-qq]"); if (b) ask(b.dataset.qq); });
$("chatForm").addEventListener("submit", (e) => { e.preventDefault(); ask($("chatIn").value); });

/* 말로 물어보기: Claude 안에서는 dictation, 크롬에서는 Web Speech */
let dict = null, rec = null, listening = false;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
(async () => { try { if (typeof claude !== "undefined") dict = await claude.use("dictation"); } catch (e) { dict = null; }
  if (dict) { dict.onFinal(({ text }) => { $("chatIn").value = ($("chatIn").value + " " + text).trim(); }); dict.onState(({ state }) => { listening = state === "listening"; $("micBtn").setAttribute("aria-pressed", String(listening)); if (!listening && $("chatIn").value.trim()) ask($("chatIn").value); }); }
  $("micBtn").hidden = !(dict || SR); })();
$("micBtn").onclick = () => {
  if (dict) { if (listening) dict.stop().catch(() => {}); else dict.start().catch(() => toast("마이크를 쓸 수 없어요. 글로 물어봐 주세요")); return; }
  if (!SR) return;
  if (listening && rec) { rec.stop(); return; }
  rec = new SR(); rec.lang = "ko-KR"; rec.interimResults = true;
  rec.onresult = (e) => { $("chatIn").value = Array.from(e.results).map((r) => r[0].transcript).join(""); };
  rec.onend = () => { listening = false; $("micBtn").setAttribute("aria-pressed", "false"); if ($("chatIn").value.trim()) ask($("chatIn").value); };
  rec.onerror = () => toast("마이크를 쓸 수 없어요. 글로 물어봐 주세요");
  listening = true; $("micBtn").setAttribute("aria-pressed", "true"); rec.start();
};

/* ---------- 금액 단위 (원화/달러) ---------- */
function applyCur() { document.querySelectorAll("[data-cur]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cur === S.cur))); $("fx").value = S.fx; }
document.querySelector(".cur").addEventListener("click", (e) => { const b = e.target.closest("[data-cur]"); if (!b || b.dataset.cur === S.cur) return; S.cur = b.dataset.cur; save();
  document.querySelectorAll("[data-v]").forEach((el) => el.removeAttribute("data-v")); renderAll(); toast(S.cur === "krw" ? `원화로 보여드려요 · 1달러 = ${S.fx.toLocaleString()}원` : "달러로 보여드려요"); });
$("fx").addEventListener("change", (e) => { S.fx = Math.max(500, +e.target.value || FX0); save(); renderAll(); toast(`환율을 1달러 = ${S.fx.toLocaleString()}원으로 바꿨어요`); });

/* ---------- 공통 모달 ---------- */
function openModal(title, sub, icon, html, tone = "") {
  closePanels(); $("modalTitle").textContent = title; $("modalSub").textContent = sub;
  $("modalIcon").innerHTML = icon === "mascot" ? '<svg class="mascot" style="width:44px;height:44px" aria-hidden="true"><use href="#mascot"/></svg>' : `<span class="tile ${tone}">${ic(icon)}</span>`;
  $("modalBody").innerHTML = html; $("modal").hidden = false; $("scrim").hidden = false; $("fab").hidden = true;
  setTimeout(() => { const f = $("modal").querySelector("button,textarea,input"); if (f) f.focus(); }, 30);
}
const _close = closePanels;
closePanels = function () { _close(); $("modal").hidden = true; };
$("modalClose").onclick = () => closePanels();
async function copyText(t) { try { await navigator.clipboard.writeText(t); toast("복사했어요"); } catch (e) { toast("복사가 막혀 있어요. 글을 직접 선택해서 복사해 주세요"); } }

/* ---------- 용어 풀이 (쉬운 말) ---------- */
const TERMS = {
  HTS: ["HTS 코드", "미국이 수입하는 물건마다 붙이는 10자리 번호예요. 이 번호로 관세가 정해져요. 한국 HS 코드와 앞 6자리는 같지만, 뒤 4자리는 미국이 따로 나눠요."],
  "232": ["232조 관세", "미국이 '국가 안보'를 이유로 철강·알루미늄·구리가 들어간 물건에 매기는 관세예요. 2026년 4월부터 부속서(목록)별로 세율이 달라졌어요."],
  track: ["트랙 (부속서)", "같은 금형이라도 어느 목록(부속서)에 들어가느냐에 따라 세율이 달라요. 마지오는 부속서 I-A(50%), I-B(25%), III(지금 15% → 2028년 25%), 미검증 세율 가정(12.5%)으로 나눠 계산해요."],
  DDP: ["누가 관세를 내나요? (DDP · FCA · DAP)", "DDP 조건이면 우리 회사가 미국 관세까지 내고 물건을 넘겨요. FCA·DAP 조건이면 미국 바이어가 수입자로서 관세를 내요. 계약 조건만 바꿔도 관세 부담이 바이어 쪽으로 넘어갈 수 있어요."],
  fta: ["FTA와 232조 관세", "232조 관세는 국가 안보 조치라서 한미 FTA 혜택과 상관없이 붙어요. FTA로 기본 관세가 0%여도 232조 관세는 내야 해요. 대신 232조가 붙는 철강 제품에는 상호관세가 겹치지 않아요."],
  ntr: ["부속서 III 15%는 누가 받나요?", "금형이 들어간 부속서 III의 '기본관세 합산 15%'는 정상교역(NTR) 국가면 모두 받아요. 한국만의 혜택이 아니에요. 러시아·북한처럼 정상교역 관계가 아닌 나라만 25%예요. 한국 이름이 들어간 15% 상한은 6월에 생긴 부속서 I-C(이동식 기계)예요."],
  metal: ["금속 무게 15% 기준", "부속서 I-B와 III 물건은 금속 무게가 전체의 15%보다 적으면 금속 관세에서 빠져요. 단, 72·73·74·76류(철강·구리·알루미늄 제품, 볼트·너트 등)는 이 기준 없이 매겨요. 금형은 대부분 85~98%가 금속이라 해당되기 어려워요."]
};
document.addEventListener("click", (e) => { const t = e.target.closest(".term"); if (!t) return; e.preventDefault(); const d = TERMS[t.dataset.term]; if (!d) return;
  openModal(d[0], "쉬운 말 풀이", "mascot", `<p style="font-size:17px;line-height:1.7;margin:0">${esc(d[1])}</p><div class="row"><button type="button" class="btn ghost" id="askMore">마지오 매니저에게 더 물어보기</button></div>`);
  $("askMore").onclick = () => { closePanels(); openChat(); ask(`${d[0]}가 뭐예요?`); }; });

/* ---------- 엑셀로 한 번에 올리기 ---------- */
const BULK_HEAD = ["품목명", "제품 설명", "한국 HS", "금속 무게(%)", "과세가격(USD)", "원가(USD)", "연간 수량", "바이어", "관세 내는 쪽(우리/바이어/모름)", "실제 계약가(USD)", "별도 물류비(USD)", "단가 인하 전가율(%)"];
const BULK_EX = [["냉장고 도어 사출금형", "냉장고 문 손잡이용 플라스틱 사출금형", "8480.71-0000", "90", "70000", "52000", "6", "B사 (가전)", "우리", "80500", "0", "0"], ["샴푸 용기 블로우 금형", "샴푸 병을 부풀려 만드는 금형", "8480.79-0000", "88", "40000", "30000", "5", "C사 (화장품 용기)", "바이어", "40000", "0", "30"]];
function parseTable(txt) {
  const lines = txt.replace(/\r/g, "").split("\n").filter((l) => l.trim());
  const sep = lines[0] && lines[0].includes("\t") ? "\t" : ",";
  const rows = lines.map((l) => { const out = []; let cur = "", q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === sep && !q) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out.map((x) => x.trim()); });
  if (rows[0] && /품목|name/i.test(rows[0][0])) rows.shift();
  const num = (v) => { const t = String(v ?? "").replace(/[,$\s원%]/g, ""); return t === "" || !/^-?\d*\.?\d+$/.test(t) ? NaN : +t; };
  return rows.filter((r) => r[0]).map((r, i) => {
    const metal = num(r[3]), price = num(r[4]), cost = num(r[5]), qty = num(r[6]), err = [];
    if (isNaN(metal)) err.push("금속 무게가 비었거나 숫자가 아니에요"); else if (metal < 0 || metal > 100) err.push("금속 무게는 0~100 사이여야 해요");
    if (isNaN(price) || price < 0) err.push("단가가 비었거나 0보다 작아요");
    if (isNaN(cost) || cost < 0) err.push("원가가 비었거나 0보다 작아요");
    if (isNaN(qty) || qty < 1 || !Number.isInteger(qty)) err.push("연간 수량은 1 이상 정수여야 해요");
    const pw = String(r[8] || ""), payer = /우리|DDP|us|수출/i.test(pw) ? "us" : /바이어|buyer|FCA|FOB|DAP|EXW|수입/i.test(pw) ? "buyer" : "";
    const salePrice = r[9] ? num(r[9]) : undefined, logistics = r[10] ? num(r[10]) : 0, indirectPct = r[11] ? num(r[11]) : 0;
    if (salePrice !== undefined && (!Number.isFinite(salePrice) || salePrice < 0)) err.push("계약가격 오류");
    if (!Number.isFinite(logistics) || logistics < 0) err.push("물류비 오류");
    if (!Number.isFinite(indirectPct) || indirectPct < 0 || indirectPct > 100) err.push("전가율은 0~100%예요");
    return { row: i + 1, err, salePrice, logistics, indirectPct, priceSource: salePrice === undefined ? "legacy-assumption" : "user", name: r[0], desc: r[1] || r[0], kr: r[2] || "", metal: metal / 100, price, cost, qty, buyer: r[7] || "신규 바이어", payer };
  });
}
async function aiBulk(list) {
  const sample = await ai(); if (!sample) return null;
  const codes = CODES.map((c) => `${c.hts} | ${c.grp} | ${c.name} | 한국 ${c.kr}`).join("\n");
  const q = `너는 미국 관세 품목 분류 보조야. 각 품목에 대해 아래 후보 중 하나만 골라.\n후보:\n${codes}\n\n품목:\n${list.map((x, i) => `${i}. ${x.name} / ${x.desc} / 한국 HS ${x.kr || "모름"}`).join("\n")}\n\nJSON 배열만 답해: [{"i":번호,"hts":"후보 코드","confidence":0~1,"reason":"해요체 한 문장"}]`;
  try { const res = await sample(q, { modelTier: "default" }); const m = (res.text || "").match(/\[[\s\S]*\]/); return m ? JSON.parse(m[0]) : null; } catch (e) { return null; }
}
function openBulk() {
  const csv = [BULK_HEAD, ...BULK_EX].map((r) => r.join("\t")).join("\n");
  openModal("엑셀로 한 번에 올리기", "품목이 많아도 한 번에 진단해요", "sheet", `
    <ol class="steps"><li><span class="n">1</span><span><b>양식대로 엑셀에 적어요</b><small>${BULK_HEAD.join(" · ")}</small></span></li>
    <li><span class="n">2</span><span><b>엑셀에서 표를 복사해서 아래에 붙여넣어요</b><small>CSV 파일을 올려도 돼요</small></span></li>
    <li><span class="n">3</span><span><b>'진단하기'를 누르면 AI가 미국 코드를 골라요</b><small>품목 분류 화면에서 하나씩 확인하면 끝나요</small></span></li></ol>
    <h3>엑셀 표 붙여넣기</h3><textarea id="bulkTxt" placeholder="여기에 붙여넣기 (Ctrl+V)">${esc(csv)}</textarea>
    <div class="preview" id="bulkPrev"></div>
    <div class="row"><label class="btn ghost" style="margin:0">CSV 파일 고르기<input type="file" id="bulkFile" accept=".csv,.tsv,.txt" hidden></label>
      <button type="button" class="btn ghost" id="bulkTpl">양식 복사</button>
      <button type="button" class="btn" id="bulkGo">${ic("spark")}진단하기</button></div>
    <p class="muted">예시 두 줄이 들어가 있어요. 지우고 우리 회사 품목을 붙여넣으세요.</p>`, "");
  const prev = () => { const r = parseTable($("bulkTxt").value), bad = r.filter((x) => x.err.length);
    $("bulkPrev").innerHTML = !r.length ? "아직 읽은 품목이 없어요" : `${r.length}개 품목을 읽었어요: ${esc(r.slice(0, 3).map((x) => x.name).join(", "))}${r.length > 3 ? " 외" : ""}${bad.length ? `<ul class="bulkerr">${bad.map((x) => `<li><b>${x.row}행 ${esc(x.name)}</b> · ${esc(x.err.join(", "))}</li>`).join("")}</ul><span class="neg-v">고친 뒤 진단할 수 있어요</span>` : ""}`; };
  $("bulkTxt").oninput = prev; prev();
  $("bulkTpl").onclick = () => copyText([BULK_HEAD, ...BULK_EX].map((r) => r.join("\t")).join("\n"));
  $("bulkFile").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; const buf = await f.arrayBuffer(); let t; try { t = new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch (er) { t = new TextDecoder("euc-kr").decode(buf); } $("bulkTxt").value = t; prev(); };
  $("bulkGo").onclick = async () => {
    const list = parseTable($("bulkTxt").value); if (!list.length) { toast("붙여넣은 품목이 없어요. 엑셀 표를 복사해서 붙여넣어 주세요"); return; }
    const bad = list.filter((x) => x.err.length); if (bad.length) { prev(); toast(`${bad.length}개 행을 먼저 고쳐 주세요 (${bad.map((x) => x.row + "행").join(", ")})`); return; }
    const b = $("bulkGo"); b.disabled = true; b.innerHTML = `${ic("spark")}${list.length}개 진단 중`;
    const res = (await aiBulk(list)) || [];
    list.forEach((x, i) => { const a = res.find((r) => +r.i === i && CODES.some((c) => c.hts === r.hts)); const o = a ? { hts: a.hts, confidence: a.confidence, reason: a.reason, ask: "", by: "ai" } : ruleClassify(x.desc, x.kr);
      const { row, err, ...y } = x; S.items.push({ id: "b" + Date.now() + i, ...y, kr: x.kr || code(o.hts).kr, hts: o.hts, aiHts: o.hts, status: "ai", conf: null, need: !!o.need, reason: o.reason, ask: o.ask, by: o.by }); });
    S.filter = "todo"; S.sel = S.items[S.items.length - list.length].id; save(); closePanels(); location.hash = "classify"; renderAll();
    const nd = S.items.slice(-list.length).filter((x) => x.need).length;
    toast(`${list.length}개 품목을 진단했어요.${nd ? ` ${nd}개는 설명 보완이 필요해요.` : ""} 하나씩 확인해 주세요`);
  };
}
$("bulkBtn").onclick = openBulk;

/* ---------- 관세사 확인 요청서 · 한 장 요약 · 정부 지원 ---------- */
function brokerText() {
  const list = todo().length ? todo() : S.items;
  return `관세사님께,

${CNfull()}입니다. 미국으로 수출하는 금형의 HTS 코드와 232조 부속서 적용 여부를 확인 부탁드립니다.

${list.map((it, i) => { const c = code(it.hts); return `${i + 1}. ${it.name}
   - 제품 설명: ${it.desc}
   - 한국 HS: ${it.kr || "모름"} / 금속 무게 비율: ${fmtM(it.metal)} / 관세 내는 쪽: ${PYL[payerOf(it)]}
   - 저희가 본 미국 HTS: ${it.hts} (${c.annex})
   - 확인 부탁드릴 점: ${it.ask || "이 코드와 부속서 분류가 맞는지"}`; }).join("\n\n")}

추가로 확인 부탁드립니다.
- 부속서 III 금형의 2028년 1월 1일 이후 세율(25%) 적용 여부
- 부속서에 없는 8480 코드(다이캐스팅 금형, 몰드베이스)의 실제 적용 세율

감사합니다.`;
}
function brokerRows() {
  return (todo().length ? todo() : S.items).map((it) => { const r = calc(it); return { name: it.name, desc: it.desc, kr: it.kr || "모름", hts: it.hts, annex: r.c.annex, track: r.t, metal: +(it.metal * 100).toFixed(2), rev: r.rev, dFut: r.cFut, py: PYL[r.py], st: it.status === "ok" ? "사용자 확인" : "AI 추천 (확인 전)", ask: it.ask || "이 코드와 부속서 분류가 맞는지" }; });
}
function brokerTable(sep) {
  const q = (v) => sep === "," ? `"${String(v).replace(/"/g, '""')}"` : String(v).replace(/[\t\n]/g, " ");
  return [["번호", "품목", "제품 설명", "한국 HS", "미국 HTS (추정)", "부속서", "적용 트랙", "금속 무게(%)", "연 매출(USD)", "2028 관세(USD, 통관)", "관세 내는 쪽", "상태", "확인할 점", "관세사 회신 코드", "관세사 의견"], ...brokerRows().map((x, i) => [i + 1, x.name, x.desc, x.kr, x.hts, x.annex, x.track, x.metal, Math.round(x.rev), Math.round(x.dFut), x.py, x.st, x.ask, "", ""])].map((r) => r.map(q).join(sep)).join("\n");
}
function openBroker() {
  openModal("관세사 확인 요청서", `확인 전 품목 ${todo().length || S.items.length}개를 정리했어요`, "file", `
    <p style="margin:0 0 10px">그대로 복사해서 문자·카카오톡·메일로 보내세요. 고칠 곳은 바로 고쳐도 돼요.</p>
    <textarea id="brokerTxt">${esc(brokerText())}</textarea>
    <div class="row"><button type="button" class="btn" id="brokerCopy">복사하기</button></div>
    <h3 style="margin:18px 0 6px">관세사 확인용 요약표</h3>
    <p class="muted" style="margin:0 0 8px">관세사가 칸마다 답을 채워 돌려주면 돼요. 엑셀·구글 시트에 그대로 붙여 넣을 수 있어요.</p>
    <div class="scroll"><table class="tbl" style="min-width:620px"><thead><tr><th>품목</th><th>한국 HS</th><th>미국 HTS (추정)</th><th>부속서</th><th class="n">금속</th><th class="n">2028 관세/년</th><th>확인할 점</th></tr></thead><tbody>${brokerRows().map((x) => `<tr><td>${esc(x.name)}</td><td class="num">${esc(x.kr)}</td><td class="num">${esc(x.hts)}</td><td>${esc(x.annex)}</td><td class="n">${x.metal}%</td><td class="n">${usd(x.dFut)}</td><td style="min-width:180px">${esc(x.ask)}</td></tr>`).join("")}</tbody></table></div>
    <div class="row"><button type="button" class="btn ghost" id="brokerTsv">표 복사 (엑셀에 붙여넣기)</button><button type="button" class="btn ghost" id="brokerCsv">CSV 파일 받기</button></div>`);
  $("brokerCopy").onclick = () => copyText($("brokerTxt").value);
  $("brokerTsv").onclick = () => copyText(brokerTable("\t"));
  $("brokerCsv").onclick = () => { try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + brokerTable(",")], { type: "text/csv" })); a.download = "관세사_확인표.csv"; a.click(); toast("CSV 파일을 받았어요"); } catch (e) { toast("이 화면에서는 파일 받기가 막혀 있어요. '표 복사'를 써 주세요"); } };
}
function reportData() {
  const rows = S.items.map((it) => ({ it, r: calc(it) })), inc = sum(rows, (x) => x.r.inc), now = sum(rows, (x) => x.r.pNow), fut = sum(rows, (x) => x.r.pFut);
  const dNow = sum(rows, (x) => x.r.dNow), dFut = sum(rows, (x) => x.r.dFut), be = dFut ? 1 - dNow / dFut : 0;
  const top = rows.slice().sort((a, b) => b.r.inc - a.r.inc).slice(0, 3), loss = rows.filter((x) => newLoss(x.r));
  const buyers = [...new Set(S.items.map((x) => x.buyer))].map((b) => ({ b, inc: sum(rows.filter((x) => x.it.buyer === b), (x) => x.r.inc) })).sort((a, b) => b.inc - a.inc);
  return { rows, inc, cInc: sum(rows, (x) => x.r.cInc), now, fut, be, top, loss, buyers, days: Math.max(0, Math.ceil((D28 - new Date()) / 864e5)) };
}
function reportText(d) {
  return `[마지오 한 장 요약] ${CNfull()} · ${new Date().toLocaleDateString("ko-KR")}
1. 2028년 1월 1일(D-${d.days})부터 우리 회사가 내는 미국 관세가 1년에 ${usd(d.inc)} 늘어요. (통관 전체 +${usd(d.cInc)}, 차액은 바이어가 수입자로 직접 냄)
2. 그대로 두면 이익이 ${usd(d.now)} → ${usd(d.fut)} (지금의 ${pct(d.now ? Math.max(0, d.fut) / d.now : 0)})
3. 적자로 바뀌는 품목: ${d.loss.length ? d.loss.map((x) => x.it.name).join(", ") : "없음"}
4. 관세가 많이 오르는 품목: ${d.top.map((x) => `${x.it.name}(+${usd(x.r.inc)})`).join(", ")}
5. 기존 이익 회복 순개선액 ${usd(Math.max(0,d.now-d.fut))}. 실제 목표가격은 계약가격·과세가격 연결 가정에 따라 달라져요.
6. 할 일: 코드 확인 ${todo().length}개 → 관세사 확인 / 바이어 ${d.buyers.length}곳과 가격 협상 (큰 순서: ${d.buyers.slice(0, 3).map((x) => x.b).join(", ")}) / 수출바우처 관세 대응 패키지 신청 준비
※ 가정 포함 시나리오예요. 계약가격·코드·세율의 확인 상태는 관세 분석 화면에서 확인하세요.`;
}
function openReport() {
  const d = reportData();
  openModal("한 장 요약 보고서", "경영회의·은행 상담 때 그대로 쓰세요", "chart", `
    <div class="rep"><h4>${esc(CNfull())} · 미국 관세 영향 요약</h4><div class="muted">${new Date().toLocaleDateString("ko-KR")} 기준 · 마지오</div>
      <div class="grid3"><div><small>2028년 우리 부담 관세 증가</small><b>+${usd(d.inc)}</b><small>통관 전체 +${usd(d.cInc)}</small></div><div><small>그대로 두면 이익</small><b>${money(d.fut)}</b></div><div><small>기존 이익 회복 순개선액</small><b>${usd(Math.max(0,d.now-d.fut))}</b></div></div>
      <b>꼭 봐야 할 것</b><ol>
        <li>세율 인상까지 D-${d.days} (2028.1.1, 부속서 III 15% → 25%)</li>
        <li>적자로 바뀌는 품목: ${d.loss.length ? esc(d.loss.map((x) => x.it.name).join(", ")) : "없음"}</li>
        <li>관세가 많이 오르는 품목: ${esc(d.top.map((x) => `${x.it.name} +${usd(x.r.inc)}`).join(", "))}</li>
        <li>협상 우선 바이어: ${esc(d.buyers.slice(0, 3).map((x) => `${x.b} +${usd(x.inc)}`).join(", "))}</li>
        <li>할 일: 코드 확인 ${todo().length}개, 바이어 협상, 수출바우처 관세 대응 패키지 준비</li></ol>
      <p class="muted" style="margin:10px 0 0">가정 포함 시나리오예요. 입력 확인 상태와 미검증 세율은 관세 분석 화면에서 확인하세요.</p></div>
    <div class="row noprint"><button type="button" class="btn" id="repPrint">인쇄 · PDF 저장</button><button type="button" class="btn ghost" id="repCopy">글로 복사</button></div>`);
  $("repPrint").onclick = () => { try { window.print(); } catch (e) { toast("이 화면에서는 인쇄가 막혀 있어요. '글로 복사'를 써 주세요"); } };
  $("repCopy").onclick = () => copyText(reportText(d));
}
function openSupport() {
  openModal("받을 수 있는 정부 지원", "관세 때문에 힘든 수출 중소기업용", "gift", `
    <div class="sup tools"><b>먼저 써 볼 무료 조회 도구</b>
      <ul><li><b>KOTRA 온라인 관세 확인 시스템</b> · 한국 HS 6자리나 품목명을 넣으면 미국 코드 후보와 추가관세율이 나와요. 화면에 적힌 기준일이 2026년 6월 11일이라, 그 뒤 바뀐 내용은 늦게 반영될 수 있어요. <a href="https://www.kotra.or.kr/cmm/trade_barrier_119_v2.html" target="_blank" rel="noopener">조회하기 →</a></li>
      <li><b>관세청 미국 HTS↔한국 HSK 10단위 연계표</b> · 철강·구리·알루미늄 연계표(2026년 4월 30일) 등 품목군별 엑셀 파일이에요. 법적 효력은 없고, 개정될 때마다 새 글이 올라와요. <a href="https://www.customs.go.kr/ftaportalkor/na/ntt/selectNttList.do?bbsId=3620&mi=13965" target="_blank" rel="noopener">연계표 보기 →</a></li>
      <li><b>관세청 품목분류 사전심사 (대미 수출 신속처리)</b> · 미국 코드가 애매하면 관세청에 미리 심사를 받을 수 있어요. 회신까지 시간이 걸려서 바이어 협상 직전보다는 미리 신청하는 게 좋아요.</li></ul>
      <p class="muted" style="margin:6px 0 0">이 도구들은 '코드와 세율'까지 알려줘요. 그 세율로 우리 이익이 얼마나 줄고 바이어에게 얼마를 말할지는 마지오가 계산해요.</p></div>
    <div class="sup"><b>수출바우처 · 관세 대응 패키지 (중소벤처기업부)</b>
      <ul><li>2026년 예산 1,502억 원. 관세 대응 바우처를 일반 수출바우처와 합쳐서 운영해요</li>
      <li>관세 피해 컨설팅, 대체 공급망 찾기 같은 관세 대응 서비스를 쓸 수 있어요</li>
      <li>관세 대응 패키지를 쓰면 기업당 최대 5천만 원 추가 한도, 최대 1.5억 원까지</li>
      <li>2026년 사용 기간은 11월 30일까지예요. 2026년 공고는 2025년 12월 10일에 나왔어요</li>
      <li>2025년엔 관세 피해 기업이 몰려 10월에 예산이 일찍 바닥났어요. 2027년 공고가 뜨면 바로 신청하는 게 좋아요</li>
      <li>바우처는 나라 돈 + 회사 분담금으로 만들어요. 나라가 내주는 비율은 중소기업 70%, 중견기업 50%예요</li></ul>
      <a href="https://www.korea.kr/multi/visualNewsView.do?newsId=148956276" target="_blank" rel="noopener">정책브리핑에서 보기 →</a></div>
    <div class="sup"><b>긴급지원바우처 (산업통상부 · KOTRA)</b>
      <ul><li>2026년에 2~4차까지 나왔어요. 미국 관세 산정, 미국 관세 환급, 미국 수출 원산지 대응 같은 '통상애로 긴급지원 서비스'를 쓸 수 있어요</li>
      <li>4차는 2026년 12월 31일까지 서비스를 끝내고 정산 요청을 등록해야 해요</li></ul>
      <a href="https://www.motir.go.kr/attach/down/aa4abe331409819421ff269b271f06a6/ec26b409bf1e7066828d6babe27cc67a/778bdbf5db9ced7c8fd52756c00bf0cd" target="_blank" rel="noopener">4차 공고문 보기 →</a></div>
    <div class="sup"><b>수입규제 대응 지원 (산업통상부)</b>
      <ul><li>2026년 3월부터 기업당 한도 3,000만 원 → 6,000만 원, 자부담 없음</li>
      <li>철강·알루미늄·구리 함량관세 계산, 파생상품 추가 절차 대응을 전문가가 도와줘요</li></ul>
      <a href="https://www.motir.go.kr/attach/down/095a2dda9c864e1d90d751f7668a1117/865fd6955d57965deea49228cf9b5aec/9a9db098b587ee18b321c826f3707a49" target="_blank" rel="noopener">보도자료 보기 →</a></div>
    <div class="sup"><b>무역장벽 119 (KOTRA · 옛 관세대응 119)</b>
      <ul><li>대표전화 1600-7119, 온라인·카카오톡 상담. 2026년 2월 이름을 바꾸고 미국 관세 환급, CBP 사후검증 대응을 더했어요</li>
      <li>누적 상담 1만 건이 넘었고 3분의 2는 세율 확인 질문이었어요. 세율은 마지오로 먼저 보고, 환급·사후검증처럼 어려운 건 여기에 물어보세요</li></ul>
      <a href="https://www.kotra.or.kr/subList/41000053001" target="_blank" rel="noopener">무역장벽 119 →</a></div>
    <div class="sup"><b>관세청 추천 수출바우처 (관세행정 분야)</b>
      <ul><li>관세청이 수출 유망 중소기업을 골라 수출바우처에 추천해요 (2026년 공고 3월 6일)</li></ul>
      <a href="https://incheon.korcham.net/file/dext5uploaddata/2026/2026년도 「중기부 수출바우처 사업」 관세행정 분야 추천기업 모집 공고.pdf" target="_blank" rel="noopener">공고문 보기 →</a></div>
    <div class="row"><button type="button" class="btn" id="vNoti">${S.notify.voucher ? "알림 신청됨 ✓" : "2027년 공고 나오면 알려주세요"}</button></div>
    <p class="muted">지원 내용과 한도는 해마다 바뀌어요. 신청 전에 공고문을 꼭 확인하세요.</p>`, "green");
  $("vNoti").onclick = () => { S.notify.voucher = true; save(); renderNoti(); $("vNoti").textContent = "알림 신청됨 ✓"; toast("2027년 수출바우처 공고가 나오면 알려드릴게요"); };
}
/* ---------- 분류 정확도 시험 (직접 정답을 매긴 15개) ---------- */
const TESTSET = [
  ["스마트폰 케이스용 플라스틱 사출금형. NAK80 강재.", "8480.71.8045"],
  ["실리콘 고무 키패드를 눌러 찍는 압축 성형 금형.", "8480.71.8060"],
  ["도어 손잡이용 아연 다이캐스팅 금형.", "8480.41.00"],
  ["샴푸병을 만드는 PE 블로우 금형.", "8480.79.9010"],
  ["자동차 브래킷을 찍는 순차이송(프로그레시브) 프레스 금형.", "8207.30.6095"],
  ["알루미늄 창호 프로파일 압출 다이.", "8207.20.0070"],
  ["와인병을 만드는 유리 성형 금형.", "8480.50.00"],
  ["콘크리트 블록 성형 몰드.", "8480.60.00"],
  ["사출금형용 표준 몰드베이스.", "8480.20.00"],
  ["350톤 사출성형기 본체.", "8477.10.90"],
  ["금형 가공용 5축 CNC 머시닝센터.", "8457.10.00"],
  ["금형 냉각수를 돌리는 원심펌프 완제품.", "8413.70"],
  ["금형 이젝터 핀을 밀어 주는 코일 스프링.", "7320.20.50"],
  ["헤드램프용 고광택 PC 플라스틱 사출금형.", "8480.71.8045"],
  ["TV 후면 커버 사출금형의 교체용 코어.", "8480.71.8045"]
];
const accRule = () => TESTSET.map(([d, a]) => { const r = ruleClassify(d, ""), g = r.need ? "보완 요청" : r.hts; return { d, a, g, ok: g === a, need: r.need }; });
let accAi = null, accBusy = false;
function accHTML() {
  const rs = accRule(), n = rs.filter((x) => x.ok).length, N = rs.length, wrong = rs.filter((x) => !x.ok);
  const an = accAi ? accAi.filter((x, i) => x === TESTSET[i][1]).length : 0, done = accAi && accAi.length === N;
  const mark = (g, a) => g === "보완 요청" ? '<span class="badge track">설명 보완 요청</span>' : g ? `<span class="badge ${g === a ? "ok" : "red"}">${g === a ? "맞음" : "틀림"}</span> <span class="num muted">${esc(g)}</span>` : '<span class="muted">-</span>';
  const canAi = typeof claude !== "undefined";
  return `<div class="acc-sum"><div><small>키워드 규칙 (항상 켜짐)</small><b>${n}/${N}<em>${pct(n / N)}</em></b></div>
    <div><small>AI 분류 (Claude 연결 시)</small><b>${done ? `${an}/${N}<em>${pct(an / N)}</em>` : accAi ? `시험 중 ${accAi.length}/${N}` : "아직 안 함"}</b></div></div>
    <div class="row" style="margin:0 0 12px">${canAi ? `<button type="button" class="btn" id="accRun" ${accBusy ? "disabled" : ""}>${ic("spark")}${accBusy ? "AI가 푸는 중이에요" : done ? "AI로 다시 시험" : "AI로도 시험하기"}</button>` : '<span class="muted">AI 시험은 Claude 앱 버전(아티팩트)에서 눌러 볼 수 있어요. 여기서는 키워드 규칙만 돌아요.</span>'}<button type="button" class="btn ghost" id="accCopy">결과 표 복사</button></div>
    <div class="scroll"><table class="tbl" style="min-width:640px"><thead><tr><th>#</th><th>제품 설명 (시험 문제)</th><th>정답 HTS</th><th>키워드 규칙</th><th>AI</th></tr></thead><tbody>
    ${rs.map((x, i) => `<tr><td>${i + 1}</td><td style="min-width:220px">${esc(x.d)}</td><td class="num">${esc(x.a)}</td><td>${mark(x.g, x.a)}</td><td>${mark(accAi && accAi[i], x.a)}</td></tr>`).join("")}</tbody></table></div>
    ${wrong.length ? `<p style="margin:12px 0 0"><b>규칙이 못 맞힌 문제</b> · ${wrong.map((x) => esc(x.d) + (x.need ? " (보완 요청)" : " (틀림)")).join(" / ")}${wrong.every((x) => /금형/.test(x.d)) ? "<br>모두 설명에 '금형'이 들어간 기계·부품이에요. 금형 설명을 기계로 잘못 읽지 않게 기계 규칙을 건너뛰는데, 금형 종류 단서도 없어서 억지로 고르지 않고 설명 보완을 요청했어요. 이런 품목은 AI 판단과 사람 확인이 꼭 필요해요." : ""}</p>` : ""}
    <p class="muted" style="margin:10px 0 0;line-height:1.6">· 정답은 미국 HTS 품목 설명을 보고 저희가 직접 매겼어요. 규칙을 만든 사람이 문제도 만들어서 실제보다 높게 나올 수 있어요.<br>· 마지오는 코드 ${CODES.length}개 후보 안에서 고르는 시험이라, 전체 HTS에서 고르는 것보다 쉬운 문제예요.<br>· 참고: 미국 세관 판정례로 한 시험에서 일반 AI 모델은 10자리 정답률이 40% 안팎이었고(2025년 연구), 판정례 103건 공개 시험에서 상용 분류 서비스는 44~89%로 갈렸어요(Tarifflo 벤치마크). 그래서 마지오는 맞든 틀리든 사람이 '확인'해야 계산을 확정해요.</p>`;
}
function openAcc() {
  openModal("분류 정확도 시험", `정답을 매긴 금형·설비 ${TESTSET.length}개로 시험했어요`, "check", accHTML());
  const bind = () => {
    $("accCopy").onclick = () => copyText(["번호\t제품 설명\t정답 HTS\t키워드 규칙\t규칙 정답\tAI\tAI 정답", ...accRule().map((x, i) => [i + 1, x.d, x.a, x.g, x.ok ? "O" : "X", (accAi && accAi[i]) || "", accAi && accAi[i] ? (accAi[i] === x.a ? "O" : "X") : ""].join("\t"))].join("\n"));
    const b = $("accRun"); if (b) b.onclick = async () => {
      accBusy = true; accAi = []; $("modalBody").innerHTML = accHTML(); bind();
      for (const [d] of TESTSET) { const o = await aiClassify(d, ""); accAi.push(o ? o.hts : "실패"); if (!$("accRun")) break; $("modalBody").innerHTML = accHTML(); bind(); }
      accBusy = false; if ($("accRun")) { $("modalBody").innerHTML = accHTML(); bind(); }
      toast("AI 시험을 끝냈어요");
    };
  };
  bind();
}

/* ---------- 관세 코드표 ---------- */
let codeQ = "", codeG = "all";
function codesHTML(g) {
  const mine = (S.company && S.company.groups) || [];
  const qq = codeQ.trim().toLowerCase();
  const list = CODES.filter((c) => (qq || g === "all" || (g === "mine" ? mine.includes(c.grp) : c.grp === g)) && (!qq || (c.hts + c.name + c.kr).toLowerCase().includes(qq))).sort((a, b) => GRPS.indexOf(a.grp) - GRPS.indexOf(b.grp) || a.hts.localeCompare(b.hts));
  return `<div class="search" style="margin-bottom:10px">${ic("search")}<input id="codeQ" type="search" placeholder="코드나 품목 이름으로 찾기 (예: 8482, 볼트)" value="${esc(codeQ)}" aria-label="코드 찾기"></div><div class="chips" style="margin-bottom:12px">${[...(mine.length ? ["mine"] : []), "all", ...GRPS].map((x) => `<button type="button" data-cg="${esc(x)}" aria-pressed="${x === g}">${x === "all" ? "전체" : x === "mine" ? "우리 품목" : esc(x)} <em>${x === "all" ? CODES.length : x === "mine" ? CODES.filter((c) => mine.includes(c.grp)).length : CODES.filter((c) => c.grp === x).length}</em></button>`).join("")}</div>
  <div class="scroll"><table class="tbl" style="min-width:560px"><thead><tr><th>미국 HTS</th><th>품목</th><th>부속서</th><th class="n">지금~2027</th><th class="n">2028~</th></tr></thead><tbody>${list.length ? "" : '<tr><td colspan="5" class="empty">찾는 코드가 없어요</td></tr>'}${list.map((c) => { const r = S.rates[c.annex]; const inf = c.src.includes("추론");
    return `<tr><td class="num" style="white-space:nowrap">${esc(c.hts)}</td><td style="min-width:200px"><span style="display:flex;gap:10px;align-items:center"><span class="tile gray" style="width:30px;height:30px;flex:none">${ic(c.icon)}</span><span>${esc(c.name)}<br><span class="muted" style="font-size:12px">${esc(c.grp)}</span></span></span></td><td style="white-space:nowrap"><span class="badge ${inf ? "ai" : "track"}">${inf ? "추론 · " : ""}${esc(c.annex)}</span></td><td class="n">${pct(r[0])}</td><td class="n">${pct(r[1])}</td></tr>`; }).join("")}</tbody></table></div>
  <p class="muted" style="margin:10px 0 0;line-height:1.6">· 기존 수록 근거: 2026년 4월 백악관 부속서(I-A·I-B·III)와 6월 관보(2026-11314)의 부속서 III 목록에 실린 코드예요.<br>· 미검증: 부속서 미등재만으로 다른 관세를 판정할 수 없어요. 12.5%는 기존 예시 비교용 가정이며 적용세율 확인이 필요해요.<br>· I-B·III는 72·73·74·76류가 아니면 금속 무게 15% 미만일 때 일반 트랙이 돼요. 표는 금속 15% 이상 기준이에요.<br>· 건설·농업용 이동 장비(부속서 I-C, 2026년 6월 신설)는 이 표에 없어요.</p>`;
}
function openCodes(g = (S.company && S.company.groups && S.company.groups.length) ? "mine" : "all") {
  openModal("관세 코드표", `금형부터 기계 부품까지 ${CODES.length}개 · 세율은 지금 가정 기준`, "sheet", codesHTML(g));
  codeG = g; codeQ = "";
  $("modalBody").onclick = (e) => { const b = e.target.closest("[data-cg]"); if (b) { codeG = b.dataset.cg; $("modalBody").innerHTML = codesHTML(codeG); } };
  $("modalBody").oninput = (e) => { if (e.target.id !== "codeQ") return; codeQ = e.target.value; const pos = e.target.selectionStart; $("modalBody").innerHTML = codesHTML(codeG); const f = $("codeQ"); f.focus(); f.setSelectionRange(pos, pos); };
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-open-modal]"); if (!b) return; ({ broker: openBroker, report: openReport, support: openSupport, acc: openAcc, codes: () => openCodes() })[b.dataset.openModal](); });

/* ---------- 처음 쓰는 분 안내 ---------- */
function openOnboard() {
  openModal("마지오 처음 쓰시죠?", "세 단계면 끝나요", "mascot", `
    <div class="onb"><svg class="mascot" aria-hidden="true"><use href="#mascot"/></svg><p>안녕하세요, 마지오 매니저예요.<br>2028년 관세 인상에 미리 대비하도록 도와드릴게요.</p></div>
    <ol class="steps"><li><span class="n">1</span><span><b>품목 확인</b><small>AI가 고른 미국 코드를 한 번씩 봐주세요</small></span></li>
      <li><span class="n">2</span><span><b>관세 영향 보기</b><small>관세가 얼마나 늘고 이익이 얼마나 줄어드는지 봐요</small></span></li>
      <li><span class="n">3</span><span><b>바이어와 협상</b><small>얼마를 나눌지 정하고 영어 메일까지 만들어요</small></span></li></ol>
    <div class="row"><button type="button" class="btn" id="onbGo">시작하기</button><button type="button" class="btn ghost" id="onbBig">글씨 크게 볼래요</button><button type="button" class="btn ghost" id="onbKrw">금액을 원화로 볼래요</button></div>
    <p class="muted">모르는 건 오른쪽 아래 마지오 매니저에게 물어보세요. 말로 물어봐도 돼요.</p>`);
  $("onbGo").onclick = () => closePanels();
  $("onbBig").onclick = () => { S.big = true; save(); applyBig(); $("onbBig").textContent = "글씨를 크게 했어요 ✓"; };
  $("onbKrw").onclick = () => { S.cur = "krw"; save(); renderAll(); applyCur(); $("onbKrw").textContent = "원화로 바꿨어요 ✓"; };
}

/* ---------- 일정·뉴스 ---------- */
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dday = (d) => Math.ceil((new Date(d + "T00:00:00") - new Date(ymd(new Date()) + "T00:00:00")) / 864e5);
const CATN = { t: "관세", s: "지원사업", k: "우리 할 일", m: "내 일정" }, CATC = { t: "#315CFF", s: "#1FA971", k: "#7A5AF8", m: "#F59E0B" };
const EVENTS = [
  { d: "2026-08-27", cat: "t", t: "파생상품 14개 직권 추가안 의견 마감", s: "상무부가 알루미늄 분말·소화기·농업용 트레일러 등 14개 품목 추가를 제안했어요. 금형 코드는 목록에 없었어요" },
  { d: "2026-11-25", cat: "t", t: "미국 USTR, 301조 과잉생산 관세안 발표", s: "한국은 한미 합의대로 최대 15%. 합의를 안 지키면 25%까지 열어 둠 (제안 단계)" },
  { d: "2026-11-30", cat: "s", t: "2026 수출바우처 사용 기간 종료", s: "사용 기간 안에 쓴 것만 정산돼요" },
  { d: "2026-12-10", cat: "s", t: "2027 수출바우처 공고 (예상)", s: "2026년 공고가 2025년 12월 10일에 나왔어요. 2025년엔 10월에 예산이 일찍 바닥났으니 공고 뜨면 바로 신청하세요. 날짜는 예상이에요", est: true },
  { d: "2026-12-15", cat: "k", t: "관세사에게 품목 코드 확인 받기 (추천)", s: "관세 분석 → 관세사 확인 요청서를 보내세요" },
  { d: "2026-10-28", cat: "t", t: "로봇·산업기계 232조 포고문 (관세는 보류)", s: "안보 위협이라고 결론 냈지만 당장 관세는 없음. 180일 동안 교역국과 협상" },
  { d: "2026-12-31", cat: "s", t: "긴급지원바우처 4차 서비스 완료 기한", s: "고환율·수출통제 피해기업 대상. 12월 31일까지 정산 요청 등록" },
  { d: "2027-01-05", cat: "t", t: "과잉생산 301조 관세 의견서·공청회 신청 마감", s: "USTR 11월 25일 관세안에 이의가 있으면 이날까지 서면 의견을 내요. 정부·무역협회가 대응 중" },
  { d: "2027-01-25", cat: "t", t: "과잉생산 301조 공청회", s: "공청회 뒤 관세가 확정·시행될 수 있어요. 부속서 밖 품목(일반 트랙) 세율이 바뀔 수 있는 시점" },
  { d: "2027-03-31", cat: "k", t: "바이어별 2028 단가 협상 시작 (추천)", s: "인상일 9개월 전. 가격 협상 화면에서 비율을 정하세요" },
  { d: "2027-04-26", cat: "t", t: "로봇·산업기계 232조 협상 결과 보고 기한 (예상)", s: "10월 28일 포고문에서 180일 뒤. 협상이 안 되면 산업기계·부품에 새 관세가 붙을 수 있어요. 날짜는 180일로 계산한 예상이에요", est: true },
  { d: "2027-07-01", cat: "k", t: "2028 단가·계약 조건 합의 목표 (추천)", s: "인상일 6개월 전. DDP → FCA·DAP 변경, 결제기일 조건도 이때 함께" },
  { d: "2027-10-03", cat: "k", t: "인상 D-90 · 바이어 통보 마무리 (추천)", s: "새 단가 적용 시점을 바이어에게 문서로 알려두세요" },
  { d: "2027-12-31", cat: "t", t: "부속서 III 15% 한시 적용 끝", s: "4월 포고문 11021: 부속서 III의 '기본관세 합산 15%'는 2027년 말까지. 한국만이 아니라 정상교역국 모두 같은 조건" },
  { d: "2028-01-01", cat: "t", t: "부속서 III 금형 25% 적용 시작", s: "현행 포고문은 2028년부터 부속서 III 품목에 부속서 I-B 세율(25%)을 매긴다고 정해 뒀어요. 이후 포고로 바뀔 수 있어요" }
];
const NEWS = [
  { d: "2026-10-28", src: "Sidley Austin", tag: "232", hot: true, title: "로봇·산업기계 232조, 관세 대신 협상부터", sum: "트럼프 대통령이 로봇·산업기계와 그 부품 수입이 안보를 위협한다고 결론 냈지만, 당장 관세는 매기지 않았어요. 상무부와 USTR이 교역국과 협상하고 180일 안에 결과를 보고해요.", impact: "금형을 거는 사출성형기·머시닝센터를 함께 파는 회사는 2027년 봄 결과를 봐야 해요. 새 관세가 생기면 금속 232조와 어느 쪽이 붙을지가 관건이라, 마지오가 관보를 계속 볼게요.", url: "https://www.sidley.com/en/insights/newsupdates/2026/11/white-house-pursues-trade-talks-on-robotics-and-machinery-holds-off-on-tariffs" },
  { d: "2026-06-03", src: "경향신문", tag: "232", title: "파생상품 관세 인하, 대미 수출 약 23억 달러어치 해당", sum: "6월 8일부터 2027년 12월 31일까지 이동식 건설·농업 기계 등(부속서 I-C) 관세가 한국·일본·EU 등 합의국에 15%로 낮아져요. 산업통상부는 해당 품목이 약 23억 달러 규모라고 봤어요.", impact: "금형은 I-C가 아니라 4월부터 이미 부속서 III(15%)예요. 둘 다 2027년 말까지라서, 2028년 대비는 지금부터 해야 해요.", url: "https://www.khan.co.kr/article/202606031041001" },
  { d: "2026-04-04", src: "뉴시스", tag: "232", title: "철강 함량 15% 이상 파생제품, 가격 전체에 25%", sum: "232조 개편으로 철강·알루미늄·구리 함량이 15% 이상인 파생제품은 제품 가격 전체를 기준으로 관세가 붙게 됐어요.", impact: "금형은 대부분 금속이 85% 넘어서 이 기준을 피하기 어려워요. 마지오의 '금속 무게 15%' 규칙이 여기서 나왔어요.", url: "https://www.newsis.com/view/NISX20260404_0003577737" },
  { d: "2025-09-18", src: "뉴스토마토", tag: "232", title: "철강 파생상품 추가 요청, 매년 1·5·9월 정례화", sum: "미국은 철강·알루미늄 파생상품을 매년 1월·5월·9월에 업계 요청을 받아 추가할 수 있게 제도를 만들었어요. 접수 뒤 60일 안에 결정해요.", impact: "이 정례 창구는 2026년 4월 개편 때 없어졌어요. 지금은 상무부·USTR이 필요할 때마다 직권으로 품목을 추가해요.", url: "https://www.newstomato.com/ReadNews.aspx?no=1275239" },
  { d: "2025-08-18", src: "산업통상자원부", tag: "232", title: "철강·알루미늄 파생상품 407개 세번 추가", sum: "미국 상무부가 기계류·부품, 자동차부품, 전자기기 등 407개 세번을 232조 파생상품에 추가했어요.", impact: "기계 부품 쪽 코드가 대거 들어간 계기예요. 볼트·베어링·기어가 목록에 있는 이유예요.", url: "https://www.motir.go.kr/attach/down/095a2dda9c864e1d90d751f7668a1117/0ed099db024cf36b7a5e69fdff682e9a/9a9db098b587ee18b321c826f3707a49" },
  { d: "2026-11-25", src: "연합뉴스", tag: "301", hot: true, title: "美 과잉생산 관세안 발표…한국은 '15% 상한' 유지", sum: "USTR이 한국 등 14개 경제주체에 301조 과잉생산 관세안을 내놨어요. 한국은 기존 한미 합의대로 최대 15%(기존 일반관세 차감)이고, 합의를 안 지키면 25%까지 열어 뒀어요. 의견서는 2027년 1월 5일까지, 공청회는 1월 25일이에요.", impact: "부속서에 없는 금형(다이캐스팅·몰드베이스)의 세율이 15% 안에서 정해질 전망이에요. 확정되면 마지오의 12.5% 가정을 바꿔야 해요.", url: "https://m.news.nate.com/view/20261125n38776" },
  { d: "2026-11-26", src: "서울신문", tag: "301", title: "산업부 \"15% 상한 유지, 선방 이상의 선방\"", sum: "산업부 장관이 15% 유지를 긍정적으로 평가했어요. 다만 디지털 규제 조사가 추가 관세로 이어지면 15% 상한을 둘러싼 불확실성이 다시 커질 수 있어요.", impact: "당장 바뀌는 건 없지만, 추가 조사 소식은 계속 지켜봐야 해요.", url: "https://seoul.co.kr/news/economy/2026/11/26/20261126500004" },
  { d: "2026-11-27", src: "파이낸셜뉴스", tag: "232", title: "과잉생산 추가 관세는 피했지만…철강 50% 부담은 그대로", sum: "자동차는 15% 유지로 불확실성이 줄었지만, 철강은 232조 50% 관세 부담이 여전하다는 분석이에요.", impact: "금형 같은 철강 파생상품의 232조 관세(부속서 III)는 이번 발표와 별개로 그대로예요.", url: "https://www.fnnews.com/news/202611271116008665" },
  { d: "2026-06-03", src: "이코노미스트", tag: "232", hot: true, title: "한국산 철강·알루미늄 파생상품 관세 25% → 15%", sum: "6월 포고령으로 일부 파생상품 관세가 15%로 낮아졌다는 보도예요. 원문(관보 2026-11314)을 보면 한국 이름이 들어간 15% 상한은 이동식 기계(부속서 I-C)이고, 금형이 속한 부속서 III 15%는 4월부터 모든 정상교역국에 똑같이 적용돼요.", impact: "'15%는 한국만의 혜택'이 아니에요. 독일·일본·대만 금형도 같은 15%라서, 2028년엔 다 같이 오르고 FTA 기본관세 차이만 남아요.", url: "https://economist.co.kr/article/view/ecn202606030001" },
  { d: "2026-06-21", src: "서울경제", tag: "232", hot: true, title: "중소기업 절반 이상 \"우리 품목 부속서도 몰라\"", sum: "중기중앙회 600개사 조사에서 56.3%가 부속서 분류를 모른다고 답했어요. 금형·볼트·자동차 부품처럼 철강 함량이 높은 제품의 부담이 특히 커졌어요.", impact: "금형이 직접 언급된 조사예요. 품목 분류부터 확인하세요.", url: "https://www.sedaily.com/article/20058208" },
  { d: "2026-04-06", src: "데일리안", tag: "232", title: "232조 개편: 통관가격 기준 15·25·50% 정률 관세", sum: "과세 기준이 금속 함량 가치에서 통관 가격으로 바뀌었어요. 철강·알루미늄·구리 무게가 전체의 15% 미만이면 232조 관세가 면제돼요.", impact: "금형 단가 전체에 세율이 붙어요. 마지오 계산 방식의 근거예요.", url: "https://www.dailian.co.kr/news/view/1629938" },
  { d: "2026-07-08", src: "산업통상부", tag: "sup", title: "긴급지원바우처 4차: 고환율·수출통제 피해기업 지원", sum: "환위험 보험료 선금 지원이 새로 생기고 무역보험 지원 한도가 1천만 원에서 2천만 원으로 늘었어요. 서비스는 12월 31일까지 끝내야 지원돼요.", impact: "환율 때문에 부담이 커졌다면, 남은 기간에 쓸 수 있는지 확인해 보세요.", url: "https://www.motir.go.kr/attach/down/aa4abe331409819421ff269b271f06a6/ec26b409bf1e7066828d6babe27cc67a/778bdbf5db9ced7c8fd52756c00bf0cd" },
  { d: "2025-12-10", src: "헬로티", tag: "sup", title: "2026 수출바우처 1,502억 원…관세 대응 바우처 통합", sum: "관세 피해 컨설팅, 대체 공급망 확보 같은 관세 대응 패키지를 상시로 쓸 수 있게 했고, 패키지를 쓰면 최대 5천만 원까지 한도를 더 줘요.", impact: "2027년 공고도 비슷한 시기(12월)에 나올 가능성이 커요.", url: "https://hellot.net/news/article.html?no=108100" },
  { d: "2026-08-07", src: "PlasticsToday", tag: "232", title: "상무부, 파생상품 14개 직권 추가 제안", sum: "4월 개편으로 생긴 '직권 추가' 권한을 처음 썼어요. 알루미늄 분말, 소화기, 농업용 트레일러 등 14개를 제안했고 의견은 8월 27일까지 받았어요. 코드로는 20개(알루미늄 분말 7603.10, 용접기 부품 8515.90, 전선 8544.49 등)이고 제안 세율은 15~50%, 대부분 25%예요. 6월엔 알루미늄 인쇄판·철제 선반이 이미 들어갔어요.", impact: "업계 신청 창구가 없어져서 언제든 품목이 늘 수 있어요. 마지오가 관보를 보고 금형·부품 코드가 들어가면 바로 알려드릴게요.", url: "https://www.plasticstoday.com/legislation-regulations/commerce-department-seeks-public-input-on-expanded-section-232-tariffs" },
  { d: "2026-07-24", src: "파이낸셜뉴스", tag: "301", title: "강제노동 301조 관세 한국 12.5% 확정", sum: "대법원이 상호관세를 무효화한 뒤 USTR이 대체 관세로 강제노동 301조 관세를 확정했어요. 한국은 12.5%이고, 미국은 한미 합의 15% 상한을 지키겠다고 했어요.", impact: "해당 품목의 적용 여부와 중복 부과 규칙은 별도 검토가 필요해요. 앱의 12.5%는 미검증 비교 가정이에요.", url: "https://www.fnnews.com/news/202607241157163816" },
  { d: "2026-11-25", src: "서울경제", tag: "301", title: "과잉생산 301조, 의견서 1월 5일·공청회 1월 25일", sum: "USTR 관보에 '모든 한국산 품목에 최대 15%'를 검토한다고 적혀 있어요. 이의가 있으면 2027년 1월 5일까지 의견서를 내고, 공청회는 1월 25일이에요.", impact: "일정·뉴스 달력에 두 날짜를 넣어 뒀어요. 일반 트랙 품목이 있다면 결과를 꼭 확인하세요.", url: "https://m.sedaily.com/article/20119101" },
  { d: "2026-06-24", src: "뉴스1", tag: "232", hot: true, title: "파스너 50%·변속기 부품 25%…\"바이어가 결제기일 연장 요구\"", sum: "232조 개편 뒤 한 파스너 업체는 완제품 가격 전체에 50%를 내게 됐고, 미국 바이어는 관세를 나누는 대신 결제기일을 늘려 달라고 했어요. 변속기 부품 업체는 15%→25%가 됐고 바이어가 신규 프로젝트를 현지 업체에 먼저 묻는대요.", impact: "관세 압박은 단가만이 아니라 결제기일·계약 조건으로도 와요. 가격 협상 화면의 '바이어가 다른 걸 요구하면?'에서 비용을 비교해 보세요.", url: "https://www.news1.kr/industry/sb-founded/6205918" },
  { d: "2026-04-06", src: "산업통상부", tag: "232", title: "232조 개편, 한미 FTA로 경쟁국보다 유리한 면도", sum: "산업부는 개편으로 중소·중견기업의 계산 부담이 줄고, 파생상품의 한미 FTA 세율이 0%라 경쟁국보다 유리한 면이 있다고 했어요.", impact: "금형은 지금 15%로 경쟁국과 같지만, 2028년엔 기본관세가 있는 독일·대만산보다 3.1%p 낮을 수 있어요(관세 분석 → 경쟁국 비교).", url: "https://www.motir.go.kr/kor/article/ATCL3f49a5a8c/171700/view" },
  { d: "2026-03-12", src: "산업통상부", tag: "sup", title: "수입규제 대응 지원 한도 6,000만 원, 자부담 폐지", sum: "중소·중견기업 수입규제 대응 지원 한도를 3,000만 원에서 6,000만 원으로 올리고 자부담을 없앴어요. 철강·알루미늄·구리 함량관세 계산과 파생상품 추가 절차 대응도 계속 지원해요.", impact: "금형 코드가 새로 추가되거나 함량 소명이 필요하면 이 사업으로 전문가 도움을 받을 수 있어요.", url: "https://www.motir.go.kr/attach/down/095a2dda9c864e1d90d751f7668a1117/865fd6955d57965deea49228cf9b5aec/9a9db098b587ee18b321c826f3707a49" },
  { d: "2026-02-03", src: "이투데이", tag: "sup", title: "관세대응 119 → '무역장벽 119'로 확대", sum: "누적 상담 1만 570건. 이름을 바꾸고 미국 관세 환급, CBP 사후검증 대응, 비관세장벽 상담을 더했어요. 상담 3분의 2는 '세율이 몇 %냐'는 질문이었어요.", impact: "기본 질문은 마지오로 먼저 확인하고, 환급·사후검증처럼 어려운 건 무역장벽 119에 물어보세요(1600-7119).", url: "https://www.etoday.co.kr/news/view/2552377" }
];
const allEvents = () => [...EVENTS, ...S.myEvents.map((e) => ({ ...e, cat: "m" }))].sort((a, b) => (a.d || "9999").localeCompare(b.d || "9999"));
function gcal(e) {
  const d = e.d.replace(/-/g, ""), n = new Date(e.d + "T00:00:00"); n.setDate(n.getDate() + 1);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("[마지오] " + e.t)}&dates=${d}/${ymd(n).replace(/-/g, "")}&details=${encodeURIComponent((e.s || "") + "\n마지오 · 수출의 다음 수")}`;
}
function renderCal() {
  const now = new Date(); if (S.calM < 0) { S.calY = now.getFullYear(); S.calM = now.getMonth(); }
  const y = S.calY, m = S.calM, first = new Date(y, m, 1), start = new Date(y, m, 1 - first.getDay()), today = ymd(now), evs = allEvents();
  $("calTitle").textContent = `${y}년 ${m + 1}월`;
  let html = ["일", "월", "화", "수", "목", "금", "토"].map((d, i) => `<div class="dow ${i === 0 ? "sun" : ""}">${d}</div>`).join("");
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i); const k = ymd(d), list = evs.filter((e) => e.d === k);
    html += `<button type="button" data-day="${k}" class="${d.getMonth() !== m ? "out" : ""} ${k === today ? "today" : ""}" aria-pressed="${S.calSel === k}" aria-label="${d.getMonth() + 1}월 ${d.getDate()}일${list.length ? `, 일정 ${list.length}개` : ""}">${d.getDate()}<span class="dots">${[...new Set(list.map((e) => e.cat))].map((c) => `<i style="background:${CATC[c]}"></i>`).join("")}</span></button>`;
  }
  $("calGrid").innerHTML = html;
  const tday = ymd(now); let list, title;
  if (S.calSel) { list = evs.filter((e) => e.d === S.calSel); title = `${S.calSel.replace(/-/g, ".")} 일정`; }
  else { list = evs.filter((e) => !e.d || e.d >= tday); title = "다가오는 일정"; }
  $("evTitle").textContent = title; $("evAll").hidden = !S.calSel;
  $("evList").innerHTML = list.length ? list.map((e) => { const dd = e.d ? dday(e.d) : null, dt = e.d ? new Date(e.d + "T00:00:00") : null;
    return `<li class="${dd !== null && dd < 0 ? "past" : ""}"><span class="when">${dt ? `<small>${dt.getFullYear() !== now.getFullYear() ? dt.getFullYear() + "." : ""}${dt.getMonth() + 1}월</small><b>${dt.getDate()}</b>` : "<small>날짜</small><b>미정</b>"}</span>
      <span class="body"><b>${esc(e.t)}</b>${e.s ? `<p>${esc(e.s)}</p>` : ""}<span class="meta"><span class="cat ${e.cat}">${CATN[e.cat]}</span>${dd !== null && dd >= 0 ? `<span class="dd">${dd === 0 ? "오늘" : "D-" + dd}</span>` : ""}${e.est ? '<span class="muted">예상</span>' : ""}
      ${e.d && dd >= 0 ? `<a class="gc" href="${gcal(e)}" target="_blank" rel="noopener">${ic("plus")}구글 캘린더</a>` : ""}${e.cat === "m" ? `<button type="button" class="link" data-delev="${esc(e.id)}">삭제</button>` : ""}</span></span></li>`; }).join("")
    : `<li class="empty">이 날은 일정이 없어요</li>`;
  const days = Math.max(0, Math.ceil((D28 - now) / 864e5)); $("dday2").innerHTML = `${ic("cal")}세율 인상까지 D-${days}`;
}
let newsAll = false;
function renderNews() {
  const F = [["all", "전체"], ["232", "금형·232조"], ["301", "한미·301조"], ["sup", "지원사업"]];
  $("newsF").innerHTML = F.map(([k, l]) => `<button type="button" data-nf="${k}" aria-pressed="${S.newsF === k}">${l}</button>`).join("");
  const TAG = { "232": "금형·232조", "301": "한미·301조", sup: "지원사업" };
  const NL = NEWS.filter((n) => S.newsF === "all" || n.tag === S.newsF).sort((a, b) => b.d.localeCompare(a.d)), more = NL.length > 4 && !newsAll;
  $("newsMore").hidden = !more; $("newsMore").textContent = `뉴스 ${NL.length - 4}건 더 보기`;
  $("newsList").innerHTML = (more ? NL.slice(0, 4) : NL).map((n, i) => `<article class="nitem ${n.hot ? "hot" : ""}">
    <div class="nm">${n.hot ? '<span class="badge ai">꼭 볼 뉴스</span>' : ""}<span class="cat ${n.tag === "sup" ? "s" : "t"}">${TAG[n.tag]}</span><span>${n.d.replace(/-/g, ".")} · ${esc(n.src)}</span></div>
    <h3>${esc(n.title)}</h3><p>${esc(n.sum)}</p>
    <div class="nimp"><svg class="mascot" aria-hidden="true"><use href="#mascot"/></svg><span><b>우리 회사에는</b>${esc(n.impact)}</span></div>
    <div class="acts2"><a href="${esc(n.url)}" target="_blank" rel="noopener">원문 보기 ${ic("link")}</a><button type="button" class="link" data-nask="${NEWS.indexOf(n)}">매니저에게 더 물어보기</button></div></article>`).join("");
}
$("newsMore").onclick = () => { newsAll = true; renderNews(); };
$("calPrev").onclick = () => { S.calM--; if (S.calM < 0) { S.calM = 11; S.calY--; } S.calSel = ""; save(); renderCal(); };
$("calNext").onclick = () => { S.calM++; if (S.calM > 11) { S.calM = 0; S.calY++; } S.calSel = ""; save(); renderCal(); };
$("calToday").onclick = () => { S.calM = -1; S.calSel = ""; save(); renderCal(); };
$("calGrid").addEventListener("click", (e) => { const b = e.target.closest("[data-day]"); if (!b) return; S.calSel = S.calSel === b.dataset.day ? "" : b.dataset.day; save(); renderCal(); });
$("evAll").onclick = () => { S.calSel = ""; save(); renderCal(); };
$("evList").addEventListener("click", (e) => { const b = e.target.closest("[data-delev]"); if (!b) return; const old = S.myEvents.slice(); S.myEvents = S.myEvents.filter((x) => x.id !== b.dataset.delev); save(); renderCal(); renderNoti(); toast("일정을 지웠어요", "되돌리기", () => { S.myEvents = old; save(); renderCal(); renderNoti(); }); });
$("evForm").addEventListener("submit", (e) => { e.preventDefault(); const f = new FormData(e.target), d = String(f.get("d")); S.myEvents.push({ id: "e" + Date.now(), d, t: String(f.get("t")) });
  const dt = new Date(d + "T00:00:00"); S.calY = dt.getFullYear(); S.calM = dt.getMonth(); S.calSel = d; save(); e.target.reset(); $("evBox").open = false; renderCal(); renderNoti(); toast("내 일정을 추가했어요. 가까워지면 알려드릴게요"); });
$("newsF").addEventListener("click", (e) => { const b = e.target.closest("[data-nf]"); if (!b) return; S.newsF = b.dataset.nf; save(); renderNews(); });
$("newsList").addEventListener("click", (e) => { const b = e.target.closest("[data-nask]"); if (!b) return; const n = NEWS[+b.dataset.nask]; openChat(); ask(`'${n.title}' 이 뉴스가 우리 회사에 어떤 의미예요?`); });
$("icsBtn").onclick = () => {
  const ev = allEvents().filter((e) => e.d && dday(e.d) >= 0), st = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//margio//KO", "CALSCALE:GREGORIAN", ...ev.flatMap((e, i) => { const n = new Date(e.d + "T00:00:00"); n.setDate(n.getDate() + 1);
    return ["BEGIN:VEVENT", `UID:margio-${i}-${e.d}@margio`, `DTSTAMP:${st}`, `DTSTART;VALUE=DATE:${e.d.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${ymd(n).replace(/-/g, "")}`, `SUMMARY:[마지오] ${e.t}`, `DESCRIPTION:${(e.s || "").replace(/,/g, "\\,")}`, "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", `DESCRIPTION:${e.t}`, "END:VALARM", "END:VEVENT"]; }), "END:VCALENDAR"].join("\r\n");
  if (typeof claude !== "undefined") { toast("Claude 화면에서는 파일 받기가 막혀 있어요. 일정마다 '구글 캘린더'를 눌러 주세요"); return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "margio-관세일정.ics"; document.body.appendChild(a); a.click(); a.remove();
  toast(`일정 ${ev.length}개를 캘린더 파일로 받았어요. 휴대폰·아웃룩 캘린더에서 열면 돼요`);
};

/* ---------- 탭 ---------- */
const VIEWS = ["classify", "analysis", "strategy", "negotiate", "news"];
const currentView = () => { const h = location.hash.slice(1); return VIEWS.includes(h) ? h : "classify"; };
function route() {
  const v = currentView();
  VIEWS.forEach((id) => { $(id).hidden = id !== v; });
  document.querySelectorAll("#nav a").forEach((a) => { if (a.getAttribute("href") === "#" + v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  renderJourney(v); renderCta(v);
}
function renderAll() { migrateContracts(); save(); applyCur(); renderList(); renderHeroC(); renderDetail(); renderAnalysis(); renderStrat(); renderComp(); renderFx(); renderNeg(); renderAlt(); renderCal(); renderNews(); renderNoti(); route(); }
window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });
$("krSel").insertAdjacentHTML("beforeend", [...new Set(CODES.map((c) => c.kr))].map((k) => `<option>${k}</option>`).join(""));
applyBig(); renderAll();
let firstVisit = false; try { if (!localStorage.getItem("margio-onboard")) { localStorage.setItem("margio-onboard", "1"); firstVisit = true; setTimeout(() => openSignup(-1), 500); } } catch (e) { }
try { if (!firstVisit && !sessionStorage.getItem("margio-hello")) { sessionStorage.setItem("margio-hello", "1"); const n = notis().filter((x) => x.act).length; setTimeout(() => toast(`새 알림이 ${n}개 있어요`, "보기", () => { renderNoti(); openPanel("drawer"); }), 900); } } catch (e) { }
/* ---------- 회사 등록 (가입) · 토스식 한 화면 한 질문 ----------
   참고: 토스(한 화면에 하나만 묻기, 로그인은 꼭 필요할 때), Flexport(연간 물량을 구간으로 묻기, 가입 뒤 할 일 목록),
   Ramp(회사 정보 최소로), 국세청 사업자등록 상태조회 API(정식 서비스에서 휴·폐업 확인) */
const bizDigits = (v) => String(v || "").replace(/\D/g, "").slice(0, 10);
const bizFmt = (v) => { const d = bizDigits(v); return d.length > 5 ? `${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5)}` : d.length > 3 ? `${d.slice(0, 3)}-${d.slice(3)}` : d; };
function bizOk(v) { const d = bizDigits(v); if (d.length !== 10) return false; const w = [1, 3, 7, 1, 3, 7, 1, 3, 5]; let s = 0; for (let i = 0; i < 9; i++) s += +d[i] * w[i]; s += Math.floor(+d[8] * 5 / 10); return (10 - (s % 10)) % 10 === +d[9]; }
const GICON = { "금형": "inject", "프레스 금형·다이": "die", "볼트·너트": "bolt", "밸브": "valve", "펌프": "pump", "베어링": "bearing", "기어·동력전달": "gear", "기타 기계 부품": "base", "성형기·공작기계": "machine", "산업설비·공조": "machine", "유압·압축기·모터": "pump", "관이음·플랜지": "pipe", "스프링·체인·단조품": "spring", "알루미늄 제품": "cast" };
const SIZES = [["none", "아직 안 해요", "미국 수출을 준비하고 있어요"], ["s", "1억 원 미만", ""], ["m", "1억 ~ 10억 원", ""], ["l", "10억 ~ 50억 원", ""], ["xl", "50억 원 이상", ""]];
const PAYERS = [["us", "우리 회사가 내요", "DDP · 관세까지 포함한 값으로 넘겨요"], ["buyer", "미국 바이어가 내요", "FCA·FOB·DAP 등 · 바이어가 수입자로 통관해요"], ["unknown", "잘 모르겠어요", "괜찮아요. 계약서의 '인도 조건'에 적혀 있어요"]];
const CHS = [["카카오 알림톡", "가장 빨리 보실 수 있어요"], ["문자", ""], ["이메일", ""], ["나중에 정할게요", ""]];
const SU = ["biz", "name", "prod", "size", "payer", "noti", "agree", "done"];
let su = { i: -1, d: {} };
function openSignup(i = -1, keep = false) {
  if (!keep) su = { i, d: S.company ? { ...S.company, groups: [...(S.company.groups || [])] } : { groups: [], agree: {} } };
  su.i = i; su.d.agree = su.d.agree || {}; $("su").hidden = false; document.body.classList.add("su-on"); renderSu();
}
function closeSignup() { $("su").hidden = true; document.body.classList.remove("su-on"); }
function suRow(k, title, sub, on, icon) { return `<button type="button" class="su-row ${on ? "on" : ""}" data-v="${esc(k)}">${icon ? `<span class="tile">${ic(icon)}</span>` : ""}<span class="t"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span><span class="rd">${ic("check")}</span></button>`; }
function renderSu() {
  const st = SU[su.i], d = su.d, n = SU.length - 1;
  const top = su.i >= 0 && st !== "done" ? `<div class="su-top"><button type="button" class="icon-btn" data-su="back" aria-label="뒤로">${ic("prev")}</button><div class="su-bar"><i style="width:${Math.round((su.i + 1) / n * 100)}%"></i></div><button type="button" class="link" data-su="skip">둘러보기</button></div>` : "";
  let body = "", cta = "", ok = true;
  if (su.i === -1) {
    body = `<div class="su-hero"><img src="assets/margio_symbol.png" alt="" class="su-logo"><h1>수출의 다음 수, 마지오</h1><p>미국 관세가 우리 회사 이익에 주는 영향을<br>3분이면 알려드려요</p></div>
      <div class="su-feats">${[["search", "미국 관세 코드 찾기", "제품 설명만 쓰면 AI가 골라요"], ["chart", "2028년 이익 변화 계산", "관세가 오르면 얼마나 줄지 봐요"], ["mail", "바이어 협상 준비", "부담 비율과 영어 메일까지"]].map(([i, a, b]) => `<div class="su-feat"><span class="tile">${ic(i)}</span><span><b>${a}</b><small>${b}</small></span></div>`).join("")}</div>`;
    cta = `<button type="button" class="btn wide big" data-su="start">우리 회사 등록하기</button><button type="button" class="btn ghost wide" data-su="browse">예시 회사로 먼저 둘러볼게요</button><p class="su-note">가입하지 않아도 모든 기능을 볼 수 있어요</p>`;
  } else if (st === "biz") {
    const v = d.biz || "", full = bizDigits(v).length === 10; ok = bizOk(v);
    body = `<h1>사업자등록번호를<br>알려주세요</h1><p class="su-sub">사업자등록증 맨 위에 있는 10자리 번호예요</p>
      <input class="su-in" id="suBiz" inputmode="numeric" autocomplete="off" placeholder="000-00-00000" value="${esc(bizFmt(v))}">
      <p class="su-msg ${full ? (ok ? "good" : "bad") : ""}">${full ? (ok ? `${ic("check")}올바른 번호예요` : "번호를 다시 확인해 주세요") : ""}</p>
      <button type="button" class="link" data-su="demoBiz">예시 번호로 해볼게요</button>
      <div class="su-info">${ic("alert")}<span>정식 서비스에서는 국세청 사업자 상태조회로 휴업·폐업 여부까지 확인해요. 지금은 번호 형식만 확인하고, 이 브라우저에만 저장해요.</span></div>`;
    cta = `<button type="button" class="btn wide big" data-su="next" ${ok ? "" : "disabled"}>다음</button>`;
  } else if (st === "name") {
    ok = !!(d.name || "").trim();
    body = `<h1>회사 이름이 뭐예요?</h1><p class="su-sub">화면과 보고서에 이 이름으로 나와요</p>
      <input class="su-in" id="suName" autocomplete="organization" placeholder="예: 이화정밀금형" value="${esc(d.name || "")}">
      <label class="su-lab">영문 이름 <small>(선택 · 영어 메일에 써요)</small><input class="su-in sm" id="suEn" placeholder="예: Ewha Precision Mold" value="${esc(d.en || "")}"></label>`;
    cta = `<button type="button" class="btn wide big" data-su="next" ${ok ? "" : "disabled"}>다음</button>`;
  } else if (st === "prod") {
    ok = d.groups.length > 0;
    body = `<h1>미국에 어떤 걸 파세요?</h1><p class="su-sub">여러 개 골라도 돼요. 관세 코드표가 이 품목부터 보여요</p>
      <div class="su-chips">${Object.keys(GICON).map((g) => `<button type="button" class="su-chip ${d.groups.includes(g) ? "on" : ""}" data-g="${esc(g)}"><span class="tile">${ic(GICON[g])}</span>${esc(g === "금형" ? "사출·압축 금형" : g)}</button>`).join("")}</div>`;
    cta = `<button type="button" class="btn wide big" data-su="next" ${ok ? "" : "disabled"}>다음${ok ? ` · ${d.groups.length}개` : ""}</button>`;
  } else if (st === "size") {
    body = `<h1>미국으로 1년에<br>얼마나 수출하세요?</h1><p class="su-sub">대략이면 충분해요</p><div class="su-list" data-k="size">${SIZES.map(([k, a, b]) => suRow(k, a, b, d.size === k)).join("")}</div>`;
  } else if (st === "payer") {
    body = `<h1>미국 관세는<br>보통 누가 내요?</h1><p class="su-sub">계약 조건에 따라 관세를 내는 쪽이 달라요 <button type="button" class="term" data-term="DDP">?</button></p><div class="su-list" data-k="payer">${PAYERS.map(([k, a, b]) => suRow(k, a, b, d.payer === k)).join("")}</div>`;
  } else if (st === "noti") {
    body = `<h1>관세가 바뀌면<br>어디로 알려드릴까요?</h1><p class="su-sub">세율 변경, 인상일 D-90·30·7, 지원사업 공고를 알려드려요</p><div class="su-list" data-k="ch">${CHS.map(([k, b]) => suRow(k, k, b, d.ch === k)).join("")}</div>`;
  } else if (st === "agree") {
    const a = d.agree, req = a.terms && a.privacy; ok = !!req;
    const item = (k, label, must) => `<button type="button" class="su-ag ${a[k] ? "on" : ""}" data-ag="${k}">${ic("check")}<span>${must ? '<em>필수</em>' : '<em class="opt">선택</em>'}${label}</span></button>`;
    body = `<h1>마지막으로<br>약관에 동의해 주세요</h1>
      <button type="button" class="su-ag all ${a.terms && a.privacy && a.mkt ? "on" : ""}" data-ag="all">${ic("check")}<span>모두 동의하기</span></button>
      <div class="su-ags">${item("terms", "서비스 이용약관", 1)}${item("privacy", "개인정보 수집·이용 (사업자등록번호, 회사 이름)", 1)}${item("mkt", "관세 소식·지원사업 알림 받기", 0)}</div>
      <div class="su-info">${ic("alert")}<span>시제품이라 입력한 정보는 이 브라우저에만 저장되고, 어디에도 보내지 않아요.</span></div>`;
    cta = `<button type="button" class="btn wide big" data-su="finish" ${ok ? "" : "disabled"}>동의하고 시작하기</button>`;
  } else if (st === "done") {
    const sz = (SIZES.find((x) => x[0] === d.size) || [])[1] || "-", py = (PAYERS.find((x) => x[0] === d.payer) || [])[1] || "-";
    body = `<div class="su-done"><span class="su-ok">${ic("check")}</span><h1>${esc(d.name)},<br>등록을 마쳤어요</h1><p class="su-sub">이제 품목만 올리면 2028년 관세 영향을 계산해 드려요</p></div>
      <div class="su-sum"><div><span>사업자등록번호</span><b>${esc(bizFmt(d.biz).slice(0, 7))}*****</b></div><div><span>미국 수출 품목</span><b>${esc(d.groups.join(", "))}</b></div><div><span>미국 수출 규모</span><b>${esc(sz)}</b></div><div><span>관세 내는 쪽</span><b>${esc(py)}</b></div></div>
      <h3 class="su-h3">이제 할 일</h3><ol class="su-todo"><li><span class="n">1</span>우리 품목 올리기 <small>엑셀 붙여넣기 · 하나씩 추가</small></li><li><span class="n">2</span>AI가 고른 미국 코드 확인하기</li><li><span class="n">3</span>2028년 영향 보고 바이어와 협상하기</li></ol>
      <label class="su-clear"><input type="checkbox" id="suClear" checked> 예시 품목 ${S.items.filter((x) => /^s\d+$/.test(x.id)).length}개는 지우고 시작할게요</label>`;
    cta = `<button type="button" class="btn wide big" data-su="upload">${ic("sheet")}엑셀로 우리 품목 올리기</button><button type="button" class="btn ghost wide" data-su="practice">예시 품목으로 먼저 연습할게요</button>`;
  }
  $("su").innerHTML = `<div class="su-in-wrap">${top}<div class="su-body">${body}</div><div class="su-cta">${cta}</div></div>`;
  const f = $("su").querySelector("input.su-in"); if (f && !("ontouchstart" in window)) setTimeout(() => { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }, 60);
}
function suNext() { su.i = Math.min(su.i + 1, SU.length - 1); renderSu(); }
$("su").addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "suBiz") { const pos = bizFmt(t.value); su.d.biz = bizDigits(t.value); t.value = pos; const full = su.d.biz.length === 10, ok = bizOk(su.d.biz); const m = $("su").querySelector(".su-msg"); m.className = "su-msg " + (full ? (ok ? "good" : "bad") : ""); m.innerHTML = full ? (ok ? `${ic("check")}올바른 번호예요` : "번호를 다시 확인해 주세요") : ""; $("su").querySelector("[data-su=next]").disabled = !ok; }
  if (t.id === "suName") { su.d.name = t.value; $("su").querySelector("[data-su=next]").disabled = !t.value.trim(); }
  if (t.id === "suEn") su.d.en = t.value;
});
$("su").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.classList.contains("su-in")) { const b = $("su").querySelector("[data-su=next]"); if (b && !b.disabled) suNext(); } });
$("su").addEventListener("click", (e) => {
  const g = e.target.closest("[data-g]"); if (g) { const k = g.dataset.g, a = su.d.groups; su.d.groups = a.includes(k) ? a.filter((x) => x !== k) : [...a, k]; renderSu(); return; }
  const r = e.target.closest(".su-row"); if (r) { const k = r.closest(".su-list").dataset.k; su.d[k] = r.dataset.v; renderSu(); setTimeout(suNext, 260); return; }
  const ag = e.target.closest("[data-ag]"); if (ag) { const a = su.d.agree, k = ag.dataset.ag; if (k === "all") { const v = !(a.terms && a.privacy && a.mkt); a.terms = a.privacy = a.mkt = v; } else a[k] = !a[k]; renderSu(); return; }
  const b = e.target.closest("[data-su]"); if (!b) return;
  const act = b.dataset.su;
  if (act === "start") { su.i = 0; renderSu(); }
  else if (act === "browse") { closeSignup(); setTimeout(openOnboard, 200); }
  else if (act === "skip") { closeSignup(); toast("언제든 알림 창의 '회사 정보'에서 등록할 수 있어요"); }
  else if (act === "back") { su.i -= 1; renderSu(); }
  else if (act === "next") suNext();
  else if (act === "demoBiz") { su.d.biz = "2118765434"; renderSu(); }
  else if (act === "finish") {
    S.company = { biz: su.d.biz, name: su.d.name.trim(), en: (su.d.en || "").trim(), groups: su.d.groups, size: su.d.size || "", payer: su.d.payer || "", ch: su.d.ch || "", agree: { ...su.d.agree }, at: new Date().toISOString() };
    if (S.company.ch && S.company.ch !== "나중에 정할게요") S.notify.ch = S.company.ch;
    S.notify.voucher = !!su.d.agree.mkt; save(); renderAll(); suNext();
  }
  else if (act === "upload" || act === "practice") {
    const clear = act === "upload" && $("suClear") && $("suClear").checked;
    if (clear) { S.items = []; S.sel = ""; S.buyer = "__all"; S.open = {}; S.mailed = {}; save(); }
    closeSignup(); renderAll(); location.hash = "classify";
    if (act === "upload") setTimeout(openBulk, 250); else toast(`${CN()} 사장님, 예시 품목으로 먼저 둘러보세요`);
  }
});
function renderCo() {
  const c = S.company;
  $("sampleNote").innerHTML = c ? `${esc(c.name)} · ${S.items.some((x) => /^s\d/.test(x.id)) ? '지금 보이는 품목은 예시예요 · <button type="button" class="link" data-co="up">우리 품목 올리기</button> · ' : ""}숫자와 2028 세율은 가정값이에요. 실제 신고 전에 관세사 확인이 필요해요.`
    : `예시 회사 (가상) 이화정밀금형 · 직원 10명 · 단가·원가율은 실제 통계(수출 kg당 단가, 금형 업종 평균), 회사 구성은 가정이에요. 실제 신고 전에 관세사 확인이 필요해요. <button type="button" class="link" data-co="reg">우리 회사 등록하기</button>`;
  $("coBtnTx").textContent = c ? c.name : "회사 등록"; $("coBtn").classList.toggle("on", !c);
  $("coBox").innerHTML = c ? `<h3>회사 정보</h3><div class="co-card"><b>${esc(c.name)}</b><small>사업자 ${esc(bizFmt(c.biz).slice(0, 7))}***** · ${esc((c.groups || []).join(", "))}</small></div><div class="row"><button type="button" class="btn ghost" data-co="edit">고치기</button><button type="button" class="btn ghost" data-co="welcome">첫 화면 다시 보기</button></div>`
    : `<h3>회사 정보</h3><p class="muted" style="margin:0 0 8px">지금은 예시 회사(이화정밀금형)로 보고 있어요.</p><button type="button" class="btn wide" data-co="reg">우리 회사 등록하기</button>`;
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-co]"); if (!b) return; const a = b.dataset.co;
  if (a === "hdr") { closePanels(); if (S.company) openSignup(1); else openSignup(-1); }
  else if (a === "reg") { closePanels(); openSignup(0); } else if (a === "edit") { closePanels(); openSignup(1); } else if (a === "welcome") { closePanels(); openSignup(-1); } else if (a === "up") openBulk(); });
const _renderAll = renderAll;
renderAll = function () { _renderAll(); renderCo(); };
renderCo();
try { if (!S.company && !localStorage.getItem("margio-su") && !firstVisit) { setTimeout(() => openSignup(-1), 500); } localStorage.setItem("margio-su", "1"); } catch (e) { }
}
