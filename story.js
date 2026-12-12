const $=s=>document.querySelector(s),stage=$('main'),titles=['Casting','YouTube','Can You Beat the Algorithm?','Wick & Whiskers','Credits'],pieces=['Interlock Gold Cuff','Gold Bloom','Blue Beads'],dirs=['Adam','Eve'],roles=['The Thinker','The Troublemaker'];
let scene=0,dir=0,piece=0;
document.body.style.setProperty('--burst','polygon('+Array.from({length:40},(_,i)=>[Math.cos(i*Math.PI/20),Math.sin(i*Math.PI/20)].map(x=>50+x*(i%2?43:50)+'%').join(' ')).join(',')+')')
const poster=`<div class="poster">${dirs.map((d,i)=>`<button class="shot ${i?'second':''}" data-name="${d}" aria-label="Choose ${d} as director" onclick="choose(${i})"><span class="pic"><img src="cats.png" alt="${i?'Calico':'Fluffy gray'} cat"></span><span class="role">${roles[i]}</span></button>`).join('')}<span class="stamp">20<br>26</span><svg class="crown" viewBox="0 0 120 92"><path d="M20 80 6 26 44 54 61 7 77 54 113 27 97 80Q58 71 20 80Z" fill="#ffc74c" stroke="#241e1b" stroke-linejoin="round" stroke-width="5"/></svg></div>`;
function choose(i){dir=i;show(1)}
let rounds=[],answers=[]
const candidates=(()=>{
 const counts=clips.map(c=>views(c[2]))
 return [[3,9],[2,2.9],[1.45,1.9],[1.15,1.35],[1.001,1.06]].map(([lo,hi])=>{
  const pool=[]
  counts.forEach((x,i)=>counts.forEach((y,j)=>{
   if(clips[i][0]!==clips[j][0]&&y>=300&&x/y>=lo&&x/y<=hi&&(lo>1.01||x<1000))pool.push([i,j])
  }))
  return pool
 })
})()
function deal(){
 const pairs=[],used=new Set()
 function selectPair(k){
  if(k===5)return true
  const pool=candidates[k],start=Math.floor(Math.random()*pool.length)
  for(let j=0;j<pool.length;j++){
   const pair=pool[(start+j)%pool.length],ids=pair.map(i=>clips[i][0])
   if(ids.some(id=>used.has(id)))continue
   ids.forEach(id=>used.add(id));pairs.push(Math.random()<.5?[...pair]:[...pair].reverse())
   if(selectPair(k+1))return true
   pairs.pop();ids.forEach(id=>used.delete(id))
  }
  return false
 }
 if(!selectPair(0))throw Error('Missing distinct Shorts')
 rounds=pairs;answers=[]
}
function score(){return answers.filter(a=>a.correct).length}
function rank(){return ['Cat nap','Kitten scout','Talent scout','Trend spotter','Viral visionary','Algorithm ace'][score()]}
function result(){return answers.length===5?rank()+' · '+score()+'/5':answers.length?score()+' correct in '+answers.length+' played':'Not played'}
function quiz(){
 const r=answers.length, pair=rounds[r]
 if(!pair)return `<div class="finish"><small>Final score</small><strong>${score()}/5</strong><h2>${rank()}</h2><p>${score()===5?'Five perfect picks. The cats are offering you a directing job.':score()>=3?'You spotted the crowd favorites. The cats approve.':'Even the cats can’t predict what people will watch.'}</p><button class="go" onclick="show(3)">Style the credits</button><button class="under" onclick="deal();show(2)">Play again</button></div>`
 return `<div class="duel"><div class="row"><small>Round ${r+1} / 5</small><div class="pips" aria-hidden="true">${rounds.map((_,i)=>'<i class="'+(answers[i]?(answers[i].correct?'yes':'no'):i===r?'now':'')+'"></i>').join('')}</div><small id="points" aria-live="polite">Score ${score()}/5</small></div><div class="match">${pair.map((i,j)=>`<button class="card" onclick="pickShort(${j},${r})" aria-label="Pick ${j?'B':'A'}: ${esc(shortTitle(i))}"><img src="${src(i)}" alt=""><b>${j?'B':'A'}</b><span class="pick-count">${j?'Pick B':'Pick A'}</span></button>`).join('')}<div class="vs" aria-hidden="true">vs</div></div><div id="verdict" aria-live="polite">Which Short got more views?</div></div>`
}
function pickShort(j,expected){
 const r=answers.length,pair=rounds[r],cards=[...document.querySelectorAll('.card')]
 if(scene!==2||r!==expected||!pair||!cards.length||cards[0].disabled)return
 const win=Number(views(clips[pair[1]][2])>views(clips[pair[0]][2])),correct=j===win
 answers.push({correct});$('#points').textContent='Score '+score()+'/5'
 $('.pips .now').className=correct?'yes':'no'
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 cards.forEach((card,k)=>{
  card.disabled=true;card.classList.add('turned');if(k===win)card.classList.add('winner')
  card.querySelector('b').textContent=(k?'B':'A')+(j===k?' · Your pick':'')
  const out=card.querySelector('.pick-count'),v=clips[pair[k]][2],start=performance.now()
  card.setAttribute('aria-label',(k?'B':'A')+' · '+v+(k===win?' · Winner':'')+(j===k?' · Your pick':''))
  function count(t){let f=Math.min(1,(t-start)/700);out.textContent=reduce||f>=1?v:Math.floor(views(v)*f).toLocaleString('en-US')+' views';if(!reduce&&f<1)requestAnimationFrame(count)}
  count(start)
 })
 $('#verdict').innerHTML=`<strong>${correct?'You got it!':'Nice try!'} ${win?'B':'A'} won.</strong><button class="go" onclick="show(2)">${r===4?'See results':'Next round'}</button>`
 $('#next').textContent=r===4?'See results':'Next round →';$('#verdict button').focus({preventScroll:true})
 if(correct&&!reduce)for(let k=0;k<44;k++){
  const bit=document.createElement('i');bit.className='confetti';bit.style.background=['#f0ad22','#c53623','#4f9e83','#ac88d6'][k%4];$('.duel').append(bit)
  bit.animate([{transform:'translate(0,0)'},{transform:'translate('+(-200+400*Math.random())+'px,-180px) rotate(220deg)',offset:.4},{transform:'translate('+(-290+580*Math.random())+'px,260px) rotate(550deg)',opacity:0}],{duration:850+Math.random()*500}).onfinish=()=>bit.remove()
 }
}
deal()
function rotate(i){piece=(piece+i+3)%3;$('#product').src=[1,7,8][piece]+'.jpg';$('#product').alt=pieces[piece];$('#piece').textContent=pieces[piece]}
function show(n,reset=true){
 const old=$('#pass')?.src;if(old?.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(old),60000)
 scene=n;let label,title,copy,action,art;
 if(n===0){label='An interactive short by Akif Khan';title='The cats get<br><em>final cut.</em>';copy='I uploaded '+stats.uploads+' videos about my cats in 2026. For this rewind, I’m letting them direct.';action='<div class="pick">Tap a cat to pick your director</div><button class="under" onclick="choose(Math.floor(Math.random()*2))">Surprise me</button>';art=poster}
 if(n===1){label='Eden’s Purr · YouTube';title=stats.uploads+' uploads.<br><em>Two bosses.</em>';copy='In October, 310 people had subscribed. By '+stats.date.replace(', 2026','')+', Adam and Eve had '+stats.uploads+' videos and…';art=roll();action=`<div class="growth" role="img" aria-label="${stats.subscribers} subscribers"><b id="subs" aria-hidden="true">310</b><div>subscribers<div class="trail" aria-hidden="true">${Array.from({length:7},()=>'<svg viewBox="0 0 32 32"><ellipse cx="16" cy="22" rx="10" ry="8"/><ellipse cx="5" cy="13" rx="3.5" ry="5"/><ellipse cx="12" cy="6" rx="3.5" ry="5"/><ellipse cx="21" cy="6" rx="3.5" ry="5"/><ellipse cx="28" cy="13" rx="3.5" ry="5"/></svg>').join('')}</div></div></div><div class="specials"><button onclick="preview(milestone)">Upload #100</button><button onclick="preview(topClip)">Most viewed Short</button></div><p class="sub"><b>${dirs[dir]}’s note</b> &nbsp; “${dir?'I know which one won. I’m not telling.':'Look closely. The obvious pick doesn’t always win.'}”</p>`+go('Play the prediction game')}
 if(n===2){label='Eden’s Purr · Prediction game';title='Can you beat<br><em>the algorithm?</em>';copy=answers.length===5?'Five rounds, ten Shorts. Here’s how well you read the crowd.':'Pick the more popular Short in each pair. The view counts get closer every round.';action='<div class="asof">YouTube view counts as displayed on '+stats.date+(stats.rounded?' · rounded where shown':'')+'</div>';art=quiz()}
 if(n===3){label='December · Wick & Whiskers Co.';title='An eye for<br><em>little things.</em>';copy='I built a website for my bracelets and unscented candles. I kept changing how each piece came into view. Now you get to style the credits.';art=`<div class="case"><img id="product" src="${[1,7,8][piece]}.jpg" alt="${pieces[piece]}"><div class="row"><button aria-label="Previous bracelet" onclick="rotate(-1)">‹</button><b id="piece" aria-live="polite">${pieces[piece]}</b><button aria-label="Next bracelet" onclick="rotate(1)">›</button></div></div>`;action=go('Choose this bracelet')}
 if(n===4){label='Closing credits · 2026';title='Adam, Eve<br><em>&amp; me.</em>';copy="Somewhere between "+stats.uploads+" uploads, "+stats.subscribers+" subscribers and countless hours of editing, I realized something.</p><p>The numbers will keep changing. But someday, these little videos will be memories I can never recreate.</p><p><strong>And that's why I'll keep hitting record. ❤️</strong></p><button class=\"letter-open\" aria-haspopup=\"dialog\" onclick=\"openLetter()\"><svg aria-hidden=\"true\" viewBox=\"0 0 48 34\"><rect x=\"1\" y=\"1\" width=\"46\" height=\"32\" rx=\"3\" fill=\"#ffc74c\"/><path d=\"M2 3 24 20 46 3M2 32 18 16M46 32 30 16\" fill=\"none\"/><circle cx=\"24\" cy=\"19\" r=\"6\" fill=\"#c53623\"/></svg>One last note</button>";art='<img id="pass" width="1080" height="1920" alt="Cinema ticket">';action='<div class="ticketTools"><a class="go" id="savePass" aria-disabled="true">Preparing ticket…</a><span id="ticketStatus" role="status"></span><button class="under" onclick="restart()">Make another cut</button><small>Instagram Story · 1080 × 1920 · PNG</small><div class="byline">Created by Akif · Directed by Adam &amp; Eve · Built with ChatGPT.</div></div>'}
 stage.className=n===4?'other credits':n===2?'other game':n?'other':'';stage.innerHTML=`<section><div class="label">${label}</div><h1>${title}</h1><p>${copy}${n===4?'':'</p>'}${action}</section>${art}`;
 if(n===1){fillRoll();subscriberRise()} if(n===4)ticketArt();
 $('#prev').disabled=!n;$('#next').textContent=n===4?'Replay ↻':n===2&&answers.length<5?'Skip game':'Next →';$('.dots').innerHTML=titles.map((t,i)=>`<button aria-label="${t}" title="${t}" ${i===n?'aria-current="step"':''} class="${i===n?'on':i<n?'done':''}" onclick="show(${i})"></button>`).join('');
 if(reset){window.scrollTo(0,0);stage.focus({preventScroll:true});if(!matchMedia('(prefers-reduced-motion: reduce)').matches)stage.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:340})}
}
function go(t){return '<button class="go" onclick="show(scene+1)">'+t+'</button>'}
function restart(){lastCut="";pageNum=0;deal();piece=dir=0;show(0)}
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const photo=new Image()
photo.src='cats.png'
let serial='',lastCut=''
function subscriberRise(){
 const num=$('#subs'),track=$('.trail');let celebrated=false
 if(reduceMotion()){num.textContent=stats.subscribers;track.classList.add('full');return}
 let start
 function tick(t){
  if(!num.isConnected)return
  start??=t
  const f=Math.min(1,(t-start)/2450),value=310+Math.floor((stats.subscribers-310)*(1-(1-f)**1.5))
  const threshold=!celebrated&&value>=500
  num.firstChild.nodeValue=threshold?500:value
  track.querySelectorAll('svg').forEach((s,i)=>s.style.opacity=f>(i+1)/8?1:.14)
  if(f<1||threshold)requestAnimationFrame(tick);
  if(value<500||celebrated)return;celebrated=true;
  for(let k=0;k<42;k++){
   let b=document.createElement('i');b.className='confetti';b.style.background=['#e4a222','#c53623','#319c7b','#9975d7'][k%4];num.append(b)
   b.animate([{transform:'translate(0,0)'},{transform:'translate('+(-165+330*Math.random())+'px,-125px) rotate(240deg)',offset:.42},{transform:'translate('+(-195+390*Math.random())+'px,155px) rotate(580deg)',opacity:0}],{duration:950+Math.random()*550}).onfinish=()=>b.remove()
  }
 }
 requestAnimationFrame(tick)
}
function ticketArt(){
 const c=document.createElement('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d'),key=[dir,piece,result()].join('|')
 if(key!==lastCut){serial='26-'+Array.from(crypto.getRandomValues(new Uint32Array(2)),n=>String(n%1000000).padStart(6,'0')).join('-');lastCut=key}
 const ink='#261d19',red='#b63220',paper='#fff4dc',gold='#ffca51',bg=dir?'#92301f':'#413060'
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function circle(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 function line(s,y,size,font='Georgia',color=ink,x=540,width=850){g.fillStyle=color;g.textAlign='center';g.font=(font==='italic'?'italic bold '+size+'px Georgia':'bold '+size+'px '+font);g.fillText(s,x,y,width)}
 rect(0,0,1080,1920,bg)
 for(let x=0;x<1080;x+=60){rect(x+10,48,34,48,paper);rect(x+10,1824,34,48,paper)}
 rect(66,155,948,1610,paper);rect(66,1160,948,605,gold)
 for(let x=80;x<1000;x+=32)rect(x,1158,16,5,ink)
 for(let x of [66,1014])circle(x,1160,38,bg)
 line('EDEN’S PURR    /    2026    /    ADMIT ONE',270,33,'monospace')
 line('The cats get',408,140);line('final cut.',536,150,'italic',red)
 circle(540,819,253,ink);circle(540,819,245,dir?'#ffc656':'#c9bbec')
 function portrait(){
  g.save();g.beginPath();g.arc(540,819,244,0,Math.PI*2);g.clip()
  if(dir)g.drawImage(photo,640,550,614,650,294,570,493,522)
  else g.drawImage(photo,0,0,655,666,285,569,512,520)
  g.restore()
 }
 if(!photo.complete){photo.addEventListener('load',()=>{if(scene===4)ticketArt()},{once:true});photo.addEventListener('error',()=>{if(scene===4)ticketArt()},{once:true});return}
 if(photo.naturalWidth)portrait();else line(dirs[dir],840,72)
 line('Directed by '+dirs[dir],1126,60,'italic')
 line('PREDICTION GAME',1245,30,'monospace')
 line(answers.length===5?rank():answers.length?'In the running':'Audience member',1350,91)
 line(answers.length===5?score()+' / 5 correct':result(),1420,49,'Arial',red)
 line('Wardrobe  /  '+pieces[piece],1500,37,'Arial')
 let bits=serial.split('').map(x=>x.charCodeAt(0))
 for(let x=170,i=0;x<910;i++){let w=3+(bits[i%bits.length]*i)%14;rect(x,1540,w,69,ink);x+=w+4+i%6}
 line('NO. '+serial,1662,33,'monospace')
 $('#pass').setAttribute('alt','Ticket '+serial+' directed by '+dirs[dir]+'. '+result()+'. '+pieces[piece])
 const link=$('#savePass')
 link.download='Edens-Purr-'+dirs[dir]+'-'+serial+'.png'
 const pass=$('#pass')
 const ready=url=>{
  if(!pass.isConnected){if(url.startsWith('blob:'))URL.revokeObjectURL(url);return}
  pass.src=url;link.href=url;link.textContent='Save my ticket';link.removeAttribute('aria-disabled')
  link.addEventListener('click',()=>{$('#ticketStatus').textContent='You can also press and hold the ticket to save it.'})
 }
 c.toBlob(blob=>ready(blob?URL.createObjectURL(blob):c.toDataURL('image/png')),'image/png')
}
function opening(){
 const intro=document.createElement('dialog')
 intro.id='intro';intro.setAttribute('aria-label','Cinematic opening')
 intro.innerHTML='<div class="leader" aria-hidden="true"><b>3</b><b>2</b><b>1</b></div><div class="intertitle"><small>Akif Khan &nbsp; / &nbsp; 2026</small><p>In 2026, I thought I was making videos about my cats.</p><p>Turns out, they were directing my life.</p></div><button>Skip intro →</button>'
 document.body.append(intro);intro.showModal()
 const end=()=>intro.close()
 intro.querySelector('button').onclick=end
 intro.onkeydown=e=>e.stopPropagation()
 const timer=reduceMotion()?null:setTimeout(end,9300)
 intro.onclose=()=>{clearTimeout(timer);intro.remove();stage.focus({preventScroll:true})}
}
function advance(){
 if(scene===2&&$('.turned'))show(2)
 else if(scene===4)restart()
 else show(scene+1)
}
$('#prev').onclick=()=>show(scene-1);$('#next').onclick=advance;document.onkeydown=e=>{if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return;if(e.key==='ArrowRight'&&scene<4)advance();if(e.key==='ArrowLeft'&&scene)show(scene-1)};show(0,false);opening()

function openLetter(){
 const note=document.createElement('dialog')
 note.className='letter'
 note.setAttribute('aria-labelledby','salutation')
 note.innerHTML=`<button class="close" aria-label="Close letter" autofocus>×</button>
 <article><h2 id="salutation">Dear Akif,</h2>
 <p>We thought you were just taking pictures of us.<br>Turns out, you were saving little pieces of our lives.</p>
 <p>See you in 2027.</p><p>With love,<br><em>Adam &amp; Eve</em>
 <svg viewBox="0 0 32 32" aria-label="Paw print" role="img"><ellipse cx="16" cy="22" rx="10" ry="8"/><ellipse cx="5" cy="13" rx="3.5" ry="5"/><ellipse cx="12" cy="6" rx="3.5" ry="5"/><ellipse cx="21" cy="6" rx="3.5" ry="5"/><ellipse cx="28" cy="13" rx="3.5" ry="5"/></svg></p></article>`
 note.onclick=e=>{if(e.target===note||e.target.closest('button'))note.close()}
 note.onclose=()=>note.remove()
 document.body.append(note)
 note.showModal()
}
