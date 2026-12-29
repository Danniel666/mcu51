let ledValue=254,segVal=63,interval;
function hex(v,n=2){return '0x'+v.toString(16).toUpperCase().padStart(n,'0')}
function calc(){
 pop('定时器初值计算器',`<p>经典 12T · 方式 1 · 忽略软件重装耗时</p>
 <label>晶振频率（MHz）<input id="mhz" type="number" step="any" value="12"></label>
 <label>单次定时（ms）<input id="ms" type="number" step="any" value="10"></label>
 <div id="output"></div>`)
 function update(){
  let f=Number($('#mhz').value),t=Number($('#ms').value),x=t*f*1000/12,n=Math.round(x),v=65536-n;
  $('#output').innerHTML=!(n>=1&&isFinite(x)&&t>0&&f>0)?'<p>请填写正数，定时至少一个计数周期。</p>':
  x>65536+1e-8?`<p>单次最多 ${+(65536*12/f/1000).toFixed(6)} ms。建议分为 ${Math.ceil(x/65536)} 次，每次约 ${+(t/Math.ceil(x/65536)).toFixed(6)} ms，再用软件累计。</p>`:
  `<p>计数次数 = ${t} × 1000 × ${f} ÷ 12 ≈ ${+x.toFixed(5)}<br>初值 = 65536 − ${n} = ${v}（${hex(v,4)}）</p>${codebox('TH0 = '+hex(v>>8)+'; TL0 = '+hex(v&255)+';')}<p>实际单次定时约 ${+(n*12/f/1000).toFixed(7)} ms。${Math.abs(n-x)>1e-7?'已按最近整数取整。':''}</p>`
 }
 $('#mhz').oninput=$('#ms').oninput=update;update()
}
function led(){
 pop('LED 流水灯模拟器',`<p>低电平点亮。点击灯珠可单独切换各位。</p><div id="lights"></div>
 <div class="actions">${btn('rot:l','循环左移','white')+btn('rot:r','循环右移','white')+btn('auto','自动播放','primary')+btn('resetled','复位','white')}</div>`);lights()
}
function lights(){
 $('#lights').innerHTML='<div class="leds">'+Array.from({length:8},(_,i)=>btn('bit:'+(7-i),`<i class="${ledValue&(128>>i)?'':'lit'}"></i>P1.${7-i}`)).join('')+'</div>'+codebox('P1 = '+hex(ledValue)+';   // '+ledValue.toString(2).padStart(8,'0'))
}
function rotate(dir){ledValue=(dir==='l'?ledValue<<1|ledValue>>7:ledValue>>1|ledValue<<7)&255;lights()}
function segment(){
 pop('数码管段码速查',`<p>位序为 dp g f e d c b a。点数字或段名，观察段码变化。</p>
 <div id="display"></div>`);drawSeg()
}
function drawSeg(){
 let bars=['M25 14H77','M86 22V71','M86 89V138','M25 146H77','M16 89V138','M16 22V71','M25 80H77','M106 146h1'];
 $('#display').innerHTML=`<div class="segments"><svg viewBox="0 0 120 160" width="120" height="155">${bars.map((p,i)=>`<path d="${p}" stroke="${segVal&(1<<i)?'#ff725a':'#334055'}" stroke-width="11" stroke-linecap="round"/>`).join('')}</svg><div>${['a','b','c','d','e','f','g','dp'].map((t,i)=>btn('bar:'+i,t,segVal&(1<<i)?'lit':'')).join('')}</div></div>
 <div class="actions" style="gap:5px;justify-content:center">${Array.from({length:10},(_,i)=>btn('digit:'+i,i,'square')).join('')}</div>
 ${codebox('共阳  '+hex(255-segVal)+'   '+(255-segVal).toString(2).padStart(8,'0')+'\n共阴  '+hex(segVal)+'   '+segVal.toString(2).padStart(8,'0'))}`
}
modal.addEventListener('close',()=>{clearInterval(interval);interval=null});
modal.addEventListener('click',e=>{if(e.target===modal){let rect=modal.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)modal.close()}});
document.addEventListener('click',e=>{
 let el=e.target.closest('button[data-act]');if(!el)return;
 let [cmd,arg]=el.dataset.act.split(':'),i=Number(arg),r=active();
 switch(cmd){
 case 'close':modal.close();break;
 case 'dark':S.dark=!S.dark;topbar();save();break;
 case 'date':pop('考试倒计时',`<label>考试日期<input type="date" id="examdate" value="${esc(S.date)}"></label>${btn('setdate','保存日期','primary full')}`);break;
 case 'setdate':if(!$('#examdate').value)return $('#examdate').focus();S.date=$('#examdate').value;save();topbar();modal.close();break;
 case 'settings':pop('学习记录',`<p>练习进度、收藏和考试成绩保存在当前浏览器。本地版与在线版分别记录。正确率按每道题最近一次结果计算。</p>${btn('clearask','清空学习记录','white full bad')}`);break;
 case 'clearask':pop('确认清空学习记录？','<p>将删除本浏览器中的练习、考试、错题和收藏，无法恢复。</p><div class="actions">'+btn('close','取消','white')+btn('clear','确认清空','primary')+'</div>');break;
 case 'clear':Object.assign(S,{stars:[],history:{},scores:[],run:null,exam:null,result:null,review:null});save();render();break;
 case 'go':go(arg);break;
 case 'begin':if(S.run)go('run');else{let q=bank.find(q=>!done(q));if(q)practice(bank.filter(x=>x.ch===q.ch),topics[q.ch][0]);else start(shuffle(bank).slice(0,10),'随机练习')}break;
 case 'ch':practice(bank.filter(q=>q.ch===i),topics[i][0]);break;
 case 'random':start(shuffle(bank).slice(0,10),'随机练习');break;
 case 'filtered':start(filtered(),page==='wrong'?'错题重练':page==='stars'?'收藏练习':'题库练习');break;
 case 'one':{let arr=filtered();start(arr,'题库练习',arr.findIndex(q=>q.id===i));break}
 case 'star':S.stars=star(bank[i])?S.stars.filter(x=>x!==i):[...S.stars,i];save();if(page==='stars')list();else el.outerHTML=favorite(bank[i]);break;
 case 'pick':if(!answer().shown){answer().value=current().choices[i];question()}break;
 case 'check':check();break;
 case 'reveal':check(true);break;
 case 'rate':S.history[current().id]=answer().ok=!!i;question();break;
 case 'next':if(r.pos===r.ids.length-1){if(r.ids.some(id=>r.answers[id]?.ok===undefined)){r.pos=r.ids.findIndex(id=>r.answers[id]?.ok===undefined);question();window.scrollTo(0,0)}else finish(false)}else{r.pos++;question();window.scrollTo(0,0)}break;
 case 'prev':case 'jump':r.pos=cmd==='jump'?i:r.pos-1;question();window.scrollTo(0,0);break;
 case 'submit':case 'finish':{
  let test=cmd==='submit',n=r.ids.filter(id=>test?!r.answers[id]?.value?.trim():r.answers[id]?.ok===undefined).length;
  pop(test?'确认交卷？':'结束本次练习？',`<p>${n?'还有 '+n+' 题未完成。':''}${test?'交卷后无法修改，未作答的题目计入错题。':'未完成的题目不计入正确率。'}</p><div class="actions">${btn('close','继续答题','white')+btn(test?'finishnow:test':'finishnow:run','确认','primary')}</div>`);break}
 case 'finishnow':finish(arg==='test');break;
 case 'testsize':$('.examchoices .selected').classList.remove('selected');el.classList.add('selected');break;
 case 'teststart':{
  let size=Number($('.examchoices .selected').dataset.act.split(':')[1]);
  start(shuffle(topics.flatMap((_,j)=>shuffle(bank.filter(q=>q.ch===j&&!manual(q))).slice(0,size/6))),'模拟考试',0,true,size*5/6);break}
 case 'retry':case 'remaining':{
  let prev=page==='result'?S.result:S.review;start(prev.ids.filter(id=>prev.answers[id]?.ok===(cmd==='retry'?false:undefined)).map(id=>bank[id]),cmd==='retry'?'错题重练':'剩余练习');break}
 case 'tab':tab=i;notes();break;
 case 'calc':calc();break; case 'zoom':{let d=drawings.find(x=>x[0]===i);pop(d[1],'<div class=zoom><img alt=电路图 src=image'+i+'.png></div>');break}
 case 'seg':segment();break;
 case 'digit':segVal=[63,6,91,79,102,109,125,7,127,111][i];drawSeg();break;
 case 'bar':segVal^=1<<i;drawSeg();break;
 case 'led':led();break;
 case 'bit':ledValue^=1<<i;lights();break;
 case 'rot':rotate(arg);break;
 case 'auto':if(interval){clearInterval(interval);interval=null;el.textContent='自动播放'}else{interval=setInterval(()=>rotate('l'),450);el.textContent='暂停播放'}break;
 case 'resetled':ledValue=254;if(interval)$('#modal [data-act=auto]').click();lights();break
 }
});
window.addEventListener('hashchange',render);
setInterval(tick,1000);
render();

