(function(){
  var $=function(id){return document.getElementById(id)};
  var EN=(document.documentElement.lang||'').toLowerCase().indexOf('en')===0;
  var SVG_NS='http://www.w3.org/2000/svg';
  function el(tag,attrs,text){
    var node=document.createElement(tag);
    if(attrs){Object.keys(attrs).forEach(function(k){node.setAttribute(k,attrs[k])})}
    if(text!==undefined)node.textContent=text;
    return node;
  }
  function svgEl(tag,attrs){
    var node=document.createElementNS(SVG_NS,tag);
    if(attrs){Object.keys(attrs).forEach(function(k){node.setAttribute(k,attrs[k])})}
    return node;
  }

  var T=EN?{
    menuOpen:'Open menu',
    menuClose:'Close menu',
    multSuffix:'×',
    svgHeat:function(c){return 'Heat '+c+'×'},
    svgSub:function(a){return a>0?'Elec 1 + Ambient '+a.toFixed(1):'Elec 1 (no ambient gain)'},
    energyLeftVal:'Elec 1',
    energyLeftSub:'Power Input',
    energyLeftK:'Electricity',
    energyRightK:'Heat',
    energyExtra:function(a){return ['Ambient heat ',{b:a}]},
    valLeftVal:function(up){return up?'Cost ↓':'Cost'},
    valLeftSub:function(save){return save>0?'~'+save+'% less power (same heat)':'Baseline power use (COP 1.0)'},
    valRightVal:function(up){return up?'Value ↑':'Value'},
    valRightSub:function(up){return up?'Saved energy · Carbon · Operating value':'Baseline heat utility (COP 1.0)'},
    valLeftK:'Cost',
    valLeftV:function(up){return up?'Lighter':'Baseline'},
    valRightK:'Value',
    valRightV:function(up){return up?'Greater':'Baseline'},
    valExtra:function(c,save){return save>0?['~'+save+'% less power for same heat (',{b:'COP '+c},' example)']:['Baseline operation (',{b:'COP '+c},')']},
    shelfKey:'snb-shelf-en',
    shelfEmpty:'No saved items yet.',
    save:'Save',
    saved:'Saved',
    remove:'Remove',
    searchCount:function(q,n){return 'Results for \u2018'+q+'\u2019: '+n},
    searchEmpty:'No matching publications found. Please try another keyword.',
    hpErr:'Enter heat demand (0 or more) and COP greater than 0.',
    hpOut:function(p,a){return ['Electricity use ',{b:p+' kWh'},' · Ambient heat gained '+a+' kWh']},
    mvErr:'Enter an adjusted baseline greater than 0 and measured use.',
    mvOut:function(s,r){return ['Savings ',{b:s+' kWh'},' · Savings rate '+r+'%']},
    mvCarbon:function(c){return ' · Carbon reduction '+c+' kgCO₂'},
    mvNeg:' (Measured use exceeds baseline)',
    locale:'en-US',
    csvFile:'snb-europe-heat-pump-sales-en.csv'
  }:{
    menuOpen:'메뉴 열기',
    menuClose:'메뉴 닫기',
    multSuffix:'배',
    svgHeat:function(c){return '열 '+c+'배'},
    svgSub:function(a){return a>0?'전기 1 + 주변 열 '+a.toFixed(1):'전기 1 (주변 열 없음)'},
    energyLeftVal:'전기 1',
    energyLeftSub:'전기 입력',
    energyLeftK:'전기',
    energyRightK:'열',
    energyExtra:function(a){return ['주변에서 얻는 열 ',{b:a}]},
    valLeftVal:function(up){return up?'비용 ↓':'비용'},
    valLeftSub:function(save){return save>0?'전력 약 '+save+'% 절감 (동일 열량)':'기준 전력 소비 (COP 1.0)'},
    valRightVal:function(up){return up?'가치 ↑':'가치'},
    valRightSub:function(up){return up?'절감 에너지 · 탄소 · 운영 가치':'기준 열 효용 (COP 1.0)'},
    valLeftK:'비용',
    valLeftV:function(up){return up?'경감':'기준'},
    valRightK:'가치',
    valRightV:function(up){return up?'축적':'기준'},
    valExtra:function(c,save){return save>0?['동일 열량 기준 전력 약 '+save+'% 절감 (',{b:'COP '+c},' 예시)']:['기준 운전 (',{b:'COP '+c},')']},
    shelfKey:'snb-shelf',
    shelfEmpty:'아직 담은 자료가 없습니다.',
    save:'담기',
    saved:'담김',
    remove:'빼기',
    searchCount:function(q,n){return '\u2018'+q+'\u2019 검색 결과 '+n+'건'},
    searchEmpty:'일치하는 발간물이 없습니다. 다른 검색어를 입력해 주세요.',
    hpErr:'열량과 COP를 0보다 큰 값으로 입력하세요.',
    hpOut:function(p,a){return ['전력 사용량 ',{b:p+' kWh'},' · 주변에서 얻는 열 '+a+' kWh']},
    mvErr:'기준값과 실측값을 입력하세요.',
    mvOut:function(s,r){return ['절감량 ',{b:s+' kWh'},' · 절감률 '+r+'%']},
    mvCarbon:function(c){return ' · 탄소 감축 '+c+' kgCO₂'},
    mvNeg:' (실측값이 기준값보다 큽니다)',
    locale:'ko-KR',
    csvFile:'snb-europe-heat-pump-sales.csv'
  };

  var SALES_URL=(SNB_DATA.views&&SNB_DATA.views.sales&&SNB_DATA.views.sales.src)||'https://ehpa.org/news-and-resources/press-releases/heat-pump-sales-testify-to-government-action/';
  var GROWTH_URL=(SNB_DATA.views&&SNB_DATA.views.growth&&SNB_DATA.views.growth.src)||'https://ehpa.org/news-and-resources/news/eight-things-that-mattered-for-heat-pumps-in-2026/';

  var DATA=EN?{
    pubs:[
      {kind:'hp',cat:'Heat Pumps',title:'Industrial High-Temperature Heat Pump Case Studies',href:'#own',meta:'SNB · [Publication Date]',ex:'Sample'},
      {kind:'mv',cat:'M&V',title:'Energy Savings Analysis of Absorption Chiller Tube Cleaning',href:'#own',meta:'SNB · [Publication Date]',ex:'Sample'},
      {kind:'policy',cat:'Policy & Standards',title:'Heating Energy Policy Comparison: Korea and Japan',href:'#own',meta:'SNB · [Publication Date]',ex:'Sample'},
      {kind:'market',cat:'Market',field:'Market Data Statistics',title:'European Heat Pump Sales and Growth Rates',href:'#data',meta:'EHPA Data Summary · 2026.12'}
    ],
    views:{
      sales:{
        t:'2025 · Provisional Residential Sales in 16 European Countries',
        max:300,
        src:SALES_URL,
        rows:[['2024',238,'2.38M'],['2025',262,'2.62M']],
        n:'Same 16-country scope. Figures are rounded to the nearest 10,000 units. Multi-year trends will be added as verified data becomes available.'
      },
      growth:{
        t:'Sales Growth Rate · By Survey Scope',
        max:20,
        src:GROWTH_URL,
        rows:[['2025 · 21 countries',13,'+13%'],['H1 2026 · 12 countries',11,'+11%']],
        n:'These two figures cover different country counts and periods and cannot be compared directly.'
      }
    },
    csv:[
      ['Period','Provisional Residential Sales (10k units)','Survey Scope','Source'],
      ['2024',238,'16 countries',SALES_URL],
      ['2025',262,'16 countries',SALES_URL]
    ]
  }:SNB_DATA;

  // 모바일 메뉴 & 검색 포커스
  $('menuBtn').addEventListener('click',function(){
    var open=$('nav').classList.toggle('open');
    this.setAttribute('aria-expanded',open);
    this.setAttribute('aria-label',open?T.menuClose:T.menuOpen);
  });
  var focusBtn=$('focusSearch');
  if(focusBtn){
    focusBtn.addEventListener('click',function(){
      var q=$('q');
      q.scrollIntoView({behavior:'smooth',block:'center'});
      q.focus();
    });
  }

  // 1. 첫 화면 균형 시소 (COP 1.0~6.0, 기본값 3.5 · 전기/열 & 비용/가치 2모드)
  var copInput=$('heroCop'),beam=$('seesawBeam'),leftGraphic=$('leftGraphic'),heatBlocks=$('heatBlocks');
  var svgLeftVal=$('svgLeftVal'),svgLeftSub=$('svgLeftSub');
  var svgHeatVal=$('svgHeatVal'),svgHeatSub=$('svgHeatSub');
  var leftK=$('leftK'),leftV=$('leftV'),rightK=$('rightK'),copMult=$('copMult'),copExtra=$('copExtra'),heroCopVal=$('heroCopVal');
  var modeEnergy=$('modeEnergy'),modeValue=$('modeValue'),seesawSvg=$('seesawSvg');
  var seesawMode='energy';

  function setExtra(parts){
    copExtra.textContent='';
    var span=el('span');
    parts.forEach(function(p){
      if(p.b)span.appendChild(el('b',{id:'copAmb'},p.b));
      else span.appendChild(document.createTextNode(p));
    });
    copExtra.appendChild(span);
  }

  function updateSeesaw(){
    var cop=parseFloat(copInput.value);
    if(!isFinite(cop))cop=3.5;
    var amb=Math.max(0,cop-1);
    var copTxt=cop.toFixed(1);
    var ambTxt=amb.toFixed(1);
    var costPct=Math.round(100/cop);
    var savePct=Math.max(0,100-costPct);
    heroCopVal.textContent='COP '+copTxt;

    var baseY=201;
    var unitH=19;
    leftGraphic.textContent='';
    heatBlocks.textContent='';

    if(seesawMode==='energy'){
      var angle=((cop-1)/5)*9.2;
      beam.style.transform='rotate('+angle.toFixed(2)+'deg)';

      // 왼쪽: 정밀 전기 입력 셀 (단자 + 단일 펄스 파형)
      leftGraphic.appendChild(svgEl('line',{x1:14,y1:baseY-1.5,x2:110,y2:baseY-1.5,stroke:'#DCE5F3','stroke-width':'1.5','stroke-opacity':'0.55'}));
      leftGraphic.appendChild(svgEl('rect',{x:26,y:171,width:72,height:28,fill:'#DCE5F3','fill-opacity':'0.16',stroke:'#DCE5F3','stroke-width':'1.6'}));
      leftGraphic.appendChild(svgEl('rect',{x:42,y:167,width:8,height:4,fill:'#DCE5F3'}));
      leftGraphic.appendChild(svgEl('rect',{x:74,y:167,width:8,height:4,fill:'#DCE5F3'}));
      leftGraphic.appendChild(svgEl('polyline',{points:'34,185 48,185 54,177 62,193 70,177 76,185 90,185',fill:'none',stroke:'#FFFFFF','stroke-width':'1.8','stroke-linejoin':'miter'}));
      svgLeftSub.setAttribute('y','152');
      svgLeftVal.setAttribute('y','128');
      svgLeftVal.textContent=T.energyLeftVal;
      svgLeftSub.textContent=T.energyLeftSub;

      leftK.textContent=T.energyLeftK;
      leftV.textContent='1';
      rightK.textContent=T.energyRightK;
      copMult.textContent=copTxt+T.multSuffix;
      setExtra(T.energyExtra(ambTxt));

      svgHeatVal.textContent=T.svgHeat(copTxt);
      svgHeatSub.textContent=T.svgSub(amb);

      // 오른쪽: 열교환 핀 스택 (전기 1 베이스 + 주변 열 방열 핀 + 유입선 + 상승 열방사 호)
      var rcx=98;
      var basePlateY=baseY-13;
      heatBlocks.appendChild(svgEl('line',{x1:14,y1:baseY-1.5,x2:182,y2:baseY-1.5,stroke:'#DFA020','stroke-width':'1.5','stroke-opacity':'0.65'}));
      // 전기 1 베이스 플레이트
      heatBlocks.appendChild(svgEl('rect',{x:34,y:basePlateY,width:128,height:11,fill:'#DCE5F3','fill-opacity':'0.88'}));
      var finCount=amb>0.05?Math.max(1,Math.round(amb*1.6)):0;
      var finH=6,finPitch=9.5;
      var topY=basePlateY;
      if(finCount>0){
        var stackTopY=basePlateY-finCount*finPitch;
        // 수직 열교환 매니폴드 봉 2개
        heatBlocks.appendChild(svgEl('rect',{x:56,y:(stackTopY+2).toFixed(1),width:4,height:(basePlateY-stackTopY-2).toFixed(1),fill:'#B67D10'}));
        heatBlocks.appendChild(svgEl('rect',{x:136,y:(stackTopY+2).toFixed(1),width:4,height:(basePlateY-stackTopY-2).toFixed(1),fill:'#B67D10'}));
        // 황동 방열 핀 적층
        for(var fi=0;fi<finCount;fi++){
          var fy=basePlateY-(fi+1)*finPitch;
          var fw=128-(fi*(12/Math.max(1,finCount)));
          var fx=rcx-fw/2;
          heatBlocks.appendChild(svgEl('rect',{x:fx.toFixed(1),y:fy.toFixed(1),width:fw.toFixed(1),height:finH,fill:fi===finCount-1?'#F5B942':'#DFA020'}));
        }
        // 좌우 주변 열 유입선 (ambient heat intake)
        var midY=(stackTopY+basePlateY)/2;
        [-1,1].forEach(function(dir){
          var xOut=dir<0?12:184;
          var xIn=dir<0?28:168;
          var tip=dir<0?xIn-4:xIn+4;
          heatBlocks.appendChild(svgEl('line',{x1:xOut,y1:(midY-7).toFixed(1),x2:xIn,y2:(midY-7).toFixed(1),stroke:'#F5B942','stroke-width':'1','stroke-dasharray':'2 3','stroke-opacity':'0.7'}));
          heatBlocks.appendChild(svgEl('line',{x1:xOut,y1:(midY+7).toFixed(1),x2:xIn,y2:(midY+7).toFixed(1),stroke:'#F5B942','stroke-width':'1','stroke-dasharray':'2 3','stroke-opacity':'0.7'}));
          heatBlocks.appendChild(svgEl('polyline',{points:tip+','+(midY-10).toFixed(1)+' '+xIn+','+(midY-7).toFixed(1)+' '+tip+','+(midY-4).toFixed(1),fill:'none',stroke:'#F5B942','stroke-width':'1.1','stroke-opacity':'0.8'}));
          heatBlocks.appendChild(svgEl('polyline',{points:tip+','+(midY+4).toFixed(1)+' '+xIn+','+(midY+7).toFixed(1)+' '+tip+','+(midY+10).toFixed(1),fill:'none',stroke:'#F5B942','stroke-width':'1.1','stroke-opacity':'0.8'}));
        });
        // 상승 방사 열호 2겹
        heatBlocks.appendChild(svgEl('path',{d:'M '+(rcx-26)+','+(stackTopY-4).toFixed(1)+' Q '+rcx+','+(stackTopY-16).toFixed(1)+' '+(rcx+26)+','+(stackTopY-4).toFixed(1),fill:'none',stroke:'#F5B942','stroke-width':'1.3','stroke-opacity':'0.68'}));
        heatBlocks.appendChild(svgEl('path',{d:'M '+(rcx-40)+','+(stackTopY-9).toFixed(1)+' Q '+rcx+','+(stackTopY-25).toFixed(1)+' '+(rcx+40)+','+(stackTopY-9).toFixed(1),fill:'none',stroke:'#F5B942','stroke-width':'1','stroke-opacity':'0.34'}));
        topY=stackTopY-17;
      }
      svgHeatSub.setAttribute('y',(topY-12).toFixed(1));
      svgHeatVal.setAttribute('y',(topY-36).toFixed(1));
    }else{
      // 비용 ↓ · 가치 ↑ 전용 디자인:
      // 왼쪽 = 비워지고 작아지는 중공 원형 비용추 (기준 외곽 링 대비 면적이 1/COP로 축소)
      // 오른쪽 = 묵직한 사다리꼴 황동 분동(저울추) + 상단 손잡이 + 3단 각인 눈금
      var saveRatio=Math.max(0,1-1/cop);
      var vAngle=saveRatio*10.0;
      beam.style.transform='rotate('+vAngle.toFixed(2)+'deg)';
      var up=savePct>0;

      // 왼쪽 접시 받침선 + 중공 기준 링(반지름 26) + 실제 면적이 1/COP로 줄어드는 내부 비용 원
      var lcx=62,outerR=25,lcy=baseY-outerR-3;
      var innerR=Math.max(8,outerR*Math.sqrt(1/cop));
      var innerCy=baseY-innerR-3;
      leftGraphic.appendChild(svgEl('line',{x1:10,y1:baseY-1.5,x2:114,y2:baseY-1.5,stroke:'#DCE5F3','stroke-width':'1.5','stroke-opacity':'0.55'}));
      leftGraphic.appendChild(svgEl('circle',{cx:lcx,cy:lcy,r:outerR,fill:'none',stroke:'rgba(220,229,243,0.34)','stroke-width':'1','stroke-dasharray':'3 4'}));
      leftGraphic.appendChild(svgEl('circle',{cx:lcx,cy:innerCy.toFixed(1),r:innerR.toFixed(1),fill:'#DCE5F3','fill-opacity':'0.22',stroke:'#DCE5F3','stroke-width':'1.8'}));
      if(up){
        // 비워진 위쪽 공간에 가벼운 하강 눈금선
        leftGraphic.appendChild(svgEl('line',{x1:lcx,y1:(lcy-outerR+4).toFixed(1),x2:lcx,y2:(innerCy-innerR-4).toFixed(1),stroke:'rgba(220,229,243,0.55)','stroke-width':'1','stroke-dasharray':'2 2'}));
      }
      svgLeftSub.setAttribute('y','136');
      svgLeftVal.setAttribute('y','112');
      svgLeftVal.textContent=T.valLeftVal(up);
      svgLeftSub.textContent=T.valLeftSub(savePct);

      // 오른쪽 접시 받침선 + 묵직한 사다리꼴 황동 분동(저울추)
      var rcx=98;
      var bodyH=40+38*saveRatio;
      var botHalf=64+14*saveRatio;
      var topHalf=44+10*saveRatio;
      var bodyTopY=baseY-bodyH-2;
      var botY=baseY-2;
      var pts=[
        (rcx-topHalf).toFixed(1)+','+bodyTopY.toFixed(1),
        (rcx+topHalf).toFixed(1)+','+bodyTopY.toFixed(1),
        (rcx+botHalf).toFixed(1)+','+botY.toFixed(1),
        (rcx-botHalf).toFixed(1)+','+botY.toFixed(1)
      ].join(' ');
      heatBlocks.appendChild(svgEl('line',{x1:14,y1:baseY-1.5,x2:182,y2:baseY-1.5,stroke:'#DFA020','stroke-width':'1.5','stroke-opacity':'0.7'}));
      // 분동 본체 (황동 골드)
      heatBlocks.appendChild(svgEl('polygon',{points:pts,fill:'#DFA020'}));
      // 상단 베벨 하이라이트
      heatBlocks.appendChild(svgEl('line',{x1:(rcx-topHalf+2).toFixed(1),y1:(bodyTopY+1.5).toFixed(1),x2:(rcx+topHalf-2).toFixed(1),y2:(bodyTopY+1.5).toFixed(1),stroke:'#F8D07A','stroke-width':'2'}));
      // 분동 상단 목과 손잡이 캡
      heatBlocks.appendChild(svgEl('rect',{x:(rcx-8).toFixed(1),y:(bodyTopY-7).toFixed(1),width:'16',height:'7',fill:'#C58914'}));
      heatBlocks.appendChild(svgEl('rect',{x:(rcx-18).toFixed(1),y:(bodyTopY-12).toFixed(1),width:'36',height:'5',rx:'2',fill:'#F5B942'}));
      // 분동 내부 3단 정밀 눈금선 (절감 · 탄소 · 운영 가치 층)
      var tiers=up?3:1;
      for(var ti=1;ti<tiers;ti++){
        var frac=ti/tiers;
        var ty=bodyTopY+bodyH*frac;
        var halfW=topHalf+(botHalf-topHalf)*frac-8;
        heatBlocks.appendChild(svgEl('line',{x1:(rcx-halfW).toFixed(1),y1:ty.toFixed(1),x2:(rcx+halfW).toFixed(1),y2:ty.toFixed(1),stroke:'#302E50','stroke-width':'1','stroke-opacity':'0.38'}));
      }
      // 분동 중앙 수직 기준선
      heatBlocks.appendChild(svgEl('line',{x1:rcx,y1:(bodyTopY+6).toFixed(1),x2:rcx,y2:(botY-6).toFixed(1),stroke:'#302E50','stroke-width':'1','stroke-opacity':'0.22'}));

      var knobTopY=bodyTopY-12;
      svgHeatSub.setAttribute('y',(knobTopY-14).toFixed(1));
      svgHeatVal.setAttribute('y',(knobTopY-38).toFixed(1));

      leftK.textContent=T.valLeftK;
      leftV.textContent=T.valLeftV(up);
      rightK.textContent=T.valRightK;
      copMult.textContent=T.valRightV(up);
      setExtra(T.valExtra(copTxt,savePct));

      svgHeatVal.textContent=T.valRightVal(up);
      svgHeatSub.textContent=T.valRightSub(up);
    }

    if(modeEnergy&&modeValue){
      modeEnergy.setAttribute('aria-pressed',seesawMode==='energy'?'true':'false');
      modeValue.setAttribute('aria-pressed',seesawMode==='value'?'true':'false');
    }
  }
  function setSeesawMode(m){
    seesawMode=m;
    updateSeesaw();
  }
  copInput.addEventListener('input',updateSeesaw);
  if(modeEnergy)modeEnergy.addEventListener('click',function(){setSeesawMode('energy')});
  if(modeValue)modeValue.addEventListener('click',function(){setSeesawMode('value')});
  if(seesawSvg)seesawSvg.addEventListener('click',function(){setSeesawMode(seesawMode==='energy'?'value':'energy')});
  updateSeesaw();

  // 2. 보관함 (브라우저 localStorage 전용)
  var KEY=T.shelfKey,items=[];
  try{items=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}
  if(!Array.isArray(items))items=[];

  function syncSave(){
    document.querySelectorAll('.save').forEach(function(b){
      var on=items.indexOf(b.dataset.t)>-1;
      b.setAttribute('aria-pressed',on);
      b.textContent=on?T.saved:T.save;
    });
  }
  function drawShelf(){
    $('shelfN').textContent=items.length;
    var ul=$('shelfList');
    ul.textContent='';
    if(!items.length){
      ul.appendChild(el('li',null,T.shelfEmpty));
    }else{
      items.forEach(function(t){
        var li=el('li');
        var sp=el('span',null,t);
        var btn=el('button',{type:'button'},T.remove);
        btn.addEventListener('click',function(){toggleShelf(t)});
        li.appendChild(sp);
        li.appendChild(btn);
        ul.appendChild(li);
      });
    }
    syncSave();
    try{localStorage.setItem(KEY,JSON.stringify(items))}catch(e){}
  }
  function toggleShelf(t){
    var idx=items.indexOf(t);
    if(idx>-1)items.splice(idx,1);else items.push(t);
    drawShelf();
  }
  $('shelfBtn').addEventListener('click',function(){
    var s=$('shelf');
    s.hidden=!s.hidden;
    this.setAttribute('aria-expanded',!s.hidden);
  });

  // 3. 분야별 보고서 표지 SVG 생성기 (선과 도형으로만 구성)
  function pubKind(p){
    if(p.kind)return p.kind;
    if(p.cat==='히트펌프')return 'hp';
    if(p.cat==='M&V')return 'mv';
    if(p.cat==='정책·표준')return 'policy';
    return 'market';
  }
  function coverTheme(kind){
    if(kind==='hp')return 'dark';
    if(kind==='mv')return 'soft';
    if(kind==='policy')return 'light';
    return 'dark';
  }
  function buildCoverArt(kind){
    var svg=svgEl('svg',{class:'book-art',viewBox:'0 0 240 326',preserveAspectRatio:'xMidYMid slice','aria-hidden':'true'});
    if(kind==='hp'){
      // 정밀 승온 선도: 얇은 등온 호와 상승 대각선
      svg.appendChild(svgEl('line',{x1:26,y1:212,x2:214,y2:212,stroke:'#DCE5F3','stroke-width':'0.75','stroke-opacity':'0.25'}));
      svg.appendChild(svgEl('line',{x1:26,y1:198,x2:214,y2:118,stroke:'#DFA020','stroke-width':'1.6'}));
      svg.appendChild(svgEl('circle',{cx:172,cy:136,r:56,fill:'none',stroke:'#DCE5F3','stroke-width':'0.8','stroke-opacity':'0.32'}));
      svg.appendChild(svgEl('circle',{cx:172,cy:136,r:32,fill:'none',stroke:'#DFA020','stroke-width':'1.1','stroke-opacity':'0.75'}));
      svg.appendChild(svgEl('circle',{cx:172,cy:136,r:4.5,fill:'#DFA020'}));
      svg.appendChild(svgEl('polygon',{points:'120,164 111,180 129,180',fill:'#DFA020'}));
    }else if(kind==='mv'){
      // 계측·검증(M&V) 기준선 대 실측선 절감 면적
      svg.appendChild(svgEl('line',{x1:26,y1:196,x2:214,y2:196,stroke:'#302E50','stroke-width':'0.7','stroke-opacity':'0.24'}));
      svg.appendChild(svgEl('line',{x1:26,y1:152,x2:214,y2:152,stroke:'#302E50','stroke-width':'0.7','stroke-opacity':'0.24'}));
      svg.appendChild(svgEl('line',{x1:26,y1:108,x2:214,y2:108,stroke:'#302E50','stroke-width':'0.7','stroke-opacity':'0.24'}));
      svg.appendChild(svgEl('polygon',{points:'26,122 108,122 130,168 214,168 214,122',fill:'#DFA020','fill-opacity':'0.28'}));
      svg.appendChild(svgEl('polyline',{points:'26,122 214,122',fill:'none',stroke:'#302E50','stroke-width':'1.1','stroke-dasharray':'4 4','stroke-opacity':'0.7'}));
      svg.appendChild(svgEl('polyline',{points:'26,122 108,122 130,168 214,168',fill:'none',stroke:'#302E50','stroke-width':'2'}));
      svg.appendChild(svgEl('circle',{cx:130,cy:168,r:3.5,fill:'#302E50'}));
    }else if(kind==='policy'){
      // 한·일 정책 비교: 두 개의 제도 프레임과 균형선
      svg.appendChild(svgEl('rect',{x:30,y:96,width:72,height:82,fill:'#DCE5F3','fill-opacity':'0.68'}));
      svg.appendChild(svgEl('rect',{x:138,y:110,width:72,height:68,fill:'none',stroke:'#302E50','stroke-width':'1.2','stroke-opacity':'0.72'}));
      svg.appendChild(svgEl('line',{x1:24,y1:194,x2:216,y2:182,stroke:'#302E50','stroke-width':'1.8'}));
      svg.appendChild(svgEl('polygon',{points:'120,190 112,204 128,204',fill:'#DFA020'}));
    }else{
      // 시장 통계: 정제된 세로 비례 눈금과 추세선
      svg.appendChild(svgEl('line',{x1:26,y1:198,x2:214,y2:198,stroke:'#DCE5F3','stroke-width':'0.75','stroke-opacity':'0.3'}));
      svg.appendChild(svgEl('rect',{x:38,y:152,width:28,height:46,fill:'#DCE5F3','fill-opacity':'0.28'}));
      svg.appendChild(svgEl('rect',{x:84,y:134,width:28,height:64,fill:'#DCE5F3','fill-opacity':'0.48'}));
      svg.appendChild(svgEl('rect',{x:130,y:114,width:28,height:84,fill:'#DCE5F3','fill-opacity':'0.74'}));
      svg.appendChild(svgEl('rect',{x:176,y:94,width:28,height:104,fill:'#DFA020','fill-opacity':'0.9'}));
      svg.appendChild(svgEl('line',{x1:38,y1:142,x2:204,y2:84,stroke:'#F5B942','stroke-width':'1.2','stroke-opacity':'0.8'}));
    }
    return svg;
  }

  // 4. 발간물 검색 & 책장 렌더링
  var pubs=DATA.pubs||[];
  var qEl=$('q'),listEl=$('pubList'),statusEl=$('pubStatus'),countEl=$('pubCount');
  var quickBtns=Array.prototype.slice.call(document.querySelectorAll('#quick button'));
  function norm(s){return (s||'').toLowerCase().replace(/[·\-]/g,' ').trim()}

  function renderPubs(raw){
    var q=(raw||'').trim(),nq=norm(q),terms=nq?nq.split(/\s+/):[];
    var rows=pubs.filter(function(p){
      if(!terms.length)return true;
      var hay=norm(p.title+' '+p.cat+' '+(p.field||''));
      return terms.every(function(t){return hay.indexOf(t)>-1});
    });

    listEl.textContent='';
    statusEl.hidden=!q;
    if(q)countEl.textContent=T.searchCount(q,rows.length);
    quickBtns.forEach(function(b){
      b.setAttribute('aria-pressed',nq&&norm(b.dataset.q)===nq?'true':'false');
    });

    if(!rows.length){
      listEl.appendChild(el('p',{class:'pub-empty'},T.searchEmpty));
      return;
    }

    rows.forEach(function(p){
      var kind=pubKind(p);
      var theme=coverTheme(kind);
      var article=el('article',{class:'book'});
      var link=el('a',{class:'book-link',href:p.href});
      var cover=el('div',{class:'book-cover'+(theme==='light'?' is-light':theme==='soft'?' is-soft':'')});
      cover.appendChild(buildCoverArt(kind));

      var overlay=el('div',{class:'book-overlay'});
      var top=el('div',{class:'book-top'});
      top.appendChild(el('span',{class:'book-cat'+(theme==='dark'?'':' book-cat-light')},p.cat));
      if(p.ex)top.appendChild(el('span',{class:'ex'},p.ex));
      var title=el('b',{class:'book-title'},p.title);
      overlay.appendChild(top);
      overlay.appendChild(title);
      cover.appendChild(overlay);
      link.appendChild(cover);

      var foot=el('div',{class:'book-foot'});
      var meta=el('small',{class:'book-meta'},p.meta);
      var save=el('button',{type:'button',class:'save','data-t':p.title,'aria-pressed':'false'},T.save);
      foot.appendChild(meta);
      foot.appendChild(save);

      article.appendChild(link);
      article.appendChild(foot);
      listEl.appendChild(article);
    });
    syncSave();
  }

  listEl.addEventListener('click',function(e){
    var b=e.target.closest('.save');
    if(b)toggleShelf(b.dataset.t);
  });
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
  drawShelf();

  // 5. 시장 데이터 그래프
  var views=DATA.views;
  function renderChart(key){
    var v=views[key],box=$('bars');
    box.textContent='';
    $('chartT').textContent=v.t;
    $('chartN').textContent=v.n;
    $('srcLink').href=v.src;
    v.rows.forEach(function(r){
      var row=el('div',{class:'wbar'});
      var lbl=el('span',{class:'wbar-label'},r[0]);
      var track=el('div',{class:'wbar-track'});
      var fill=el('div',{class:'wbar-fill'});
      fill.style.width=(r[1]/v.max*100)+'%';
      track.appendChild(fill);
      var val=el('span',{class:'wbar-val'},r[2]);
      row.appendChild(lbl);
      row.appendChild(track);
      row.appendChild(val);
      box.appendChild(row);
    });
    box.setAttribute('aria-label',v.t+': '+v.rows.map(function(r){return r[0]+' '+r[2]}).join(', '));
  }
  $('view').addEventListener('change',function(){renderChart(this.value)});
  renderChart('sales');

  // 6. CSV 다운로드
  $('csvBtn').addEventListener('click',function(){
    var csv='\ufeff'+DATA.csv.map(function(r){return r.join(',')}).join('\n')+'\n';
    var a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    a.download=T.csvFile;
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  // 7. 간이 계산기 2종
  function num(id){var v=parseFloat($(id).value);return isFinite(v)?v:NaN}
  function fmt(x){return x.toLocaleString(T.locale,{maximumFractionDigits:1})}
  function setOut(node,parts){
    node.textContent='';
    parts.forEach(function(p){
      if(p.b)node.appendChild(el('b',null,p.b));
      else node.appendChild(document.createTextNode(p));
    });
  }
  function calcHp(){
    var q=num('hq'),c=num('hc');
    if(!(q>=0)||!(c>0)){
      setOut($('ho'),[T.hpErr]);
      return;
    }
    setOut($('ho'),T.hpOut(fmt(q/c),fmt(q-q/c)));
  }
  function calcMv(){
    var b=num('mb'),a=num('ma'),e=num('me');
    if(!(b>0)||!(a>=0)){
      setOut($('mo'),[T.mvErr]);
      return;
    }
    var s=b-a;
    var parts=T.mvOut(fmt(s),fmt(s/b*100));
    if(e>0)parts.push(T.mvCarbon(fmt(s*e)));
    if(s<0)parts.push(T.mvNeg);
    setOut($('mo'),parts);
  }
  ['hq','hc'].forEach(function(id){$(id).addEventListener('input',calcHp)});
  ['mb','ma','me'].forEach(function(id){$(id).addEventListener('input',calcMv)});
  calcHp();
  calcMv();

  // 뉴스레터 폼 기본 제출 방지
  var nlForm=$('nlForm');
  if(nlForm)nlForm.addEventListener('submit',function(e){e.preventDefault()});
})();
