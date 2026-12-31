// 발간물 목록과 시장 데이터.
// 보고서를 추가할 때: 해당 줄의 title, href, meta(발간일)를 실제 내용으로 바꾸고 ex와 soon을 지운다. 새 줄을 더해도 된다.
//   예) {cat:'히트펌프',title:'보고서 제목',href:'reports/파일.pdf',meta:'SNB · 2027.01'}
// 시장 통계를 넣을 때는 출처와 이용 허락 범위를 먼저 확인한다.
var SNB_DATA={
pubs:[
 {cat:'히트펌프',title:'히트펌프 기술 보고서',meta:'SNB',ex:'준비 중',soon:true},
 {cat:'M&V',title:'측정·검증(M&V) 절감량 분석',meta:'SNB',ex:'준비 중',soon:true},
 {cat:'정책·표준',title:'에너지 정책·표준 비교',meta:'SNB',ex:'준비 중',soon:true},
 {cat:'시장',field:'시장 통계',title:'히트펌프 시장 통계',meta:'SNB',ex:'준비 중',soon:true}
]};
