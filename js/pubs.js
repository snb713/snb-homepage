/* 발간물 목록. 이 파일 하나만 고치면 한국어와 영어 화면에 함께 나온다.
   key: 1 히트펌프, 2 M&V, 3 정책·표준, 4 시장 통계 / title, d: [한국어, 영어]
   실제 자료가 나오면 soon:1 을 지우고 href(주소)와 meta(예: '2027.03 · PDF')를 넣는다. 맨 앞 항목이 크게 나온다. */
const SNB_CATS=[['히트펌프','Heat pumps'],['M&V','M&V'],['정책·표준','Policy & standards'],['시장 통계','Market statistics']];
const SNB_PUBS=[
 {key:2,title:['측정·검증(M&V) 절감량 분석','Measurement & verification (M&V) savings analysis'],d:['어떤 설비를 어떤 기간 동안 측정했는지, 기준값 대비 절감량이 얼마인지, 측정 방법과 한계는 무엇인지 함께 정리합니다.','It will set out which equipment was measured and for how long, the savings against the adjusted baseline, and the methods and limits of the measurement.'],soon:1},
 {key:1,title:['산업용 히트펌프 적용 사례와 운전 성능','Industrial heat pump applications and operating performance'],soon:1},
 {key:3,title:['국내외 에너지 정책과 표준 비교','Energy policy and standards in Korea and abroad'],soon:1},
 {key:4,title:['국내 히트펌프 보급 현황','Heat pump deployment in Korea'],soon:1},
 {key:1,title:['히트펌프 기술 보고서','Heat pump technical report'],soon:1}];
