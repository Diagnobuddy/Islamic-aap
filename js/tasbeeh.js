let tasbeehCount=parseInt(localStorage.getItem('tasbeehCount')||'0');
let tasbeehTarget=parseInt(localStorage.getItem('tasbeehTarget')||'33');
let tasbeehTotal=parseInt(localStorage.getItem('tasbeehTotal')||'0');
function incrementTasbeeh(){
tasbeehCount++;tasbeehTotal++;
localStorage.setItem('tasbeehCount',tasbeehCount);
localStorage.setItem('tasbeehTotal',tasbeehTotal);
if(navigator.vibrate)navigator.vibrate(30);
updateTasbeehDisplay();
}
function resetTasbeeh(){
askConfirm('Reset count?','The current count goes back to 0. Your total stays.','Reset',()=>{
tasbeehCount=0;localStorage.setItem('tasbeehCount',0);
updateTasbeehDisplay();
});
}
function setTasbeehTarget(n){
tasbeehTarget=n;tasbeehCount=0;
localStorage.setItem('tasbeehTarget',n);
localStorage.setItem('tasbeehCount',0);
renderTasbeeh();
}
function updateTasbeehDisplay(){
const c=document.getElementById('tasbeeh-count');
const t=document.getElementById('tasbeeh-total');
const g=document.getElementById('tasbeeh-target');
if(c)c.textContent=tasbeehCount;
if(t)t.textContent=tasbeehTotal;
if(g)g.textContent=tasbeehTarget;
paintBeads();
}
// 33 beads fill up as the count moves towards the target
function paintBeads(){
const done=tasbeehCount===0?0:((tasbeehCount-1)%tasbeehTarget+1)/tasbeehTarget;
document.querySelectorAll('.bead').forEach((b,i)=>b.classList.toggle('on',i<Math.floor(done*33+1e-9)));
}
function renderTasbeeh(){
const beads=Array.from({length:33},(_,i)=>{const a=(i+.5)/33*2*Math.PI-Math.PI/2;return `<circle class="bead" cx="${(150+134*Math.cos(a)).toFixed(1)}" cy="${(150+134*Math.sin(a)).toFixed(1)}" r="10.500"/>`;}).join('');
document.getElementById('tasbeeh').innerHTML=`
<div class="card">
<button class="tasbeeh-circle" onclick="incrementTasbeeh()" aria-label="Count one">
<svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="134" fill="none" stroke="var(--accent)" stroke-width="1.500"/>${beads}</svg>
<span class="orb"><span class="tasbeeh-count" id="tasbeeh-count">${tasbeehCount}</span><span class="tasbeeh-label">Tap to count</span></span>
</button>
<div class="tasbeeh-controls">
${[33,66,99,100].map(n=>`<button class="maslak-btn ${n===tasbeehTarget?'active':''}" onclick="setTasbeehTarget(${n})">${n}</button>`).join('')}
<button class="icon-btn" onclick="resetTasbeeh()" aria-label="Reset count">${icon('refresh',20)}</button>
</div>
</div>
<div class="card stats">
<div><strong id="tasbeeh-total">${tasbeehTotal}</strong><span class="muted">Total count</span></div>
<div><strong id="tasbeeh-target">${tasbeehTarget}</strong><span class="muted">Current target</span></div>
</div>`;
paintBeads();
}
function initTasbeeh(){renderTasbeeh();}
