'use strict';
/* Static, trusted notebook dataset only; no remote calls or personal data. */
const D=window.ATHAR_DATA, $=id=>document.getElementById(id);
const state={lang:'ar',week:'all',source:'all',version:'A',rank:'rate',axis:'fair',period:'monthly',scale:'shared',alpha:'0.3',opened:false};
const tr=(ar,en)=>state.lang==='ar'?ar:en;
const fmt=(n,d=0)=>Number.isFinite(n)?n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const pct=(n,d)=>d?100*n/d:NaN;
const med=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n?(s[(n-1)>>1]+s[n>>1])/2:NaN};
function stats(rows){return {n:rows.length,c:rows.filter(r=>r.clicked_cta).length,o:rows.filter(r=>r.opened_form).length,m:med(rows.map(r=>r.seconds_on_page))}}
const sourceNames={Search:'البحث',Direct:'مباشر',Social:'التواصل الاجتماعي',Email:'البريد'};
const serviceNames={'Permit Renewal':'تجديد التصريح','Business License':'ترخيص الأعمال','Vehicle Transfer':'نقل المركبة','Fee Payment':'دفع الرسوم','Appointment Booking':'حجز موعد','Certificate Request':'طلب شهادة','Address Update':'تحديث العنوان','Complaint Filing':'تقديم شكوى','Building Permit':'تصريح البناء'};
const name=(s,map)=>tr(map[s]||s,s);
const filtered=()=>D.sessions.filter(r=>(state.week==='all'||r.week===Number(state.week))&&(state.source==='all'||r.traffic_source===state.source));
const groups=rows=>['A','B'].map(v=>stats(rows.filter(r=>r.page_version===v)));
const bar=(label,value,max,cls='',suffix='')=>'<div class="barline"><span>'+label+'</span><div class="track"><div class="fill '+cls+'" style="width:'+Math.max(0,Math.min(100,Number.isFinite(value)&&max?value/max*100:0))+'%"></div></div><span>'+fmt(value,Number.isInteger(value)?0:1)+suffix+'</span></div>';
const title=(s)=>'<div class="bar-label">'+s+'</div>';
function lineChart(series,labels,max,opts={}){
 const w=460,h=opts.small?115:215,l=35,r=13,t=10,b=28,xx=i=>l+i*(w-l-r)/Math.max(1,labels.length-1),yy=v=>h-b-v/max*(h-t-b);
 const grid=[0,.5,1].map(q=>'<line class="gridline" x1="'+l+'" x2="'+(w-r)+'" y1="'+yy(q*max)+'" y2="'+yy(q*max)+'"/><text x="'+(l-5)+'" y="'+(yy(q*max)+4)+'" text-anchor="end">'+fmt(q*max)+'</text>').join('');
 const ticks=labels.map((v,i)=>i===0||i===labels.length-1||labels.length<=6||i===Math.floor(labels.length/2)?'<text x="'+xx(i)+'" y="'+(h-7)+'" text-anchor="middle">'+v+'</text>':'').join('');
 const lines=series.map((s,j)=>{let path='',started=false;const dots=s.values.map((v,i)=>{if(!Number.isFinite(v)){started=false;return ''}path+=(started?' L':' M')+xx(i)+' '+yy(v);started=true;return '<circle cx="'+xx(i)+'" cy="'+yy(v)+'" r="3.5" fill="'+s.color+'"><title>'+s.name+' · '+labels[i]+': '+fmt(v,1)+'</title></circle>'}).join('');return '<path class="line" d="'+path+'" stroke="'+s.color+'" '+(j?'stroke-dasharray="5 4"':'')+'/>'+dots}).join('');
 return '<svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+series.map(s=>s.name+': '+s.values.map(v=>fmt(v,1)).join(', ')).join('; ')+'">'+grid+ticks+lines+'</svg><div class="legend">'+series.map(s=>'<span><i class="dot" style="background:'+s.color+'"></i>'+s.name+'</span>').join('')+'</div>';
}
const green='#00532f',gray='#82918a';
function filterOptions(){const w=$('week'),s=$('source');w.innerHTML='<option value="all">'+tr('كل الأسابيع','All weeks')+'</option>'+[1,2,3,4].map(i=>'<option value="'+i+'">'+tr('الأسبوع ','Week ')+i+'</option>').join('');s.innerHTML='<option value="all">'+tr('كل المصادر','All sources')+'</option>'+Object.keys(sourceNames).map(x=>'<option value="'+x+'">'+name(x,sourceNames)+'</option>').join('');w.value=state.week;s.value=state.source}
function dashboard(){
 const rows=filtered(),[a,b]=groups(rows),gap=pct(a.o,a.n)-pct(b.o,b.n);
 const k=(label,v,sub)=>'<article class="kpi"><small>'+label+'</small><strong>'+v+'</strong><small>'+sub+'</small></article>';
 $('kpis').innerHTML=k(tr('الجلسات','Sessions'),fmt(rows.length),tr('حسب الفلاتر','Filtered'))+k(tr('فتح النموذج','Forms opened'),fmt(a.o+b.o),fmt(pct(a.o+b.o,rows.length),1)+'%')+k(tr('معدل A مقابل B','A vs B'),fmt(pct(a.o,a.n),1)+'% / '+fmt(pct(b.o,b.n),1)+'%',tr('من جميع الجلسات','Of all sessions'))+k(tr('الفرق A − B','Gap A − B'),(gap>0?'+':'')+fmt(gap,1)+' pp',tr('نقطة مئوية','Percentage points'));
 $('funnel').innerHTML=[['n',tr('زيارة الصفحة','Page visit')],['c',tr('ضغط الزر','CTA click')],['o',tr('فتح النموذج','Form opened')]].map(([key,label])=>title(label)+bar('A',a[key],Math.max(a.n,b.n))+bar('B',b[key],Math.max(a.n,b.n),'b')).join('');
 const weeks=state.week==='all'?[1,2,3,4]:[Number(state.week)];
 $('weekly').innerHTML=lineChart(['A','B'].map((v,j)=>({name:v,color:j?gray:green,values:weeks.map(w=>{let s=stats(rows.filter(r=>r.week===w&&r.page_version===v));return pct(s.o,s.n)})})),weeks.map(w=>'W'+w),100);
 $('insight').textContent=tr('قبل الضغط: غادر '+(a.n-a.c)+' من A و'+(b.n-b.c)+' من B. بعد الضغط دون فتح: '+(a.c-a.o)+' مقابل '+(b.c-b.o)+'. هذه أعداد وصفية للمحاكاة.','Before click: '+(a.n-a.c)+' A and '+(b.n-b.c)+' B exits. Click without opening: '+(a.c-a.o)+' vs '+(b.c-b.o)+'. Descriptive simulation counts.');
 const bins=[0,10,20,30,40,60,100,Infinity], counts=['A','B'].map(v=>bins.slice(0,-1).map((lo,i)=>rows.filter(r=>r.page_version===v&&r.seconds_on_page>=lo&&r.seconds_on_page<bins[i+1]).length));
 const max=Math.max(1,...counts.flat());
 $('distribution').innerHTML=title(tr('الوسيط A / B: ','Median A / B: ')+fmt(a.m,1)+' / '+fmt(b.m,1)+' s')+bins.slice(0,-1).map((lo,i)=>title(lo+'–'+(Number.isFinite(bins[i+1])?bins[i+1]:'∞')+' s')+bar('A',counts[0][i],max)+bar('B',counts[1][i],max,'b')).join('');
 let rowsHTML='';for(const v of ['A','B'])for(const src of Object.keys(sourceNames)){const x=stats(rows.filter(r=>r.page_version===v&&r.traffic_source===src)),e=x.n-x.c,ok=x.n>=20&&e>=5;rowsHTML+='<tr><td>'+v+' · '+name(src,sourceNames)+'</td><td>'+x.n+'</td><td>'+e+'</td><td>'+ (ok?fmt(pct(e,x.n),1)+'%':tr('محجوب','Withheld'))+'</td></tr>'}
 $('publication').innerHTML='<table><thead><tr><th>'+tr('المصدر','Source')+'</th><th>n</th><th>'+tr('خروج','Exits')+'</th><th>'+tr('المعدل','Rate')+'</th></tr></thead><tbody>'+rowsHTML+'</tbody></table>';
}
function experiment(){const v=state.version,s=stats(D.sessions.filter(r=>r.page_version===v));$('topCTA').replaceChildren();$('bottomCTA').replaceChildren();const btn=document.createElement('button');btn.className='cta';btn.textContent=tr('ابدأ الخدمة ←','Start service →');btn.addEventListener('click',()=>{state.opened=true;$('mockResult').textContent=tr('✓ تم فتح النموذج التجريبي (دون تسجيل بيانات).','✓ Demo form opened (no data recorded).')});$(v==='A'?'topCTA':'bottomCTA').append(btn);$('mockResult').textContent=state.opened?tr('✓ تم فتح النموذج التجريبي.','✓ Demo form opened.'):'';
 $('expStats').innerHTML='<div class="eyebrow">'+tr('نتائج المحاكاة الكاملة','Full simulation results')+' · '+v+'</div><div class="big">'+fmt(pct(s.o,s.n))+'%</div><p>'+tr('معدل فتح النموذج','Form opening rate')+'</p>'+bar('CTA',pct(s.c,s.n),100,'','%')+bar('Open',pct(s.o,s.n),100,'','%')+title(tr('وسيط زمن البقاء: ','Median time on page: ')+fmt(s.m,1)+' s');
}
function lab(){
 const p=D.portal.map(r=>({...r,rate:pct(r.exits_before_start,r.page_visits)})),key=state.rank==='rate'?'rate':'exits_before_start';p.sort((a,b)=>b[key]-a[key]);const max=key==='rate'?100:p[0][key];
 $('rank').innerHTML=p.map((r,i)=>'<div class="rankrow"><div><span>'+name(r.service,serviceNames)+'</span><b>'+fmt(r[key],key==='rate'?1:0)+(key==='rate'?'%':'')+'</b></div><div class="track"><div class="fill '+(i?'b':'')+'" style="width:'+r[key]/max*100+'%"></div></div></div>').join('');
 $('rankNote').textContent=state.rank==='rate'?tr('تصريح البناء أعلى معدل خروج: 53.4%.','Building Permit has the highest exit rate: 53.4%.'):tr('تجديد التصريح أكبر عدد خروج: 4,120 حالة.','Permit Renewal has the most exits: 4,120.');
 const cut=state.axis==='cut',min=cut?50:0,maxAxis=cut?75:100;
 $('axis').innerHTML='<div class="note">'+min+'–'+maxAxis+'%</div>'+[71,52].map((v,i)=>'<div class="barline"><span>'+['A','B'][i]+'</span><div class="track"><div class="fill '+(i?'b':'')+'" style="width:'+((v-min)/(maxAxis-min)*100)+'%"></div></div><b>'+v+'%</b></div>').join('');
 $('axisNote').textContent=cut?tr('تنبيه: محور مقتطع للتدريب فقط؛ يضخم الفرق بصريًا.','Warning: truncated axis for demonstration only; exaggerates the gap.'):tr('نبدأ من الصفر ونحافظ على المجال الكامل 0–100%.','Start at zero and preserve the 0–100% domain.');
 $('simpson').innerHTML=[[tr('الحاسب','Desktop'),78,80],[tr('الجوال','Mobile'),55,57],[tr('الإجمالي المرجح','Weighted overall'),71.1,63.9]].map(([label,a,b])=>title(label)+bar('2025',a,100,'b','%')+bar('2026',b,100,'','%')).join('');
 const t=D.traffic;let running=0,expected=0;const cumulative=state.period==='cumulative';const actual=t.map(r=>cumulative?(running+=r.sessions):r.sessions),baseline=t.map(r=>cumulative?(expected+=r.baseline):r.baseline);
 $('season').innerHTML=lineChart([{name:tr('المحاكاة','Simulated'),color:green,values:actual},{name:tr('المتوقع','Expected'),color:gray,values:baseline}],t.map(r=>r.date.slice(0,7)),Math.ceil(Math.max(...actual,...baseline)/1000)*1000);
 const m=D.monthly, names=Object.keys(m[0]).filter(k=>k!=='Simulated month'),shared=Math.ceil(Math.max(...m.flatMap(r=>names.map(n=>r[n])))/100)*100;
 $('multiples').innerHTML='<div class="mini">'+names.map(n=>'<div><b>'+name(n,serviceNames)+'</b>'+lineChart([{name:name(n,serviceNames),color:green,values:m.map(r=>r[n])}],m.map(r=>r['Simulated month']),state.scale==='shared'?shared:Math.ceil(Math.max(...m.map(r=>r[n]))/100)*100,{small:true})+'</div>').join('')+'</div>';
 const q=D.quality;$('quality').innerHTML=[[tr('صفوف خام','Raw rows'),q.raw],[tr('تكرار','Duplicates'),q.duplicates],[tr('زمن مفقود','Missing time'),q.missing],[tr('قيم غير منطقية','Invalid values'),q.invalid],[tr('فئات غير متسقة','Inconsistent categories'),q.inconsistent],[tr('جلسات أصلية','Original sessions'),D.sessions.length]].map(([k,v])=>'<div class="qualityrow"><span>'+k+'</span><b>'+v+'</b></div>').join('');
 const pts=D.timing,x=pts.map(r=>r.page_load_seconds),y=pts.map(r=>r.form_open_seconds),avg=a=>a.reduce((s,v)=>s+v,0)/a.length,mx=avg(x),my=avg(y),r=x.reduce((s,v,i)=>s+(v-mx)*(y[i]-my),0)/Math.sqrt(x.reduce((s,v)=>s+(v-mx)**2,0)*y.reduce((s,v)=>s+(v-my)**2,0));
 $('scatter').innerHTML='<div class="eyebrow">Pearson r = '+fmt(r,2)+' · n = '+pts.length+'</div><svg class="chart" viewBox="0 0 460 235" role="img" aria-label="Page load versus form open seconds"><path d="M40 10 V202 H445" stroke="#82918a" fill="none"/>'+[0,1,2,3,4,5].map(v=>'<text x="'+(40+v*80)+'" y="219" text-anchor="middle">'+v+'</text><text x="30" y="'+(202-v*36)+'" text-anchor="end">'+v+'</text>').join('')+pts.map(v=>'<circle cx="'+(40+v.page_load_seconds*80)+'" cy="'+(202-v.form_open_seconds*36)+'" r="4" fill="'+green+'" opacity="'+state.alpha+'"><title>'+v.page_load_seconds+'s / '+v.form_open_seconds+'s</title></circle>').join('')+'<text x="240" y="232" text-anchor="middle">'+tr('تحميل الصفحة (ث)','Page load (s)')+'</text><text x="12" y="100" transform="rotate(-90 12 100)" text-anchor="middle">'+tr('فتح النموذج (ث)','Form open (s)')+'</text></svg>';
}
const learning=[
[['Lab 1','الأسئلة والمقارنة','Questions & comparison','3–11','dashboard'],['Lab 2','فحص جودة البيانات','Data profiling','13–17','lab'],['Labs 3–4','التوزيع والوسيط والتشتت','Distribution, median & spread','19–23','dashboard']],
[['Lab 1','ربط البيانات والارتباط','Joins & correlation','25–29','lab'],['Lab 2','العدد والمعدل وضوابط النشر','Counts, rates & publication','31–36','lab'],['Labs 3–4','الموسمية ومفارقة سيمبسون','Seasonality & Simpson’s paradox','38–42','lab']],
[['Lab 1','قواعد التصور والترتيب','Grammar of graphics & ranking','45–54','lab'],['Lab 2','الرسوم المصغرة والمقاييس','Small multiples & scales','55–62','lab'],['Labs 3–4','سلامة المحاور واللغة والألوان','Chart integrity, language & color','64–70','lab']]];
function evidence(){$('evidenceCards').innerHTML=learning.map((day,i)=>'<article class="panel evidence-day"><div class="eyebrow">DAY 0'+(i+1)+'</div><h3>'+[tr('فهم البيانات','Understand data'),tr('تحليل البيانات','Interpret data'),tr('تصميم القصة','Design the story')][i]+'</h3>'+day.map(([lab,ar,en,cells,anchor])=>'<details><summary>'+lab+' · '+tr(ar,en)+'</summary><p>'+tr('خلايا الدفتر (ترقيم من صفر): ','Notebook cells (zero-based): ')+cells+'</p><a href="#'+anchor+'">'+tr('استعرض التطبيق ←','View application →')+'</a></details>').join('')+'</article>').join('')}
function render(){document.documentElement.lang=state.lang;document.documentElement.dir=state.lang==='ar'?'rtl':'ltr';$('lang').textContent=tr('EN','عربي');document.querySelectorAll('[data-ar]').forEach(e=>e.textContent=e.dataset[state.lang]);filterOptions();dashboard();experiment();lab();evidence()}
$('lang').addEventListener('click',()=>{state.lang=state.lang==='ar'?'en':'ar';render()});
$('week').addEventListener('change',e=>{state.week=e.target.value;dashboard()});$('source').addEventListener('change',e=>{state.source=e.target.value;dashboard()});
$('reset').addEventListener('click',()=>{state.week=state.source='all';filterOptions();dashboard()});
for(const key of ['version','rank','axis','period','scale','alpha'])document.querySelectorAll('[data-'+key+']').forEach(b=>b.addEventListener('click',()=>{state[key]=b.dataset[key];document.querySelectorAll('[data-'+key+']').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));if(key==='version'){state.opened=false;experiment()}else lab()}));
$('download').addEventListener('click',()=>{const fields=Object.keys(D.sessions[0]);const csv=[fields.join(','),...D.sessions.map(r=>fields.map(k=>JSON.stringify(r[k])).join(','))].join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='athar-synthetic-sessions.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
render();
