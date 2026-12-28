(function(){
  var MONTHS=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  var WD=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
  var DIM=[31,29,31,30,31,30,31,31,30,31,30,31];
  var ARD="٠١٢٣٤٥٦٧٨٩";
  function ar(n){return String(n).replace(/[0-9]/g,function(d){return ARD[+d];});}
  function pad(n){return (n<10?"0":"")+n;}
  function key(m,d){return pad(m)+"-"+pad(d);}
  function haptic(){try{if(navigator.vibrate)navigator.vibrate(8);}catch(e){}}
  function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}

  var BY={}, COUNT={}, SCR={};
  EVENTS.forEach(function(e){ (BY[e.d]=BY[e.d]||[]).push(e); COUNT[e.d]=(COUNT[e.d]||0)+1; });
  (typeof SCREEN!=="undefined"?SCREEN:[]).forEach(function(x){ (SCR[x.d]=SCR[x.d]||[]).push(x); });
  Object.keys(SCR).forEach(function(k){ SCR[k].sort(function(a,b){return a.y-b.y;}); });
  Object.keys(BY).forEach(function(k){ BY[k].sort(function(a,b){return b.y-a.y;}); });

  var now=new Date();
  var today={m:now.getMonth()+1,d:now.getDate()};
  var state={view:"today",m:today.m,d:today.d,calMonth:today.m,browseDecade:"all",browseCat:"all",q:""};
  var main=document.getElementById("main");
  var installEvt=null;

  function nextDay(m,d){ d++; if(d>DIM[m-1]){d=1;m++;if(m>12)m=1;} return {m:m,d:d}; }
  function prevDay(m,d){ d--; if(d<1){m--;if(m<1)m=12;d=DIM[m-1];} return {m:m,d:d}; }
  function srcUrl(e){ return e.u || ("https://en.wikipedia.org/wiki/"+encodeURI(e.s)); }

  function eventHTML(e, showDate){
    var c=CATS[e.c]||{name:e.c};
    var dateBit = showDate ? '<span class="cat">'+ar(+e.d.slice(3,5))+' '+MONTHS[+e.d.slice(0,2)-1]+'</span>' : '';
    return '<article class="evt">'+
      '<div class="evt-top"><span class="yr">'+e.y+'</span><span class="cat">'+c.name+'</span>'+dateBit+'</div>'+
      '<h3>'+esc(e.t)+'</h3>'+
      '<p>'+esc(e.x)+'</p>'+
      '<a class="src" href="'+srcUrl(e)+'" target="_blank" rel="noopener">المصدر ↗</a>'+
    '</article>';
  }

  function nearestDays(m,d){
    var all=Object.keys(BY);
    function idx(mm,dd){ var n=0; for(var i=1;i<mm;i++) n+=DIM[i-1]; return n+dd; }
    var t=idx(m,d);
    all.sort(function(a,b){
      var ia=idx(+a.slice(0,2),+a.slice(3,5)), ib=idx(+b.slice(0,2),+b.slice(3,5));
      var da=Math.min(Math.abs(ia-t),366-Math.abs(ia-t)), db=Math.min(Math.abs(ib-t),366-Math.abs(ib-t));
      return da-db;
    });
    return all.slice(0,6).map(function(k){
      return '<a href="#" data-m="'+ +k.slice(0,2)+'" data-d="'+ +k.slice(3,5)+'"><b>'+ar(+k.slice(3,5))+' '+MONTHS[+k.slice(0,2)-1]+'</b> '+ar(COUNT[k])+'</a>';
    }).join("");
  }

  function countWord(n){ return n===1?"حكاية":n===2?"حكايتين":(n>=3&&n<=10?ar(n)+" حكايات":ar(n)+" حكاية"); }
  function viewDay(){
    var k=key(state.m,state.d), evs=BY[k]||[];
    var isToday=(state.m===today.m&&state.d===today.d);
    var wd = isToday ? WD[now.getDay()] : "";
    var years=evs.map(function(e){return e.y;});
    var meta=[];
    if(wd) meta.push(wd);
    meta.push(evs.length ? countWord(evs.length) : "مفيش حكايات مسجّلة");
    if(years.length>1) meta.push("من "+ar(Math.min.apply(null,years))+" لـ"+ar(Math.max.apply(null,years)));
    var html='<div class="wrap">';
    html+='<div class="dayhead"><div class="kick">'+(isToday?"النهاردة في مصر":"في مصر، يوم")+'</div>'+
      '<div class="dline"><span class="dnum">'+ar(state.d)+'</span><span class="dmon">'+MONTHS[state.m-1]+'</span></div>'+
      '<div class="dmeta">'+meta.join(' <i>·</i> ')+'</div></div>';
    html+='<div class="daynav"><button id="prevDay"><span class="arw">›</span> اليوم اللي فات</button>'+'<button id="goToday" style="'+(isToday?"opacity:.45":"")+'">النهاردة</button>'+'<button id="nextDay">اليوم اللي بعده <span class="arw">‹</span></button></div>';
    if(evs.length){
      html+='<p class="lede">اللي حصل في اليوم ده في مصر، من الأحدث للأقدم. كل سطر وراه مصدره.</p>';
      html+='<div>'+evs.map(function(e){return eventHTML(e,false);}).join("")+'</div>';
    }else{
      var hasScr=(SCR[k]||[]).length>0;
      html+='<div class="empty"><b>مفيش حكاية موثقة لليوم ده لسه.</b><span>'+(hasScr?"الأرشيف بيتبني يوم بيوم، ومش بنكتب حكاية مش متأكدين منها. اللي عندنا في اليوم ده هو اللي كان على الشاشة، تحت.":"الأرشيف بيتبني يوم بيوم، ومش بنكتب حكاية مش متأكدين منها. لو اليوم ده مش فاضي في الحقيقة، فهو فاضي في الأرشيف لحد دلوقتي بس.")+'</span></div>';
      html+='<div class="near"><h4>أيام قريبة فيها حكايات</h4><div class="nearlist">'+nearestDays(state.m,state.d)+'</div></div>';
    }
    var scr=SCR[k]||[];
    if(scr.length){
      html+='<div class="screen"><h4 class="sec-h">على الشاشة</h4><p class="scnote">أفلام اتعرضت في اليوم ده في مصر.</p>'+scr.map(function(x){
        return '<div class="sc"><span class="yr">'+x.y+'</span><span class="k">'+(x.k==="song"?"أغنية":"فيلم")+'</span><a href="'+esc(x.u)+'" target="_blank" rel="noopener">'+esc(x.t)+'</a></div>';
      }).join("")+'</div>';
    }
    var fy=[]; evs.forEach(function(e){ if(FX[e.y]!=null && fy.indexOf(e.y)<0) fy.push(e.y); });
    scr.forEach(function(x){ if(FX[x.y]!=null && fy.indexOf(x.y)<0) fy.push(x.y); });
    fy.sort(function(a,b){return b-a;});
    if(fy.length){
      html+='<div class="fx"><h4 class="sec-h">الجنيه في السنين دي</h4><p class="fxnote">سعر الدولار الرسمي بالجنيه، متوسط السنة.</p>'+
        fy.map(function(y){ return '<div class="fxrow"><span class="y">'+y+'</span><span class="v">الدولار = '+FX[y]+' جنيه</span></div>'; }).join('')+
        '<a class="fxsrc" href="https://data.worldbank.org/indicator/PA.NUS.FCRF?locations=EG" target="_blank" rel="noopener">المصدر: البنك الدولي ↗</a></div>';
    }
    html+=installHTML();
    html+='<footer class="foot">نوستاركيف · أرشيف مصري من ١٩٧٠ لحد النهاردة.<br>كل حدث مكتوب هنا له مصدر مفتوح، والأيام الفاضية بتفضل فاضية لحد ما نلاقي حقيقة تستاهل تتكتب.</footer>';
    html+='</div>';
    main.innerHTML=html;
    bindDay();
  }

  function installHTML(){
    if(!installEvt) return "";
    return '<div class="install"><div>ثبّت نوستاركيف على الشاشة، وافتحه من غير نت.</div><button id="doInstall">ثبّت</button></div>';
  }

  function bindDay(){
    var p=document.getElementById("prevDay"), n=document.getElementById("nextDay"), t=document.getElementById("goToday");
    if(p)p.onclick=function(){ haptic(); var x=prevDay(state.m,state.d); state.m=x.m;state.d=x.d; viewDay(); };
    if(n)n.onclick=function(){ haptic(); var x=nextDay(state.m,state.d); state.m=x.m;state.d=x.d; viewDay(); };
    if(t)t.onclick=function(){ haptic(); state.m=today.m; state.d=today.d; viewDay(); };
    var di=document.getElementById("doInstall");
    if(di)di.onclick=function(){ if(installEvt){installEvt.prompt();installEvt=null;} };
    var near=main.querySelectorAll(".nearlist a");
    for(var i=0;i<near.length;i++){ near[i].onclick=function(ev){ ev.preventDefault(); haptic(); state.m=+this.dataset.m; state.d=+this.dataset.d; setTab("today"); viewDay(); }; }
  }

  function viewCal(){
    var m=state.calMonth;
    var html='<div class="wrap"><div style="padding:18px 0 0"><h4 class="sec-h">اختار يوم من السنة</h4></div>';
    html+='<div class="mchips">'+MONTHS.map(function(nm,i){return '<button data-m="'+(i+1)+'" class="'+(i+1===m?"on":"")+'">'+nm+'</button>';}).join("")+'</div>';
    html+='<div class="wd">'+["ح","ن","ث","ر","خ","ج","س"].map(function(x){return '<span>'+x+'</span>';}).join("")+'</div>';
    html+='<div class="grid">';
    var first=new Date(now.getFullYear(),m-1,1).getDay();
    var lead=first;
    for(var i=0;i<lead;i++) html+='<div></div>';
    for(var d=1;d<=DIM[m-1];d++){
      var k=key(m,d), cls="g"+(COUNT[k]?" has":"")+((m===today.m&&d===today.d)?" today":"")+((m===state.m&&d===state.d)?" sel":"");
      html+='<div class="'+cls+'" data-d="'+d+'">'+ar(d)+'</div>';
    }
    html+='</div>';
    html+='<p class="count-note">النقط الحمرا = أيام فيها حكايات موثقة. '+ar(Object.keys(BY).length)+' يوم من ٣٦٦ فيهم حدث واحد على الأقل.</p>';
    html+=coverageHTML();
    html+='</div>';
    main.innerHTML=html;
    var btns=main.querySelectorAll(".mchips button");
    for(var j=0;j<btns.length;j++) btns[j].onclick=function(){ haptic(); state.calMonth=+this.dataset.m; viewCal(); };
    var gs=main.querySelectorAll(".grid .g");
    for(var q=0;q<gs.length;q++) gs[q].onclick=function(){ haptic(); state.m=m; state.d=+this.dataset.d; setTab("today"); viewDay(); };
  }

  function coverageHTML(){
    var counts=MONTHS.map(function(_,i){ var c=0; for(var d=1;d<=DIM[i];d++) c+=(COUNT[key(i+1,d)]||0); return c; });
    var max=Math.max.apply(null,counts)||1;
    return '<div class="cov"><h4 class="sec-h">الغطاء لحد دلوقتي</h4>'+
      counts.map(function(c,i){ return '<div class="covrow"><span class="m">'+MONTHS[i]+'</span><span class="covbar"><i style="width:'+Math.round(c/max*100)+'%"></i></span><span class="n">'+c+'</span></div>'; }).join("")+
      '<p class="count-note">ده مش أرشيف كامل، ده أرشيف بيكبر. الشهور اللي فوق فاضية أكتر من غيرها لأن البحث لسه ما وصلش لحكايات موثقة فيها — مش لأن مفيش حاجة حصلت.</p></div>';
  }

  function viewBrowse(){
    var html='<div class="wrap"><div style="padding:18px 0 0"><h4 class="sec-h">تصفح الأرشيف</h4></div>';
    html+='<div class="chips" id="decChips">'+["all","1970","1980","1990","2000","2010","2020"].map(function(d){
      var label = d==="all"?"كل السنين":d+"s";
      return '<button data-dec="'+d+'" class="'+(state.browseDecade===d?"on":"")+'" style="direction:ltr">'+label+'</button>';
    }).join("")+'</div>';
    html+='<div class="chips" id="catChips">'+[["all","كل الأنواع"]].concat(Object.keys(CATS).map(function(c){return [c,CATS[c].full];})).map(function(p){
      return '<button data-cat="'+p[0]+'" class="'+(state.browseCat===p[0]?"on":"")+'">'+p[1]+'</button>';
    }).join("")+'</div>';
    var list=EVENTS.filter(function(e){
      if(state.browseCat!=="all" && e.c!==state.browseCat) return false;
      if(state.browseDecade!=="all"){ var dec=Math.floor(e.y/10)*10; if(String(dec)!==state.browseDecade) return false; }
      return true;
    }).sort(function(a,b){ return a.d<b.d?-1:a.d>b.d?1:(b.y-a.y); });
    html+='<p class="count-note">'+ar(list.length)+' حدث</p>';
    html+='<div>'+list.map(function(e){return eventHTML(e,true);}).join("")+'</div>';
    html+=coverageHTML();
    html+='</div>';
    main.innerHTML=html;
    var ds=main.querySelectorAll("#decChips button");
    for(var i=0;i<ds.length;i++) ds[i].onclick=function(){ haptic(); state.browseDecade=this.dataset.dec; viewBrowse(); };
    var cs=main.querySelectorAll("#catChips button");
    for(var j=0;j<cs.length;j++) cs[j].onclick=function(){ haptic(); state.browseCat=this.dataset.cat; viewBrowse(); };
  }

  function viewSearch(){
    var q=state.q.trim();
    var res = q ? EVENTS.filter(function(e){
      if(/^\d{4}$/.test(q)) return String(e.y)===q;
      var hay=(e.t+" "+e.x+" "+e.y+" "+(CATS[e.c]?CATS[e.c].full:""));
      return hay.indexOf(q)>-1;
    }) : [];
    var html='<div class="wrap"><div style="padding:18px 0 0">'+
      '<div class="searchbox"><input id="q" type="search" inputmode="search" placeholder="سنة، كلمة، اسم… مثال: 1981 أو السادات" value="'+esc(state.q)+'"></div></div>';
    if(!q){ html+='<p class="count-note">اكتب سنة (١٩٨١) أو كلمة من الحكاية.</p>'; }
    else if(!res.length){ html+='<div class="empty"><b>مفيش نتيجة لـ«'+esc(q)+'».</b><span>جرّب كلمة تانية، أو سنة من ١٩٧٠ لحد ٢٠٢٥.</span></div>'; }
    else { html+='<p class="count-note">'+ar(res.length)+' نتيجة</p><div>'+res.sort(function(a,b){return b.y-a.y;}).map(function(e){return eventHTML(e,true);}).join("")+'</div>'; }
    html+='</div>';
    main.innerHTML=html;
    var inp=document.getElementById("q");
    inp.oninput=function(){ state.q=this.value; var pos=this.selectionStart; viewSearch(); var el=document.getElementById("q"); el.focus(); try{el.setSelectionRange(pos,pos);}catch(e){} };
  }

  function setTab(v){
    var tabs=document.querySelectorAll(".tab");
    for(var i=0;i<tabs.length;i++) tabs[i].classList.toggle("on", tabs[i].dataset.view===v);
    state.view=v;
  }

  function render(){
    if(state.view==="today") viewDay();
    else if(state.view==="cal") viewCal();
    else if(state.view==="browse") viewBrowse();
    else viewSearch();
  }

  var tabs=document.querySelectorAll(".tab");
  for(var i=0;i<tabs.length;i++){
    tabs[i].onclick=function(){ haptic(); setTab(this.dataset.view); render(); window.scrollTo(0,0); };
  }

  var sx=0, sy=0, tracking=false;
  main.addEventListener("touchstart", function(e){ if(state.view!=="today")return; var t=e.touches[0]; sx=t.clientX; sy=t.clientY; tracking=true; }, {passive:true});
  main.addEventListener("touchend", function(e){
    if(!tracking||state.view!=="today")return; tracking=false;
    var t=e.changedTouches[0], dx=t.clientX-sx, dy=t.clientY-sy;
    if(Math.abs(dx)<55||Math.abs(dy)>60)return;
    haptic();
    var x = dx<0 ? nextDay(state.m,state.d) : prevDay(state.m,state.d);
    state.m=x.m; state.d=x.d; viewDay(); window.scrollTo(0,0);
  }, {passive:true});

  window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); installEvt=e; if(state.view==="today") viewDay(); });

  setTab("today");
  render();

  if("serviceWorker" in navigator){
    window.addEventListener("load", function(){ navigator.serviceWorker.register("sw.js").catch(function(){}); });
  }
})();
