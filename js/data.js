// 시장 데이터와 발간물 목록. 숫자를 바꿀 때는 이 파일만 고치고, 출처(src)와 조사 범위를 함께 갱신한다.
// 2026-12-31에 EHPA 원문과 대조함.
var SNB_DATA=(function(){
var SALES='https://ehpa.org/news-and-resources/press-releases/heat-pump-sales-testify-to-government-action/';
var GROWTH='https://ehpa.org/news-and-resources/news/eight-things-that-mattered-for-heat-pumps-in-2026/';
return {
pubs:[
 {cat:'히트펌프',title:'산업용 고온 히트펌프 적용 사례',href:'#own',meta:'SNB · [발간일]',ex:'예시'},
 {cat:'M&V',title:'흡수식 냉동기 세관 전후 절감량 분석',href:'#own',meta:'SNB · [발간일]',ex:'예시'},
 {cat:'정책·표준',title:'한국과 일본의 난방 에너지 정책 비교',href:'#own',meta:'SNB · [발간일]',ex:'예시'},
 {cat:'시장',field:'시장 통계',title:'유럽 히트펌프 판매량과 증가율',href:'#data',meta:'EHPA 통계 정리 · 2026.12'}
],
views:{
 sales:{t:'2025년 · 유럽 16개국 주택용 판매량 잠정치',max:300,src:SALES,rows:[['2024년',238,'238만 대'],['2025년',262,'262만 대']],n:'같은 16개국 기준입니다. 수치는 만 대 단위로 반올림했습니다. 여러 해의 추세는 자료가 확보되는 대로 추가합니다.'},
 growth:{t:'판매 증가율 · 조사 범위별',max:20,src:GROWTH,rows:[['2025년 · 21개국',13,'+13%'],['2026년 상반기 · 12개국',11,'+11%']],n:'두 값은 조사 국가 수와 기간이 달라 직접 비교할 수 없습니다.'}
},
csv:[
 ['기간','주택용 판매량 잠정치(만 대)','조사범위','출처'],
 ['2024년',238,'16개국',SALES],
 ['2025년',262,'16개국',SALES]
]};
})();
