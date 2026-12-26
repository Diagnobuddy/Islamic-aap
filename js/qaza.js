const PRAYERS=['fajr','dhuhr','asr','maghrib','isha','witr'];
const PRAYER_NAMES={fajr:'Fajr',dhuhr:'Dhuhr',asr:'Asr',maghrib:'Maghrib',isha:'Isha',witr:'Witr'};
function getQazaData(){const s=localStorage.getItem('qazaData');return s?JSON.parse(s):null;}
function saveQazaData(d){localStorage.setItem('qazaData',JSON.stringify(d));}
function calculateQaza(){
const age=parseInt(document.getElementById('qaza-age').value)||0;
const balighAge=parseInt(document.getElementById('qaza-baligh').value)||12;
const yearsRegular=parseInt(document.getElementById('qaza-regular').value)||0;
if(age<=0){notify('Please enter valid age');return;}
if(age<=balighAge){notify('Age should be greater than Baligh age');return;}
const totalYears=Math.max(0,age-balighAge-yearsRegular);
const totalDays=totalYears*365;
const data={age,balighAge,yearsRegular,totalYears,totalDays,prayers:{}};
PRAYERS.forEach(p=>{data.prayers[p]=totalDays;});
saveQazaData(data);renderQaza();
}
function tickQaza(p){
const data=getQazaData();if(!data)return;
if(data.prayers[p]>0){data.prayers[p]--;saveQazaData(data);
if(navigator.vibrate)navigator.vibrate(30);renderQaza();}
}
function resetQaza(){
askConfirm('Reset all Qaza data?','All your counts will be deleted. This cannot be undone.','Reset',()=>{localStorage.removeItem('qazaData');renderQaza();});
}
function renderQaza(){
const data=getQazaData(),el=document.getElementById('qaza');
if(!data){
el.innerHTML=`
<div class="card">
<h3 class="card-title">${icon('qaza')} Qaza calculator</h3>
<p class="muted">Enter your details to work out your pending Qaza namaz.</p>
<label class="input-label" for="qaza-age">Current age (years)</label><input type="number" inputmode="numeric" class="input-field" id="qaza-age" placeholder="e.g. 25" min="1">
<label class="input-label" for="qaza-baligh">Age at which you became Baligh</label><input type="number" inputmode="numeric" class="input-field" id="qaza-baligh" value="12" min="1">
<label class="input-label" for="qaza-regular">Years you prayed regularly</label><input type="number" inputmode="numeric" class="input-field" id="qaza-regular" value="0" min="0">
<button class="primary-btn" style="margin-top:20px" onclick="calculateQaza()">Calculate Qaza</button>
</div>`;return;
}
el.innerHTML=`
<div class="card stats">
<div><strong>${data.totalYears}</strong><span class="muted">Years</span></div>
<div><strong>${data.totalDays.toLocaleString('en-IN')}</strong><span class="muted">Days</span></div>
</div>
<div class="card">
<h3 class="card-title">${icon('mat')} Pending Qaza namaz</h3>
${PRAYERS.map(p=>`<div class="qaza-item">${icon(p)}<span class="namaz-name">${PRAYER_NAMES[p]}</span><span class="qaza-count">${data.prayers[p].toLocaleString('en-IN')}</span>
<button class="qaza-tick-btn" onclick="tickQaza('${p}')" aria-label="One ${PRAYER_NAMES[p]} prayed" ${data.prayers[p]<=0?'disabled':''}>${icon('check')}</button></div>`).join('')}
</div>
<button class="ghost-btn danger" onclick="resetQaza()">Reset all</button>`;
}
function initQaza(){renderQaza();}
