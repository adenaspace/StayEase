// StayEase front-end prototype: shared localStorage data and complete demo CRUD.
const $=id=>document.getElementById(id), $$=selector=>[...document.querySelectorAll(selector)], read=(k,d)=>{try{return JSON.parse(localStorage.getItem('se2_'+k))??d}catch{return d}}, save=(k,v)=>localStorage.setItem('se2_'+k,JSON.stringify(v));
const rates={'Superior Queen':260,'Superior Twin':280,'Deluxe King':350,'Executive Suite':600};
if($('loginForm'))$('loginForm').addEventListener('submit',e=>{e.preventDefault();if($('username').value.trim()==='admin'&&$('password').value==='12345'){sessionStorage.setItem('stayeaseLoggedIn','true');location.href='dashboard.html'}else $('loginError').textContent='Incorrect username or password.'});
if($('todayDate'))$('todayDate').textContent=new Date().toLocaleDateString('en-MY',{day:'numeric',month:'short',year:'numeric'});
if($('menuToggle'))$('menuToggle').onclick=()=>{$('sidebar').classList.toggle('open');$('sidebarOverlay').classList.toggle('show')};if($('sidebarOverlay'))$('sidebarOverlay').onclick=()=>{$('sidebar').classList.remove('open');$('sidebarOverlay').classList.remove('show')};
const firstNames=['Aisyah','Nurul','Siti','Farah','Aina','Nadia','Amirah','Hana','Irdina','Balqis','Maisarah','Syafiqah','Nurin','Qistina','Dania','Aqilah','Adriana','Sofea','Natasya','Husna','Mardhiah','Izzah','Aleesya','Atikah','Nabilah','Umairah','Zulaikha','Alya','Damia','Puteri','Mariam'];
const lastNames=['Abdullah','Ahmad','Rahman','Ismail','Hassan','Ibrahim'];
const fullNames=firstNames.flatMap(a=>lastNames.map(b=>`${a} ${b}`));
const emailDomains=['gmail.com','outlook.com','yahoo.com','hotmail.com'];
const slug=n=>n.toLowerCase().replace(/[^a-z ]/g,'').trim().replace(/\s+/g,'.');
let guests=read('guests',fullNames.slice(0,186).map((name,i)=>({id:'G-'+String(1001+i),name,email:`${slug(name)}@${emailDomains[i%4]}`,phone:`+60 1${[1,2,3,4,6,7,8,9][i%8]}-${String(2000000+i*13).slice(0,3)} ${String(4100+i*17).slice(-4)}`,stays:i%5+1,last:i<18?'08 Dec 2026':`${String((i%27)+1).padStart(2,'0')} Nov 2026`})));
let rooms=read('rooms',Array.from({length:120},(_,i)=>{let type=i<30?'Superior Queen':i<60?'Superior Twin':i<95?'Deluxe King':'Executive Suite';return {no:String(101+i),type,floor:Math.floor((101+i)/100),rate:rates[type],capacity:type==='Executive Suite'?3:2,status:i<78?'Occupied':i<110?'Available':'Maintenance'}}));
const localToday=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const monthStart=()=>new Date(new Date().getFullYear(),new Date().getMonth(),1);
const demoBookingDates=i=>{const start=monthStart();start.setDate(1+Math.floor(i/10));const end=new Date(start);end.setDate(20+Math.floor(i%12));return {checkin:dateKey(start),checkout:dateKey(end)}};
let bookings=read('bookings',Array.from({length:78},(_,i)=>({id:'ST-'+(2048+i),guest:guests[i].name,room:String(101+i),...demoBookingDates(i),status:'Checked in'})));
// Migrate only the original untouched demo reservations from the fixed 8 Dec dates.
// User-created or edited reservations are left unchanged.
if(bookings.length===78 && bookings.every((b,i)=>b.id==='ST-'+(2048+i)&&b.checkin==='2026-12-08'&&b.checkout==='2026-12-11')){
 bookings=bookings.map((b,i)=>({...b,...demoBookingDates(i)}));save('bookings',bookings);
}
let tasks=read('tasks',Array.from({length:24},(_,i)=>({id:'HK-'+(301+i),room:String(101+(i*3)%120),task:['Standard cleaning','Bed linen replacement','Bathroom cleaning','Deep cleaning','Maintenance check'][i%5],staff:['Nurul Huda','Farah Nadia','Amirul Hakim','Siti Mariam','Aiman Zaki','Hana Sofea'][i%6],priority:i%5===0?'High':'Normal',status:i<16?'Completed':i<21?'In progress':'Awaiting'})));
let payments=read('payments',bookings.slice(0,12).map((b,i)=>({id:'PAY-'+(5001+i),guest:b.guest,booking:b.id,date:`2026-${String(i+1).padStart(2,'0')}-15`,amount:(rates[rooms.find(r=>r.no===b.room)?.type]||350)*3,status:'Paid',method:['Online banking','Credit card','Debit card'][i%3]})));
/* One-time demo-data migration: spread the original December-only sample payments
   across the 12 months of 2026 so the annual revenue chart has a useful history. */
if(payments.length===12 && payments.every(p=>p.date==='2026-12-08') && payments.every(p=>String(p.id||'').startsWith('PAY-50'))){
  payments=payments.map((p,i)=>({...p,date:`2026-${String(i+1).padStart(2,'0')}-15`,status:'Paid'}));
  save('payments',payments);
}
function persist(){save('guests',guests);save('rooms',rooms);save('bookings',bookings);save('tasks',tasks);save('payments',payments)}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function modal(title,fields,values={},onSave){let old=$('crudModal');if(old)old.remove();let html=fields.map(f=>`<div class="mb-3"><label class="form-label">${f.label}</label>${f.options?`<select class="form-select" name="${f.key}">${f.options.map(o=>`<option ${values[f.key]===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`:`<input class="form-control" name="${f.key}" type="${f.type||'text'}" value="${esc(values[f.key]??'')}" ${f.required===false?'':'required'} ${f.readonly?'readonly':''}>`}</div>`).join('');document.body.insertAdjacentHTML('beforeend',`<div class="modal fade" id="crudModal" tabindex="-1"><div class="modal-dialog modal-dialog-centered"><div class="modal-content modal-clean"><div class="modal-header"><h5>${title}</h5><button class="btn-close" data-bs-dismiss="modal"></button></div><form id="crudForm"><div class="modal-body">${html}<div class="text-danger small" id="crudError"></div></div><div class="modal-footer"><button type="button" class="btn btn-light" data-bs-dismiss="modal">Cancel</button><button class="btn btn-dark-green">Save changes</button></div></form></div></div></div>`);let el=$('crudModal'),m=new bootstrap.Modal(el);m.show();$('crudForm').onsubmit=e=>{e.preventDefault();let data=Object.fromEntries(new FormData(e.target));if(onSave(data)===false)return;persist();m.hide();setTimeout(()=>el.remove(),300);renderAll()}}
function actions(type,id){return `<button class="icon-btn" data-edit="${type}" data-id="${esc(id)}"><i class="bi bi-pencil-square"></i></button> <button class="icon-btn" data-del="${type}" data-id="${esc(id)}"><i class="bi bi-trash"></i></button>`}
function bindSearch(input,tbody,filterId){const apply=()=>{let q=($(input)?.value||'').toLowerCase().trim(),f=$(filterId)?.value||'';[...($(tbody)?.rows||[])].forEach(r=>{let text=r.textContent.toLowerCase();r.hidden=!(text.includes(q)&&(!f||text.includes(f.toLowerCase())))})};if($(input))$(input).oninput=apply;if($(filterId))$(filterId).onchange=apply;apply()}
function renderRooms(){if(!$('roomRows'))return;$('roomRows').innerHTML=rooms.map(r=>`<tr><td class="fw-semibold">${r.no}</td><td>${esc(r.type)}</td><td>${r.floor}</td><td>RM${r.rate}</td><td>${r.capacity} guests</td><td><span class="status ${r.status.toLowerCase()}">${r.status}</span></td><td>${actions('room',r.no)}</td></tr>`).join('');let c=s=>rooms.filter(r=>r.status===s).length;let stats=$$('.mini-stats div b');if(stats.length>=4){stats[0].textContent=rooms.length;stats[1].textContent=c('Available');stats[2].textContent=c('Occupied');stats[3].textContent=c('Maintenance')}bindSearch('roomSearch','roomRows','roomFilter')}
function renderGuests(){if(!$('guestRows'))return;$('guestRows').innerHTML=guests.map(g=>`<tr><td>${g.id}</td><td><div class="guest-cell"><span class="table-avatar">${g.name.split(' ').map(x=>x[0]).slice(0,2).join('')}</span>${esc(g.name)}</div></td><td>${esc(g.email)}</td><td>${esc(g.phone)}</td><td>${g.stays}</td><td>${g.last}</td><td>${actions('guest',g.id)}</td></tr>`).join('');let label=document.querySelector('.toolbar .muted');if(label)label.textContent=`${guests.length} registered guests`;bindSearch('guestSearch','guestRows')}
function renderTasks(){if(!$('taskRows'))return;$('taskRows').innerHTML=tasks.map(t=>`<tr><td>${t.id}</td><td>${t.room}</td><td>${esc(t.task)}</td><td>${esc(t.staff)}</td><td><span class="priority ${t.priority.toLowerCase()}">${t.priority}</span></td><td><span class="status pending">${t.status}</span></td><td>${actions('task',t.id)}</td></tr>`).join('');let b=$$('.mini-stats div b');if(b.length>=4){b[0].textContent=tasks.length;b[1].textContent=tasks.filter(t=>t.status==='Completed').length;b[2].textContent=tasks.filter(t=>t.status==='In progress').length;b[3].textContent=tasks.filter(t=>t.status==='Awaiting').length}bindSearch('taskSearch','taskRows','taskFilter')}
function priceCalc(){let room=$('newRoom')?.value,ci=$('newCheckin')?.value,co=$('newCheckout')?.value;if(!room||!ci||!co||co<=ci)return 0;return (rates[room]||350)*Math.round((new Date(co)-new Date(ci))/86400000)}
function renderBookings(){if(!$('reservationRows'))return;$('reservationRows').innerHTML=bookings.map(b=>{let rm=rooms.find(r=>r.no===b.room);let nights=Math.max(1,Math.round((new Date(b.checkout)-new Date(b.checkin))/86400000));return `<tr><td>${b.id}</td><td>${esc(b.guest)}</td><td>${rm?.type||'Room '+b.room}</td><td>${b.checkin}</td><td>${b.checkout}</td><td>RM${(rates[rm?.type]||350)*nights}</td><td><span class="status pending">${b.status}</span></td><td>${actions('booking',b.id)}</td></tr>`}).join('');$('bookingCount')&&($('bookingCount').textContent=bookings.length);$('confirmedCount')&&($('confirmedCount').textContent=bookings.filter(b=>b.status==='Confirmed').length);$('pendingCount')&&($('pendingCount').textContent=bookings.filter(b=>b.status==='Pending').length);$('checkedInCount')&&($('checkedInCount').textContent=bookings.filter(b=>b.status==='Checked in').length);bindSearch('reservationSearch','reservationRows','reservationFilter')}
function renderAll(){renderRooms();renderGuests();renderTasks();renderBookings()}
if($('addRoomBtn'))$('addRoomBtn').onclick=()=>modal('Add room',[{key:'no',label:'Room number'},{key:'type',label:'Room type',options:Object.keys(rates)},{key:'floor',label:'Floor',type:'number'},{key:'status',label:'Status',options:['Available','Occupied','Cleaning','Maintenance']}],{},d=>{if(rooms.some(r=>r.no===d.no)){ $('crudError').textContent='Room number already exists.';return false}rooms.push({no:d.no,type:d.type,floor:+d.floor,rate:rates[d.type],capacity:d.type==='Executive Suite'?3:2,status:d.status})});
if($('addGuestBtn'))$('addGuestBtn').onclick=()=>modal('Register guest',[{key:'name',label:'Full name'},{key:'email',label:'Email',type:'email'},{key:'phone',label:'Phone number'}],{},d=>guests.push({id:'G-'+(1001+Math.max(0,...guests.map(g=>+g.id.slice(2)-1001))+1),name:d.name,email:d.email,phone:d.phone,stays:0,last:'—'}));
if($('addTaskBtn'))$('addTaskBtn').onclick=()=>modal('Assign housekeeping task',[{key:'room',label:'Room number',options:rooms.map(r=>r.no)},{key:'task',label:'Task',options:['Standard cleaning','Bed linen replacement','Bathroom cleaning','Deep cleaning','Maintenance check']},{key:'staff',label:'Assigned staff'},{key:'priority',label:'Priority',options:['Normal','High','Urgent']},{key:'status',label:'Status',options:['Awaiting','In progress','Completed']}],{},d=>tasks.push({id:'HK-'+(301+Math.max(0,...tasks.map(t=>+t.id.slice(3)-301))+1),...d}));
if($('addReservationBtn'))$('addReservationBtn').onclick=()=>{ $('reservationForm').reset();$('editBookingId').value='';$('reservationModalTitle').textContent='Add reservation';$('newAmount').readOnly=true;$('newAmount').value='';$('reservationModal')&&bootstrap.Modal.getOrCreateInstance($('reservationModal')).show()};
if($('newAmount')){$('newAmount').readOnly=true;['newRoom','newCheckin','newCheckout'].forEach(id=>$(id)?.addEventListener('change',()=>{$('newAmount').value=priceCalc().toFixed(2)}))}
if($('reservationForm'))$('reservationForm').onsubmit=e=>{e.preventDefault();let guest=$('newGuest').value.trim(),type=$('newRoom').value,checkin=$('newCheckin').value,checkout=$('newCheckout').value,status=$('newStatus').value;if(checkout<=checkin){$('reservationFormError').textContent='Check-out must be after check-in.';return}let available=rooms.find(r=>r.type===type&&r.status==='Available');let id=$('editBookingId').value;if(id){let b=bookings.find(x=>x.id===id);if(b){let old=rooms.find(r=>r.no===b.room);if(old)old.status='Available';b.guest=guest;b.room=available?.no||b.room;b.checkin=checkin;b.checkout=checkout;b.status=status;if(available)available.status=status==='Checked in'?'Occupied':'Occupied'}}else{if(!available){$('reservationFormError').textContent='No room of this type is available.';return}let bid='ST-'+(2049+Math.max(0,...bookings.map(b=>Number(b.id.replace('ST-',''))-2048))+1);bookings.unshift({id:bid,guest,room:available.no,checkin,checkout,status});available.status='Occupied'}persist();renderAll();bootstrap.Modal.getOrCreateInstance($('reservationModal')).hide()};
document.addEventListener('click',e=>{let edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-del]');if(!edit&&!del)return;let type=(edit||del).dataset.edit||(del?.dataset.del),id=(edit||del).dataset.id;let list={room:rooms,guest:guests,task:tasks,booking:bookings}[type],key={room:'no',guest:'id',task:'id',booking:'id'}[type],obj=list.find(x=>String(x[key])===id);if(!obj)return;if(del){if(confirm(`Delete ${id}? This cannot be undone.`)){let idx=list.indexOf(obj);list.splice(idx,1);if(type==='booking'){let r=rooms.find(r=>r.no===obj.room);if(r)r.status='Available'}persist();renderAll()}return}if(type==='room')modal('Update room',[{key:'type',label:'Room type',options:Object.keys(rates)},{key:'floor',label:'Floor',type:'number'},{key:'status',label:'Status',options:['Available','Occupied','Cleaning','Maintenance']}],obj,d=>{Object.assign(obj,d,{floor:+d.floor,rate:rates[d.type],capacity:d.type==='Executive Suite'?3:2})});if(type==='guest')modal('Update guest',[{key:'name',label:'Full name'},{key:'email',label:'Email',type:'email'},{key:'phone',label:'Phone'}],obj,d=>Object.assign(obj,d));if(type==='task')modal('Update task',[{key:'room',label:'Room',options:rooms.map(r=>r.no)},{key:'task',label:'Task',options:['Standard cleaning','Bed linen replacement','Bathroom cleaning','Deep cleaning','Maintenance check']},{key:'staff',label:'Assigned staff'},{key:'priority',label:'Priority',options:['Normal','High','Urgent']},{key:'status',label:'Status',options:['Awaiting','In progress','Completed']}],obj,d=>Object.assign(obj,d));if(type==='booking')modal('Update reservation',[{key:'guest',label:'Guest name'},{key:'room',label:'Room number',options:rooms.map(r=>r.no)},{key:'checkin',label:'Check-in',type:'date'},{key:'checkout',label:'Check-out',type:'date'},{key:'status',label:'Status',options:['Pending','Confirmed','Checked in','Checked out','Cancelled']}],obj,d=>{if(d.checkout<=d.checkin){$('crudError').textContent='Check-out must be after check-in.';return false}Object.assign(obj,d);let r=rooms.find(r=>r.no===d.room);if(r)r.status=d.status==='Checked out'||d.status==='Cancelled'?'Available':'Occupied'})});
// Contact support opens the user's email application with StayEase support address.
document.querySelectorAll('.support-card').forEach(el=>{el.style.cursor='pointer';el.onclick=()=>location.href='mailto:support@stayease.com?subject=StayEase%20System%20Support'});
// Dashboard charts are refreshed from the shared localStorage records.
let revenueChartInstance=null, roomChartInstance=null;
function refreshDashboardCharts(){
 if(!$('revenueChart')||!window.Chart)return;
 // Demo annual revenue model: historical months use varied occupancy assumptions
 // multiplied by the hotel's actual room inventory and average nightly room rate.
 // December uses the current live occupancy calculated from active reservations.
 const occupancyByMonth=[0.58,0.62,0.67,0.61,0.65,0.72,0.76,0.71,0.64,0.68,0.74];
 const averageNightlyRate=rooms.length?rooms.reduce((sum,r)=>sum+(Number(r.rate)||rates[r.type]||350),0)/rooms.length:350;
 const todayKey=dateKey(localToday());
 const currentOccupancy=rooms.length?rooms.filter(r=>bookings.some(b=>b.room===r.no&&!['Cancelled','Checked out'].includes(b.status)&&b.checkin<=todayKey&&todayKey<b.checkout)).length/rooms.length:0.65;
 const monthly=Array.from({length:12},(_,m)=>Math.round(rooms.length*averageNightlyRate*(m===11?currentOccupancy:occupancyByMonth[m])*new Date(2026,m+1,0).getDate()));
 if(revenueChartInstance)revenueChartInstance.destroy();
 revenueChartInstance=new Chart($('revenueChart'),{type:'bar',data:{labels:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],datasets:[{label:'Estimated room revenue (RM)',data:monthly,backgroundColor:'#718d75',borderRadius:5}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>' RM'+Number(ctx.raw||0).toLocaleString('en-MY')}}},scales:{y:{beginAtZero:true,ticks:{callback:value=>'RM '+Number(value).toLocaleString('en-MY')}}}}});
 if(roomChartInstance)roomChartInstance.destroy();
 const today=dateKey(localToday());
 const occupied=rooms.filter(r=>bookings.some(b=>b.room===r.no&&!['Cancelled','Checked out'].includes(b.status)&&b.checkin<=today&&today<b.checkout)).length;
 const maintenance=rooms.filter(r=>r.status==='Maintenance').length;
 const cleaning=rooms.filter(r=>r.status==='Cleaning').length;
 const available=Math.max(0,rooms.length-occupied-maintenance-cleaning);
 roomChartInstance=new Chart($('roomChart'),{type:'doughnut',data:{labels:['Occupied','Available','Maintenance','Cleaning'],datasets:[{data:[occupied,available,maintenance,cleaning],backgroundColor:['#496c53','#c5a879','#cbd1ca','#d9a27c'],borderWidth:0}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},cutout:'70%',layout:{padding:8}}});
}
renderAll();
if($('statReservations'))$('statReservations').textContent=bookings.length;
function renderPayments(){if(!$('paymentRows'))return;$('paymentRows').innerHTML=payments.map(p=>`<tr><td>${p.id}</td><td>${p.booking}</td><td>${esc(p.guest)}</td><td>${p.date}</td><td>${p.method||'Online banking'}</td><td>RM${Number(p.amount).toFixed(2)}</td><td><span class="status pending">${p.status}</span></td><td>${actions('payment',p.id)}</td></tr>`).join('');if($('paidTotal'))$('paidTotal').textContent='RM'+payments.filter(p=>p.status==='Paid').reduce((a,p)=>a+Number(p.amount),0).toLocaleString('en-MY',{minimumFractionDigits:2});if($('pendingTotal'))$('pendingTotal').textContent='RM'+payments.filter(p=>p.status==='Pending').reduce((a,p)=>a+Number(p.amount),0).toLocaleString('en-MY',{minimumFractionDigits:2});if($('refundedTotal'))$('refundedTotal').textContent='RM'+payments.filter(p=>p.status==='Refunded').reduce((a,p)=>a+Number(p.amount),0).toLocaleString('en-MY',{minimumFractionDigits:2});if($('paymentCount'))$('paymentCount').textContent=payments.length;bindSearch('paymentSearch','paymentRows','paymentFilter')}
const oldRender=renderAll;renderAll=function(){oldRender();renderPayments();
 // Dashboard summary is calculated from the same room, booking and payment records used by the modules.
 const today=dateKey(localToday());
 const occupied=rooms.filter(r=>bookings.some(b=>b.room===r.no&&!['Cancelled','Checked out'].includes(b.status)&&b.checkin<=today&&today<b.checkout)).length;
 const maintenance=rooms.filter(r=>r.status==='Maintenance').length;
 const cleaning=rooms.filter(r=>r.status==='Cleaning').length;
 const available=Math.max(0,rooms.length-occupied-maintenance-cleaning);
 if($('statReservations'))$('statReservations').textContent=bookings.length;
 if($('dashTotalRooms'))$('dashTotalRooms').textContent=rooms.length;
 if($('dashOccupied'))$('dashOccupied').textContent=occupied;
 if($('dashAvailable'))$('dashAvailable').textContent=available;
 if($('dashMaintenance'))$('dashMaintenance').textContent=maintenance;
 if($('dashCleaning'))$('dashCleaning').textContent=cleaning;
 if($('roomRecordCount'))$('roomRecordCount').textContent=`${rooms.length} room records · editable inventory`;
 if($('dashOccupancyRate'))$('dashOccupancyRate').textContent=rooms.length?((occupied/rooms.length)*100).toFixed(1)+'%':'0%';
 if($('dashAvailableValue'))$('dashAvailableValue').innerHTML=`${available} <small>/ ${rooms.length}</small>`;
 const now=new Date(),month=now.getMonth(),year=now.getFullYear();
 const historicalOccupancy=[0.58,0.62,0.67,0.61,0.65,0.72,0.76,0.71,0.64,0.68,0.74];
 const avgRate=rooms.length?rooms.reduce((sum,r)=>sum+(Number(r.rate)||rates[r.type]||350),0)/rooms.length:350;
 const liveOccupancy=rooms.length?rooms.filter(r=>bookings.some(b=>b.room===r.no&&!['Cancelled','Checked out'].includes(b.status)&&b.checkin<=today&&today<b.checkout)).length/rooms.length:0;
 const monthRevenue=year===2026&&month===11?Math.round(rooms.length*avgRate*liveOccupancy*31):year===2026?Math.round(rooms.length*avgRate*(historicalOccupancy[month]||0.65)*new Date(year,month+1,0).getDate()):0;
 if($('dashRevenueValue'))$('dashRevenueValue').textContent='RM'+monthRevenue.toLocaleString('en-MY',{maximumFractionDigits:2});
 const recent=$('dashboardRecentRows');if(recent)recent.innerHTML=[...bookings].sort((a,b)=>(b.id||'').localeCompare(a.id||'')).slice(0,6).map(b=>{const r=rooms.find(x=>x.no===b.room);return `<tr><td class="fw-semibold">${esc(b.id)}</td><td>${esc(b.guest)}</td><td>${esc(r?.type||'Room')} · ${esc(b.room)}</td><td>${esc(b.checkin)}</td><td>${esc(b.checkout)}</td><td><span class="status pending">${esc(b.status)}</span></td></tr>`}).join('');
 refreshDashboardCharts();
};
if($('addPaymentBtn'))$('addPaymentBtn').onclick=()=>modal('Add payment',[{key:'booking',label:'Booking ID'},{key:'guest',label:'Guest name'},{key:'date',label:'Payment date',type:'date'},{key:'method',label:'Payment method',options:['Credit card','Debit card','Online banking','Cash']},{key:'amount',label:'Amount (RM)',type:'number'},{key:'status',label:'Status',options:['Paid','Pending','Refunded']}],{},d=>payments.push({id:'PAY-'+(5001+payments.length),...d,amount:Number(d.amount)}));
document.addEventListener('click',e=>{let edit=e.target.closest('[data-edit="payment"]'),del=e.target.closest('[data-del="payment"]');if(del){let p=payments.find(x=>x.id===del.dataset.id);if(p&&confirm(`Delete ${p.id}?`)){payments=payments.filter(x=>x!==p);persist();renderPayments()} }if(edit){let p=payments.find(x=>x.id===edit.dataset.id);if(p)modal('Update payment',[{key:'booking',label:'Booking ID'},{key:'guest',label:'Guest name'},{key:'date',label:'Payment date',type:'date'},{key:'method',label:'Payment method',options:['Credit card','Debit card','Online banking','Cash']},{key:'amount',label:'Amount (RM)',type:'number'},{key:'status',label:'Status',options:['Paid','Pending','Refunded']}],p,d=>Object.assign(p,d,{amount:Number(d.amount)}))}});
renderPayments();

// Room Availability Calendar: date-by-date availability derived from reservations and room inventory.
function renderAvailabilityCalendar(){
 if(!$('availabilityGrid'))return;
 const input=$('calendarMonth');const selected=$('calendarDate');
 const now=localToday();
 const monthDate=input?.value?new Date(input.value+'-01T00:00:00'):now;
 if(input&&!input.value)input.value=`${monthDate.getFullYear()}-${String(monthDate.getMonth()+1).padStart(2,'0')}`;
 if(selected&&!selected.dataset.monthBound){input?.addEventListener('change',()=>{const n=localToday(),v=input.value,ym=`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}`;selected.value=v===ym?dateKey(n):`${v}-01`;selected.dataset.userSelected='false';renderAvailabilityCalendar()});selected.dataset.monthBound='true';}
 const year=monthDate.getFullYear(),month=monthDate.getMonth(),days=new Date(year,month+1,0).getDate(),first=new Date(year,month,1).getDay();
 const cells=[];for(let i=0;i<first;i++)cells.push('<div class="calendar-empty"></div>');
 for(let day=1;day<=days;day++){
  const date=`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
  const busy=rooms.filter(r=>bookings.some(b=>b.room===r.no&&!['Cancelled','Checked out'].includes(b.status)&&b.checkin<=date&&date<b.checkout)).length;
  const free=rooms.filter(r=>!['Maintenance','Cleaning'].includes(r.status)&&!bookings.some(b=>b.room===r.no&&!['Cancelled','Checked out'].includes(b.status)&&b.checkin<=date&&date<b.checkout)).length;
  cells.push(`<button class="calendar-day ${selected?.value===date?'selected':''}" data-calendar-day="${date}"><b>${day}</b><span>${busy} occupied</span><small>${free} available</small></button>`);
 }
 $('availabilityGrid').innerHTML=cells.join('');
 if(selected){const currentKey=dateKey(now);if(!selected.value||!selected.dataset.userSelected){selected.value=currentKey;selected.dataset.userSelected='false'}renderAvailabilityForDate(selected.value)}
}
function renderAvailabilityForDate(date){if(!$('availabilityRows'))return;const rows=rooms.map(r=>{const booking=bookings.find(b=>b.room===r.no&&!['Cancelled','Checked out'].includes(b.status)&&b.checkin<=date&&date<b.checkout);const status=r.status==='Maintenance'?'Maintenance':booking?'Occupied':r.status==='Cleaning'?'Cleaning':'Available';return `<tr><td>${esc(r.no)}</td><td>${esc(r.type)}</td><td>${booking?esc(booking.guest):'—'}</td><td><span class="status ${status.toLowerCase()}">${status}</span></td></tr>`});$('availabilityRows').innerHTML=rows.join('');if($('calendarSelectedLabel'))$('calendarSelectedLabel').textContent=new Date(date+'T00:00:00').toLocaleDateString('en-MY',{weekday:'long',day:'numeric',month:'long',year:'numeric'});}
if($('calendarMonth'))$('calendarMonth').addEventListener('change',()=>renderAvailabilityCalendar());
if($('calendarDate'))$('calendarDate').addEventListener('change',e=>{e.target.dataset.userSelected='true';renderAvailabilityForDate(e.target.value)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-calendar-day]');if(b){$('calendarDate').value=b.dataset.calendarDay;$('calendarDate').dataset.userSelected='true';renderAvailabilityCalendar()}});
renderAvailabilityCalendar();

// Run the complete shared-data refresh after every module renderer is registered.
renderAll();
