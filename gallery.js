let pageNum=0, selected=0
const per=15, milestone=clips.findIndex(c=>c[0]==='m67uXJEXef8')
const views=s=>parseFloat(s.replace(/,/g,''))*(/k/i.test(s)?1000:/m views/i.test(s)?1000000:1)||0
const topClip=clips.reduce((a,b,i)=>views(b[2])>views(clips[a][2])?i:a,0)
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const shortTitle=i=>clips[i][1].split(/\s+#/)[0]||clips[i][1]
const src=i=>'thumbs/'+clips[i][0]+'.jpg'
function roll(){
 return `<div class="roll"><div class="row"><small>Camera roll</small><a target="_blank" rel="noopener" href="https://www.youtube.com/@edens_purr/shorts">@edens_purr →</a></div><div id="frames"></div><div class="row"><button aria-label="Previous page of Shorts" onclick="fillRoll(-1)">←</button><span id="range" aria-live="polite"></span><button aria-label="Next page of Shorts" onclick="fillRoll(1)">→</button></div></div>`
}
function fillRoll(step=0){
 const pages=Math.ceil(clips.length/per)
 pageNum=(pageNum+step+pages)%pages
 const start=pageNum*per,end=Math.min(start+per,clips.length)
 $('#frames').innerHTML=clips.slice(start,end).map((c,j)=>{const i=start+j;return `<button class="frame" style="--delay:${j*28}ms" onclick="preview(${i})" aria-label="Preview ${esc(shortTitle(i))}"><img src="${src(i)}" alt="">${i===milestone?'<b>#100</b>':i===topClip?'<b>★</b>':''}</button>`}).join('')
 $('#range').textContent=(start+1)+'–'+end+' of '+clips.length+' Shorts'
}
const viewer=document.createElement('dialog')
viewer.setAttribute('aria-label','Short preview')
document.body.append(viewer)
function preview(i){
 selected=(i+clips.length)%clips.length
 const c=clips[selected]
 viewer.innerHTML=`<button aria-label="Close preview" class="close" onclick="viewer.close()">×</button><img alt="${esc(shortTitle(selected))}" src="${src(selected)}"><section><small>${selected===milestone?'Public upload #100':selected===topClip?'Most viewed Short':'Eden’s Purr'} · ${esc(c[2])}</small><h2>${esc(shortTitle(selected))}</h2><div class="row"><button aria-label="Previous Short" onclick="preview(selected-1)">←</button><a target="_blank" rel="noopener" href="https://www.youtube.com/shorts/${c[0]}">Watch on YouTube →</a><button aria-label="Next Short" onclick="preview(selected+1)">→</button></div></section>`
 if(!viewer.open)viewer.showModal()
 viewer.querySelector('.close').focus({preventScroll:true})
}
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
viewer.onkeydown=e=>{e.stopPropagation();if(e.key==='ArrowRight')preview(selected+1);if(e.key==='ArrowLeft')preview(selected-1)}
let startTouch
document.addEventListener('touchstart',e=>{startTouch=e.target.closest('#frames,dialog[aria-label="Short preview"]')?e.touches[0]:null},{passive:true})
document.addEventListener('touchend',e=>{if(!startTouch)return;const dx=startTouch.clientX-e.changedTouches[0].clientX,dy=startTouch.clientY-e.changedTouches[0].clientY;startTouch=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4){viewer.open?preview(selected+Math.sign(dx)):($('#frames')&&fillRoll(Math.sign(dx)))}},{passive:true})
