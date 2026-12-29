const icons={
 home:'M3 10L12 3L21 10V20Q21 21 20 21H15V14H9V21H4Q3 21 3 20Z',
 book:'M12 6Q6 2 2 5V19Q6 16 12 20Q18 16 22 19V5Q18 2 12 6V20',
 exam:'M8 5H5V22H19V5H16M9 3H15V7H9ZM8 12H16M8 16H13',
 wrong:'M5 3H20V21H5Q2 19 5 17H20M5 3V17M10 8L14 12M14 8L10 12',
 cards:'M4 4H20V16H4ZM8 20H16M10 16V20M14 16V20M8 9H15M8 12H13',
 calendar:'M4 5H20Q21 5 21 7V20Q21 21 20 21H4Q3 21 3 19V6ZM3 10H21M8 3V7M16 3V7M8 14H10M14 14H16M8 17H10',
 moon:'M20.9 14Q17 22 9 20A9 9 0 0 1 10 3Q6 14 20.9 14Z',
 sun:'M17 12A5 5 0 1 1 7 12A5 5 0 0 1 17 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5',
 bolt:'M14 2L4 14H11L10 22L20 9H13Z',
 play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
 shuffle:'M3 6H5C12 6 12 18 18 18H21M18 15L21 18L18 21M3 18H5Q7 18 9 15M14 9Q16 6 18 6H21M18 3L21 6L18 9',
 grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 layers:'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',
 list:'M8 5H21M8 12H21M8 19H21M3 5H4M3 12H4M3 19H4',
 chart:'M4 20V13H7V20ZM11 20V4H14V20ZM18 20V9H21V20Z',
 cpu:'M5 5H19V19H5ZM9 9H15V15H9ZM8 2V5M12 2V5M16 2V5M8 19V22M12 19V22M16 19V22M2 8H5M2 12H5M2 16H5M19 8H22M19 12H22M19 16H22',
 bulb:'M9 17C9 14 5 13 5 9A7 7 0 1 1 19 9C19 13 15 14 15 17ZM10 21H14M12 17V12L10 10M12 12L14 10',
 keyboard:'M2 5H22V19H2ZM6 9H6.2M10 9H10.2M14 9H14.2M18 9H18.2M6 12H6.2M10 12H10.2M14 12H14.2M18 12H18.2M8 15H16',
 timer:'M20 14A8 8 0 1 1 4 14A8 8 0 1 1 20 14M10 2H14M12 2V5M18 8L20 6M12 14L15 10',
 blocks:'M12 2L21 7V17L12 22L3 17V7ZM3 7L12 12L21 7M12 12V22M7.5 4.5L16.5 9.5',
 star:'M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z',
 tools:'M15 3A6 6 0 0 0 9 11L3 17Q0 21 6 22L14 15A6 6 0 0 0 21 8L17 11L13 7L16 3Z',
 calc:'M5 2H19V22H5ZM8 6H16V9H8ZM9 13H9.1M15 13H15.1M9 17H9.1M15 17H15.1',
 code:'M7 7L2 12L7 17M17 7L22 12L17 17M14 4L10 20',
 check:'M4 12L10 18L21 6',close:'M5 5L19 19M19 5L5 19',
 search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',
 flag:'M5 22V3Q9 1 13 3Q17 5 21 3V14Q17 16 13 14Q9 12 5 14',
 target:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 save:'M5 3H19V21L12 16L5 21Z',more:'M5 12h.5M12 12h.5M19 12h.5',
 edit:'M4 16L16 4Q18 2 20 4Q22 6 20 8L8 20L3 21ZM14 6L18 10',
 heart:'M12 21L3 12Q-1 6 5 4Q9 2 12 7Q15 2 19 4Q25 6 21 12Z'
};
function icon(name,size=20,fill=false){
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="'+(name==='more'?3:1.9)+'" stroke-linecap="round" stroke-linejoin="round" fill="'+(fill?'currentColor':'none')+'"><path d="'+icons[name]+'"/></svg>'
}
const logo='<svg viewBox="0 0 42 42" width="41" height="41" fill="none" stroke="#192439" stroke-width="3" stroke-linecap="round"><path d="M13 3V39M21 3V39M29 3V39M3 13H39M3 21H39M3 29H39"/><rect x="6" y="6" width="30" height="30" rx="7" fill="#ffda5a"/><path d="M15 16V19M27 16V19M16 25Q21 31 26 25"/></svg>';
const $=s=>document.querySelector(s), main=$('#main'), modal=$('#modal');
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function btn(action,label,cl='',title=''){
 return '<button type="button" class="'+cl+'" data-act="'+action+'" '+(title?'title="'+title+'" aria-label="'+title+'"':'')+'>'+label+'</button>'
}
function titleBar(t,txt=''){return '<div class="titlebar"><div><h1>'+t+'</h1>'+(txt?'<p>'+txt+'</p>':'')+'</div></div>'}
function tag(t){return '<span class="tag">'+t+'</span>'}
function codebox(t){return t?'<pre><code>'+esc(t)+'</code></pre>':''}
function pop(t,html){
 modal.innerHTML='<div class="row"><h2>'+t+'</h2>'+btn('close',icon('close'),'square','关闭')+'</div>'+html;
 if(!modal.open)modal.showModal()
}
let toastTimer;
function toast(t){
 $('#toast').textContent=t;$('#toast').className='show';clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>$('#toast').className='',2400)
}
