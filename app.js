const key='mcu51.review.1';
const S={history:{},stars:[],date:'2026-12-31',dark:false,run:null,exam:null,scores:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem(key)))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(S))}catch{toast('浏览器未允许保存，本次进度仅在当前页面有效')}}
const done=q=>q.id in S.history, wrong=q=>S.history[q.id]===false, star=q=>S.stars.includes(q.id);
const pct=(n,d)=>d?Math.round(n/d*100):0;
const navs=[['home','复习首页'],['book','题库练习'],['exam','模拟考试'],['wrong','错题本'],['cards','考点速查']];
function dateLabel(){
 let d=new Date(),days=Math.round((Date.parse(S.date)-Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/86400000);
 return days>0?'距考试 <strong>'+days+'</strong> 天':days===0?'今天考试':'设置考试日期'
}
let page='',args=[],filter={ch:'',type:'',state:'',q:''},tab=0;
function topbar(){
 document.documentElement.classList.toggle('dark',S.dark);
 $('#top').innerHTML=`<a class="brand" href="#home">${logo}芯片自习室</a>
 <nav>${navs.map(([id,t])=>`<a href="#${id}" class="${(page===id||page==='run'&&id==='book'||['test','result'].includes(page)&&id==='exam'||page==='stars'&&id==='wrong')?'on':''}">${icon(id,18)}${t}</a>`).join('')}</nav>
 <div class="headtools">${btn('date',icon('calendar',17)+dateLabel(),'date','修改考试日期')}${btn('dark',icon(S.dark?'sun':'moon',21),'square',S.dark?'浅色模式':'深色模式')}</div>`
}
function go(id){if(location.hash==='#'+id)render();else location.hash=id}
function render(){
 if(modal.open)modal.close();
 [page,...args]=(location.hash.slice(1)||'home').split('/');
 topbar();
 if(page==='home')home();
 else if(['book','wrong','stars'].includes(page)){filter={ch:'',type:'',state:'',q:''};library()}
 else if(page==='exam')exam();
 else if(page==='test'||page==='run'){if(active())question();else return go(page==='test'?'exam':'home')}
 else if(page==='result'&&S.result||page==='review'&&S.review)result();
 else if(page==='cards')notes();
 else return go('home');
 window.scrollTo(0,0)
}
function home(){
 let n=bank.filter(done).length,w=bank.filter(wrong).length,p=pct(n,bank.length);
 main.innerHTML=`<section class="hero">
 <div class="intro"><span class="kicker">${icon('bolt',16,true)}考前冲刺</span>
 <h1>单片机原理<span>及应用<svg viewBox="0 0 150 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 11 Q68 -2 146 7 Q109 5 58 12" fill="none" stroke="#ff9552" stroke-width="5" stroke-linecap="round"/></svg></span></h1>
 <p><span>51 单片机  ·  </span>6 个核心专题  ·  ${bank.length} 道练习题</p>
 <div class="actions">${btn('begin',icon('play',16,true)+(S.run?'继续练习':'开始练习'),'primary big')+btn('random',icon('shuffle',19)+'随机 10 题','white big')}</div></div>
 <img class="heroart" src="chip.svg" alt="拿着铅笔的 8051 芯片小助手"></section>
 <div class="dashboard"><section><div class="row sect"><h2>${icon('layers',23)}专题练习</h2>${btn('go:book','全部题库'+icon('grid',16),'softlink')}</div>
 <div class="topicgrid">${topics.map(([t,sub,ic,color],i)=>{
 let items=bank.filter(q=>q.ch===i),a=items.filter(done).length;
 return btn('ch:'+i,`<div class="topicmain"><span class="tile ${color}">${icon(ic,27)}</span><div><h3>${t}</h3><p>${sub}</p></div></div>
 <div class="progress"><div class="bar"><i style="width:${pct(a,items.length)}%"></i></div><span><b>${a}</b> / ${items.length} 题</span></div>`,'topic panel')
 }).join('')}</div></section>
 <aside><section class="panel stats">
 <div class="row"><h2>${icon('chart',22)}学习进度</h2>${btn('settings',icon('more',20),'square','学习记录设置')}</div>
 <div class="numbers"><div class="ring" style="--pct:${p}%"><div><b>${p}<small>%</small></b><span>完成率</span></div></div>
 <div class="metric"><div>已练习<b>${n}<em> / ${bank.length}</em></b></div><div>正确率<b>${n?pct(n-w,n)+'%':'—'}</b></div><div>待巩固<b>${w} 题</b></div></div></div>
 <div class="shortcuts">${btn('go:wrong',icon('wrong',18)+'错题本 <b>'+w+'</b>')+btn('go:stars',icon('star',18)+'我的收藏 <b>'+S.stars.length+'</b>')}</div>
 </section><section class="panel utilities"><h2>${icon('tools',21)}复习工具</h2>
 ${[['calc','定时器初值计算器','calc','blue'],['led','LED 流水灯模拟器','bulb','gold'],['seg','数码管段码速查','grid','mint']].map(([id,t,ic,c])=>btn(id,`<span class="tile ${c}">${icon(ic,19)}</span>${t}<span class="open">打开</span>`,'tool')).join('')}</section></aside></div>`
}
const types=['单选题','填空题','简答题','编程题'];
function select(k,items,init){
 return `<select aria-label="${init}" data-filter="${k}"><option value="">${init}</option>${items.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select>`
}
function filtered(){
 return bank.filter(q=>(page==='wrong'?wrong(q):page==='stars'?star(q):true)&&(filter.ch===''||q.ch==filter.ch)&&(filter.type===''||q.type===types[filter.type])&&(filter.state===''||(filter.state==='0'?!done(q):done(q)))&&[q.q,q.ref,q.code,topics[q.ch][0]].join(' ').toLowerCase().includes(filter.q.toLowerCase().trim()))
}
function library(){
 let t=page==='wrong'?'错题本':page==='stars'?'我的收藏':'题库练习';
 main.innerHTML=titleBar(t,page==='wrong'?'重练答对后，题目会自动移出错题本。':page==='stars'?'点亮星标的题目会保存在这里。':'根据基础习题册、配套讲解及综合复习截图改编。')+
 `<div class="panel filters"><label>${icon('search',19)}<input type="search" placeholder="搜题目、题号或知识点" aria-label="搜索题目"></label>${select('ch',topics.map(t=>t[0]),'全部专题')}${select('type',types,'全部题型')}${page==='wrong'?'':select('state',['未练习','已练习'],'练习状态')}</div><section id="items"></section>`;
 $('.filters input').oninput=e=>{filter.q=e.target.value;list()};
 document.querySelectorAll('.filters select').forEach(el=>el.onchange=()=>{filter[el.dataset.filter]=el.value;list()});
 list()
}
function favorite(q){return btn('star:'+q.id,icon('star',21,star(q)),'square fav '+(star(q)?'active':''),star(q)?'取消收藏':'收藏此题')}
function list(){
 const arr=filtered();
 $('#items').innerHTML=`<div class="row listhead"><b>共 ${arr.length} 道题</b>${arr.length?btn('filtered',icon('play',14,true)+(page==='wrong'?'错题重练':'练习当前题目'),'primary'):''}</div>`+(arr.length?`<div class="panel rows">${arr.map(q=>`<article>${btn('one:'+q.id,`<div>${tag(q.type)} ${topics[q.ch][0]}　${q.ref}</div><p>${esc(q.q)}</p>`,'itemtext')}<span class="status ${wrong(q)?'bad':''}">${wrong(q)?'待巩固':done(q)?'已答对':'未练习'}</span>${favorite(q)}</article>`).join('')}</div>`:
 `<div class="empty panel">${icon(page==='stars'?'star':'book',40)}<h3>${page==='wrong'&&!bank.some(wrong)?'还没有待巩固的错题':page==='stars'&&!bank.some(star)?'还没有收藏题目':'没有符合条件的题目'}</h3>${btn('go:book','浏览全部题库','primary')}</div>`)
}
function shuffle(arr){
 let x=arr.slice();for(let i=x.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x
}
function start(arr,name,pos=0,test=false,mins=0){
 let run={ids:arr.map(q=>q.id),name,pos,answers:{},until:test?Date.now()+mins*60000:0};
 if(test)S.exam=run;else S.run=run;
 save();go(test?'test':'run')
}
function practice(arr,name,i){
 if(i===undefined)i=Math.max(0,arr.findIndex(q=>!done(q)));
 if(S.run&&S.run.name===name&&S.run.ids.join()===arr.map(q=>q.id).join()&&S.run.ids[i]===S.run.ids[S.run.pos])return go('run');
 start(arr,name,i)
}
function active(){return page==='test'?S.exam:S.run}
function current(){let r=active();return bank[r.ids[r.pos]]}
function answer(){let q=current();return active().answers[q.id]??={value:''}}
function manual(q){return ['简答题','编程题'].includes(q.type)}
function grade(q,value){
 if(q.choices)return q.key===value;
 let x=value.trim().normalize('NFKC').toUpperCase().replace(/\s/g,'');
 if(q.key.startsWith('0x'))return /^(0X)?[A-F0-9]+H?$/.test(x)&&parseInt(x.replace(/H$/,''),16)===Number(q.key);
 return /^(?:\d+\.?\d*|\.\d+)$/.test(x)&&Number(x)===Number(q.key)
}
function solution(q,a){
 return `<div class="solution ${a.ok===false?'miss':''}"><h3>${a.ok===undefined?'参考答案':a.ok?'回答正确':'需要巩固'}</h3>${manual(q)?codebox(q.key):'<b>正确答案　'+esc(q.key)+'</b>'}<p>${esc(q.why)}</p></div>`
}
function question(){
 let r=active(),q=current(),a=answer(),test=page==='test',locked=a.shown, end=r.pos===r.ids.length-1;
 let count=Object.values(r.answers).filter(x=>test?x.value.trim():x.ok!==undefined).length;
 main.innerHTML=`<div class="row quiztop">${btn('go:'+(test?'exam':'home'),'保存并退出','softlink')}<b>${r.name}</b>${test?'<b id="time"></b>':btn('go:cards','考点速查','softlink')}</div>
 <div class="quizlayout"><section class="panel sheet">
 <div class="row"><div class="meta">${tag(q.type)} ${q.ref}</div>${favorite(q)}</div>
 <h2>${r.pos+1}. ${esc(q.q)}</h2>${codebox(q.code)}
 ${q.choices?`<div class="choices">${q.choices.map((v,j)=>btn('pick:'+j,`<i>${'ABCD'[j]}</i><span>${esc(v)}</span>`,'option '+(locked?v===q.key?'right':a.value===v?'no':'':a.value===v?'picked':''))).join('')}</div>`:
 manual(q)?`<textarea id="answer" aria-label="写下你的答案" placeholder="在这里默写，或在纸上作答后核对参考答案…" ${locked?'readonly':''}>${esc(a.value)}</textarea>`:
 `<input id="answer" aria-label="填写答案" autocomplete="off" placeholder="${q.key.startsWith('0x')?'请输入十六进制数，如 0xFF 或 FFH':'填写数字，无需单位'}" value="${esc(a.value)}" ${locked?'readonly':''}>`}
 ${locked?solution(q,a):''}
 <div class="row controls"><div>${r.pos?btn('prev','上一题','white'):''}</div><div class="actions">
 ${test?btn(end?'submit':'next',end?'提交试卷':'下一题','primary'):
 locked?(a.ok===undefined?btn('rate:0','还不熟','white')+btn('rate:1','已掌握','primary'):btn('next',end?'查看结果':'下一题','primary')):
 (manual(q)?btn('check','核对参考答案','primary'):btn('reveal','查看答案','softlink')+btn('check','提交答案','primary'))}
 </div></div></section>
 <aside class="panel palette"><div class="row"><h3>答题卡</h3><span>${count} / ${r.ids.length}</span></div><div class="squares">
 ${r.ids.map((id,i)=>{let x=r.answers[id];return btn('jump:'+i,i+1,(i===r.pos?'cur ':'')+(test?x?.value?'filled':'':x?.ok===false?'no':x?.ok?'right':''))}).join('')}</div>
 <p>${test?'交卷后统一评分，倒计时在退出后继续。':'绿色为已答对，红色为待巩固。'+(manual(q)?'本题请核对后自评。':'直接看答案会记入错题本。')}</p>
 ${btn(test?'submit':'finish',test?'提前交卷':'结束本次练习','white full')}</aside></div>`;
 let f=$('#answer');if(f){f.oninput=()=>{a.value=f.value;save()};f.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!manual(q)&&!locked&&!test)check()}}
 save();tick()
}
function check(reveal=false){
 let q=current(),a=answer();
 if(!manual(q)&&!reveal&&!a.value.trim())return toast('请先作答');
 a.shown=true;
 if(!manual(q))a.ok=S.history[q.id]=!reveal&&grade(q,a.value);
 question();if(innerWidth<760)$('.solution').scrollIntoView({block:'nearest'})
}


