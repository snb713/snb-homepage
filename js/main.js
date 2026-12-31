(function(){
var $=function(id){return document.getElementById(id)};
// 모바일 메뉴
$('menuBtn').addEventListener('click',function(){var o=$('nav').classList.toggle('open');this.setAttribute('aria-expanded',o)});
// 보관함: 브라우저에만 저장
var KEY='snb-shelf',items=[];
try{items=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}
function syncSave(){
 document.querySelectorAll('.save').forEach(function(b){var on=items.indexOf(b.dataset.t)>-1;b.setAttribute('aria-pressed',on);b.textContent=on?'담김':'담기'});
}
function draw(){
 $('shelfN').textContent=items.length;
 var ul=$('shelfList');ul.textContent='';
 if(!items.length){var li=document.createElement('li');li.textContent='아직 담은 자료가 없습니다.';ul.appendChild(li)}
 items.forEach(function(t){var li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('button');s.textContent=t;b.textContent='빼기';b.addEventListener('click',function(){toggle(t)});li.appendChild(s);li.appendChild(b);ul.appendChild(li)});
 syncSave();
 try{localStorage.setItem(KEY,JSON.stringify(items))}catch(e){}
}
function toggle(t){var i=items.indexOf(t);if(i>-1)items.splice(i,1);else items.push(t);draw()}
$('shelfBtn').addEventListener('click',function(){var s=$('shelf');s.hidden=!s.hidden;this.setAttribute('aria-expanded',!s.hidden)});
// 발간물 검색 및 목록
var pubs=SNB_DATA.pubs||[],qEl=$('q'),listEl=$('pubList'),statusEl=$('pubStatus'),countEl=$('pubCount');
var quickBtns=Array.prototype.slice.call(document.querySelectorAll('#quick button'));
function norm(s){return (s||'').toLowerCase().replace(/·/g,' ').trim()}
function renderPubs(raw){
 var q=(raw||'').trim(),nq=norm(q),terms=nq?nq.split(/\s+/):[];
 var rows=pubs.filter(function(p){
  if(!terms.length)return true;
  var hay=norm(p.title+' '+p.cat+' '+(p.field||''));
  return terms.every(function(t){return hay.indexOf(t)>-1});
 });
 listEl.textContent='';
 statusEl.hidden=!q;
 if(q)countEl.textContent='\u2018'+q+'\u2019 검색 결과 '+rows.length+'건';
 quickBtns.forEach(function(b){b.setAttribute('aria-pressed',nq&&norm(b.dataset.q)===nq?'true':'false')});
 if(!rows.length){
  var empty=document.createElement('p');empty.className='pub-empty';
  empty.textContent='일치하는 발간물이 없습니다. 다른 검색어를 입력해 주세요.';
  listEl.appendChild(empty);
  return;
 }
 rows.forEach(function(p){
  var row=document.createElement('div');row.className='pub';
  var chip=document.createElement('span');chip.className='chip';chip.textContent=p.cat;
  var a=document.createElement(p.soon?'span':'a');if(!p.soon)a.href=p.href;
  var b=document.createElement('b');b.textContent=p.title;a.appendChild(b);
  var save=document.createElement('button');save.type='button';save.className='save';save.dataset.t=p.title;save.setAttribute('aria-pressed','false');save.textContent='담기';
  var sm=document.createElement('small');sm.appendChild(document.createTextNode(p.meta));
  if(p.ex){sm.appendChild(document.createTextNode(' '));var ex=document.createElement('span');ex.className='ex';ex.textContent=p.ex;sm.appendChild(ex)}
  row.appendChild(chip);row.appendChild(a);if(!p.soon)row.appendChild(save);row.appendChild(sm);
  listEl.appendChild(row);
 });
 syncSave();
}
listEl.addEventListener('click',function(e){var b=e.target.closest('.save');if(b)toggle(b.dataset.t)});
$('searchForm').addEventListener('submit',function(e){e.preventDefault();renderPubs(qEl.value)});
qEl.addEventListener('input',function(){renderPubs(this.value)});
$('pubClear').addEventListener('click',function(){qEl.value='';renderPubs('');qEl.focus()});
quickBtns.forEach(function(b){
 b.addEventListener('click',function(){
  var next=norm(qEl.value)===norm(b.dataset.q)?'':b.dataset.q;
  qEl.value=next;
  renderPubs(next);
 });
});
renderPubs('');
draw();
// 계산기
function num(id){var v=parseFloat($(id).value);return isFinite(v)?v:NaN}
function fmt(x){return x.toLocaleString('ko-KR',{maximumFractionDigits:1})}
function setOut(el,parts){el.textContent='';parts.forEach(function(p){if(p.b){var b=document.createElement('b');b.textContent=p.b;el.appendChild(b)}else el.appendChild(document.createTextNode(p))})}
function hp(){var q=num('hq'),c=num('hc');
 if(!(q>=0)||!(c>0)){setOut($('ho'),['열량과 COP를 0보다 큰 값으로 입력하세요.']);return}
 setOut($('ho'),['전력 사용량 ',{b:fmt(q/c)+' kWh'},' · 주변에서 얻는 열 '+fmt(q-q/c)+' kWh'])}
function mv(){var b=num('mb'),a=num('ma'),e=num('me');
 if(!(b>0)||!(a>=0)){setOut($('mo'),['기준값과 실측값을 입력하세요.']);return}
 var s=b-a,parts=['절감량 ',{b:fmt(s)+' kWh'},' · 절감률 '+fmt(s/b*100)+'%'];
 if(e>0)parts.push(' · 탄소 감축 '+fmt(s*e)+' kgCO₂');
 if(s<0)parts.push(' (실측값이 기준값보다 큽니다)');
 setOut($('mo'),parts)}
['hq','hc'].forEach(function(i){$(i).addEventListener('input',hp)});
['mb','ma','me'].forEach(function(i){$(i).addEventListener('input',mv)});
hp();mv();
})();
