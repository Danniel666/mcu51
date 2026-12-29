function exam(){
 main.innerHTML=titleBar('模拟考试','六个专题均衡抽题，单选和填空自动评分。编程与简答可在题库中单独练习。')+
 `<div class="quizlayout"><section class="panel sheet"><h2>限时自测</h2>
 ${S.exam?`<p>上次考试仍在计时，剩余 <b id="time"></b></p>${btn('go:test','继续考试','primary')}`:
 `<p>每题等分，满分 100。交卷前可以修改答案，时间结束后自动交卷。</p>
 <div class="examchoices">${[12,24,36].map((n,i)=>btn('testsize:'+n,'<b>'+n+' 题</b><span>'+[10,20,30][i]+' 分钟</span>','white '+(i===1?'selected':''))).join('')}</div>
 ${btn('teststart',icon('play',15,true)+'开始考试','primary big')}`}
 </section><aside class="panel palette"><h3>最近成绩</h3>${S.scores.length?S.scores.map(x=>`<p>${x.date}　${x.num} 题　<b>${x.score} 分</b></p>`).join(''):'<p>交卷后在这里查看成绩。</p>'}${S.result?.until?btn('go:result','查看最近试卷','white'):''}</aside></div>`;tick()
}
function tick(){
 if(!S.exam)return;
 let left=Math.ceil((S.exam.until-Date.now())/1000);
 if(left<=0){finish(true);return}
 if($('#time'))$('#time').textContent=[Math.floor(left/60),left%60].map(x=>String(x).padStart(2,'0')).join(':')
}
function finish(test){
 let r=test?S.exam:S.run;if(!r)return;
 if(test){
  for(let id of r.ids){
   let a=r.answers[id]??={value:''};
   a.ok=S.history[id]=grade(bank[id],a.value)
  }
  S.scores.unshift({date:new Date().toLocaleDateString(),num:r.ids.length,score:pct(Object.values(r.answers).filter(x=>x.ok).length,r.ids.length)});
  S.scores=S.scores.slice(0,6);S.exam=null;S.result=r
 }else{S.run=null;S.review=r}
 save();go(test?'result':'review')
}
function result(){
 let r=page==='result'?S.result:S.review, test=!!r.until;
 let correct=r.ids.filter(id=>r.answers[id]?.ok).length,missed=r.ids.filter(id=>r.answers[id]?.ok===false),remain=r.ids.filter(id=>r.answers[id]?.ok===undefined);
 main.innerHTML=`<section class="panel summary"><div>${tag(r.name)}<h1>${test?pct(correct,r.ids.length)+' 分':'练习结果'}</h1>
 <p>答对 ${correct} 题　待巩固 ${missed.length} 题${remain.length?'　未完成 '+remain.length+' 题':''}</p></div>
 <div class="actions">${btn('go:home','回到首页','white')}${missed.length?btn('retry','重练错题','primary'):''}${remain.length?btn('remaining','练习剩余题目','primary'):''}</div></section><h2>答案回顾</h2>
 ${r.ids.map((id,i)=>{let q=bank[id],a=r.answers[id]||{};return `<details class="panel" ${a.ok===false?'open':''}><summary><span class="${a.ok?'good':'bad'}">${a.ok?'正确':a.ok===false?'待巩固':'未完成'}</span>　${i+1}. ${esc(q.q)}</summary>${codebox(q.code)}<p>你的答案　${esc(a.value||'未填写')}</p>${solution(q,a)}<p>${q.ref}</p></details>`}).join('')}`
}
const tips=[
 [
 ['画图先检查五项','画出 AT89S51、VCC 与 GND、晶振、复位，再把 EA 接到高电平以使用片内程序存储器。晶振跨 XTAL1、XTAL2，两个负载电容另一端接地。RST 采用上电高电平复位，振荡器运行后至少保持两个机器周期。'],
 ['12 MHz 与 12T','机器周期 = 12 ÷ 晶振频率。12 MHz 时为 1 μs。课件的 124 次空循环来自实验校准，换晶振或编译设置都可能改变延时。',bank[12].key],
 ['C51 易错点','unsigned char 的范围为 0～255，unsigned int 的范围为 0～65535。把 500 传给 8 位无符号形参会截断。函数定义在调用点之后时，先写原型并加分号。']
 ],
 [
 ['低电平点亮','电源经过限流电阻和 LED 到端口，端口拉低形成通路。全亮 00H，全灭 FFH。P0 当普通 I/O 使用时是开漏口，需要输出稳定高电平时应外接上拉。'],
 ['三种流水灯写法','顺序赋值、循环移位、数组查表。单灯顺序为 FE FD FB F7 EF DF BF 7F。注意 _crol_ 把最高位送回最低位，普通左移则在低位补 0。','#include <reg51.h>\n#include <intrins.h>\n'+bank[26].key],
 ['从两边向中间','每个字节保持两个对称的 0。检查循环上限，8 个元素最大下标为 7。',bank[27].key]
 ],
 [
 ['独立按键','准双向口输入前先写 1。按下接地时读 0。先检测，再延时复查，处理一次后等待释放并消抖。',bank[40].key],
 ['共阳与共阴段码','位序为 dp g f e d c b a，从最高位写到最低位。共阳低有效，共阴高有效，同一数字段码按位取反。共阳 0～9 的段码如下。','unsigned char code seg[]={\n  0xC0,0xF9,0xA4,0xB0,0x99,\n  0x92,0x82,0xF8,0x80,0x90\n};'],
 ['动态扫描','先关位选，再送段码，最后开当前位，短暂保持后切到下一位。以下按 P2 高有效位选、P0 共阳段码举例，P0 配上拉与合适的驱动。','for(i=0;i<8;i++){\n  P2=0; P0=seg[i+1];\n  P2=1<<i; Delayms(1);\n}']
 ],
 [
 ['五个中断号','经典 8051 的 Keil C51 服务函数用 void，无形参。中断号按 INT0、T0、INT1、T1、串口从 0 到 4 排列。','中断源     编号    允许    优先级\nINT0        0     EX0     PX0\nT0          1     ET0     PT0\nINT1        2     EX1     PX1\nT1          3     ET1     PT1\n串口        4     ES      PS'],
 ['外部中断','P3.2 为 INT0，P3.3 为 INT1。ITx=0 低电平触发，ITx=1 下降沿触发。IE 控制允许，IP 控制优先级，TCON 含触发方式位。','IT0=1; EX0=1; EA=1;\nvoid press(void) interrupt 0 {\n  flag=1;\n}'],
 ['同名的 EA','接线图中 EA 是外部访问控制引脚。C51 中 EA=1 打开的是 IE 寄存器的总中断允许位。长任务尽量移出中断服务函数。']
 ],
 [
 ['定时器方式 1','TMOD 高四位配置 T1，低四位配置 T0。每组从高到低为 GATE、C/T、M1、M0。无门控时 T0 方式 1 定时取 01H，T1 方式 1 定时取 10H，T1 方式 1 计数取 50H。'],
 ['初值怎么算','12T 内核计数次数 = 定时时间（μs）× 晶振频率（MHz）÷ 12。方式 1 初值 = 65536 − 次数。高字节用整除 256，低字节用取余 256。','12 MHz / 12T        TH    TL\n  0.5 ms            FE    0C\n    5 ms            EC    78\n   10 ms            D8    F0\n   20 ms            B1    E0\n   40 ms            63    C0\n   50 ms            3C    B0'],
 ['查询法与中断法','基础册第 4 节步骤中的 TRx、TFx 写反了。TRx 控制启停，TFx 表示溢出。查询法要软件清 TFx。经典 51 进入对应定时器中断时硬件清标志。方式 1 两种写法都要重装初值。',bank[68].key]
 ],
 [
 ['先画真值表','裁判题把 K2、K1、K0 排成三位。主裁判 K0 必须为 0，K1 和 K2 至少一个为 0，故允许 000、010、100。故障题先区分高有效与低有效。',bank[82].key],
 ['拆解长定时','75 次/分对应周期 800 ms，翻转间隔 400 ms。12 MHz、12T 时，取 40 ms 为一拍，累计 10 拍后翻转，计数清零。','void timer0(void) interrupt 1 {\n  TH0=0x63; TL0=0xC0;\n  if(++times==10){\n    times=0; P1=~P1;\n  }\n}'],
 ['程序阅读顺序','核对端口和有效电平，再看 TMOD、允许位、启动位、初值和中断号，最后跟踪循环边界。综合 5.1.13 的函数名写着 T0Init，实际操作的却是 T1。']
 ]
];
const drawings=[
 [4,'讲解 P5 · 最小系统和 LED','在纸上补画图中隐藏的 VCC 和 GND。找到时钟、复位、EA 三处连接，再追踪 P1.0 到 LED0 的电流路径。'],
 [6,'讲解 P19 · 按键计数','右侧按键闭合时，P3.0 被拉低。左侧 8 只灯由 P1 输出低电平点亮。'],
 [9,'讲解 P27 · 双键加减计数','P2.0 和 P2.1 分别接两个按键。数码管公共端接电源，段选低有效。仿真图省略的各段限流电阻在实际接线时要补上。'],
 [20,'讲解 P61 · 独立键盘中断','从右向左看，八路信号经过与非门再反相后送入 P3.2。任意一键按下都能使 INT0 变低。'],
 [17,'讲解 P50 · 报警模拟','P3.2 接按键，P3.6 控制发声，P1 控制指示灯，P2 输出段码。可用定时器中断产生周期节拍。'],
 [21,'讲解 P63 · 八位动态显示','P0 负责段选，P2 经驱动管控制位选。该图只展示显示部分，画完整系统时还要补上最小系统。']
];
function drawing(d){
 return '<section class="panel note"><h3>'+d[1]+'</h3><p>'+d[2]+'</p>'+btn('zoom:'+d[0],'<img alt="'+d[1]+'" src="image'+d[0]+'.png">','circuit','放大电路图')+'<p>课件仿真图 · 点击放大</p></section>'
}
function notes(){
 main.innerHTML=titleBar('考点速查','按专题查公式、接线要点和 C51 代码片段。')+
 `<div class="tabs">${topics.map(([t],i)=>btn('tab:'+i,t,i===tab?'primary':'white')).join('')}</div>
 <div class="quizlayout"><div>${tips[tab].map(([t,p,c])=>`<section class="panel note"><h3>${t}</h3><p>${p}</p>${codebox(c)}</section>`).join('')}${drawing(drawings[tab])}</div>
 <aside><section class="panel palette"><h3>配套练习</h3><p>${topics[tab][0]}</p>${btn('ch:'+tab,'练习本专题','primary full')}${S.run?btn('go:run','返回上次练习','white full'):''}</section>
 <section class="panel note"><h3>资料说明</h3><p>题目按习题册 1、讲解课件和习题册 2 截图改编。综合题答案为推导参考，代码片段默认按 Keil C51、经典 12T 条件编写。</p>
 <p><a target="_blank" rel="noopener" href="https://ww1.microchip.com/downloads/en/DeviceDoc/doc2487.pdf">AT89S51 数据手册</a>　<a target="_blank" rel="noopener" href="https://www.keil.com/appnotes/files/apnt_103.pdf">Keil 中断编号表</a></p></section></aside></div>`
}


