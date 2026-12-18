const isA=()=>me.role=='admin'||me.role=='super_admin';
const RS=['مقاس غير مناسب','عيب صناعة','مختلف عن الصورة','تأخير توصيل','لم أستلم الطلب','أخرى'];
const CS={new:'جديدة',reviewing:'جاري الفحص',resolved:'تم الحل',closed:'مغلقة'};
const PK={warning:'إنذار رسمي من الإدارة',suspend_products:'تم إيقاف منتجات المحل',stop_orders:'تم إيقاف استقبال الطلبات مؤقتاً',freeze_account:'تم تجميد الحساب'};
const er=e=>toast((e.message||'حدث خطأ').replace(/^.*?:\s*/,''));
document.head.insertAdjacentHTML('beforeend','<style>nav button{font-size:12px;padding:14px 2px}</style>');
TABS.customer.push(['cmp','شكاواي']);TABS.merchant.push(['cmp','الشكاوى']);TABS.admin.push(['cmp','الشكاوى']);
const _oc=oc;oc=(o,a='')=>{const h=_oc(o,a);return me.role=='customer'?h:h.replace('</p>',`<br><a href="tel:${esc(o.customer_phone)}">اتصال</a> · <a target=_blank href="${wa(o.customer_phone,'')}">واتساب</a></p>`)};
const sheet=h=>{const d=document.createElement('div');d.id='sh';d.innerHTML=`<div>${h}<button class="btn s" onclick="this.closest('#sh').remove()">إغلاق</button></div>`;document.body.append(d)};
VIEWS.my=async()=>{const{data}=await sb.from('orders').select('*,products(name),stores(name)').eq('customer_id',me.id).order('created_at',{ascending:false});
v((data||[]).map(o=>{const open=!o.received_at&&o.status!='cancelled',late=open&&days(o.deadline_at)<0;
return oc(o,(open?`<button class="btn g" onclick="rcv('${o.id}')">تم الاستلام</button>`:'')+(['new','confirmed'].includes(o.status)?`<div class=row><button class="btn s" onclick="eform('${o.id}')">تعديل</button><button class="btn s" onclick="cxl('${o.id}')">إلغاء</button></div>`:'')+(o.status!='cancelled'?`<button class="btn ${late?'r':'s'}" onclick="cmpForm('${o.id}','${o.store_id}')">${late?'شكوى تأخير توصيل':'شكوى / تواصل مع المحل'}</button>`:''))}).join('')||'<p class=mut>لا توجد طلبات</p>')};
const rcv=async id=>{const{error}=await sb.rpc('confirm_receipt',{p_id:id});if(error)return er(error);go('my');rform(id)};
const cxl=async id=>{const{error}=await sb.rpc('cancel_order',{p_id:id});error?er(error):toast('تم إلغاء الطلب');go('my')};
async function eform(id){const{data:o}=await sb.from('orders').select('*').eq('id',id).single();
v(`<div class=card><b>تعديل الطلب #${o.order_no}</b><input id=ad value="${esc(o.address)}"><input id=sz placeholder="المقاس" value="${esc(o.size||'')}"><input id=cl placeholder="اللون" value="${esc(o.color||'')}"><input id=nt placeholder="ملاحظات" value="${esc(o.notes||'')}"><button class=btn onclick="esv('${id}')">حفظ التعديل</button><button class=lnk onclick="go('my')">رجوع</button></div>`)}
async function esv(id){const{error}=await sb.rpc('edit_order',{p_id:id,p_address:val('ad'),p_size:val('sz'),p_color:val('cl'),p_notes:val('nt')});if(error)return er(error);toast('تم التعديل');go('my')}
const _pr=prod;prod=async id=>{await _pr(id);const b=$('#v .card:last-child .btn');if(!b)return;
b.insertAdjacentHTML('beforebegin',`<p class=mut>السعر الإجمالي يظهر قبل التأكيد: سعر القطعة × العدد. أقصى مدة للتوصيل 7 أيام.</p>${P.stores.accepting_orders===false?'<p class=tag style="background:var(--bad);color:#fff">المحل في إجازة حالياً</p>':''}`)};
order=async()=>{if(!val('n')||!val('ph')||!val('ad'))return toast('اكتب الاسم والهاتف والعنوان');const q=+val('qt')||1;
const{data,error}=await sb.rpc('place_order',{p_product:P.id,p_qty:q,p_name:val('n'),p_phone:val('ph').replace(/[\s-]/g,''),p_address:val('ad'),p_size:$('#sz')?.value||null,p_color:$('#cl')?.value||null,p_notes:val('nt')||null});
if(error)return er(error);sheet(`<h3>تم إرسال طلبك رقم #${data}</h3><p>وصل الطلب للمحل والإدارة بإجمالي ${P.price*q} ج. أقصى مدة للتوصيل أسبوع واحد (7 أيام).</p>`);go('my')};
const _sh=VIEWS.shop;VIEWS.shop=async()=>{await _sh();const{data}=await sb.rpc('rank_products'),g=$('.grid');if(!data||!g)return;const m=Object.fromEntries(data.map(r=>[r.product_id,r.score])),id=e=>e.getAttribute('onclick').match(/'(.+?)'/)[1];
[...g.children].sort((a,b)=>(m[id(b)]??0)-(m[id(a)]??0)).forEach(e=>g.append(e))};
const _mi=VIEWS.mine;VIEWS.mine=async()=>{await _mi();const s=await myStore();if(!s)return;const{data:pn}=await sb.from('penalties').select('*').eq('store_id',s.id).is('lifted_at',null);
$('#v').insertAdjacentHTML('afterbegin',(pn||[]).map(p=>`<div class=card style="border-color:var(--bad)"><b>${PK[p.kind]}</b><div>${esc(p.reason||'')}</div></div>`).join('')+`<button class="btn s" onclick="tgo(${!s.accepting_orders})">${s.accepting_orders?'المحل مفتوح — اضغط لتحويله إلى إجازة':'المحل في إجازة — اضغط لفتحه'}</button>`)};
const tgo=async o=>{await sb.rpc('set_store_open',{p_open:o});STORE=null;go('mine')};
const _so=VIEWS.sord;VIEWS.sord=async()=>{await _so();const s=await myStore();if(!s)return;const{data}=await sb.from('orders').select('deadline_at').eq('store_id',s.id).is('received_at',null).not('status','in','(completed,cancelled)');
const n=(data||[]).filter(o=>days(o.deadline_at)<=2).length;if(n)$('#v').insertAdjacentHTML('afterbegin',`<div class=card style="border-color:var(--bad)"><b>تنبيه:</b> ${n} طلب باقي عليه يومان أو أقل للتسليم (الحد الأقصى 7 أيام)</div>`)};
VIEWS.late=async()=>{const{data}=await sb.from('orders').select('*,products(name),stores(name)').is('received_at',null).lt('deadline_at',new Date().toISOString()).not('status','in','(completed,cancelled)').order('deadline_at');
v((data||[]).map(o=>oc(o,o.customer_fault?'<span class=tag>السبب من الزبون</span>':`<button class="btn s" onclick="cf('${o.id}')">تسجيل: السبب من الزبون</button>`)).join('')||'<p class=mut>لا توجد طلبات متأخرة</p>')};
const cf=async id=>{await sb.from('orders').update({customer_fault:true}).eq('id',id);go('late')};
VIEWS.cmp=async()=>{if(isA())await sb.rpc('auto_escalate');let q=sb.from('complaints').select('*,stores(name)').order('priority').order('created_at',{ascending:false});if(isA())q=q.eq('escalated',true);const{data}=await q;
v((me.role=='merchant'?'<button class=btn onclick="cmpForm(null,null)">شكوى جديدة للإدارة</button>':'')+(data||[]).map(c=>`<div class=card onclick="cdet('${c.id}')"><b>تذكرة #${c.ticket_no}</b> <span class="tag ${c.priority==1?'late':''}">${CS[c.status]}</span><div>${esc(c.reason||'')} — ${esc(c.stores?.name||'')}</div><small class=mut>${c.escalated?'عند الإدارة':'مع المحل'}</small></div>`).join('')||'<p class=mut>لا توجد شكاوى</p>')};
async function cmpForm(oid,sid){if(me.role=='merchant'){const s=await myStore();sid=s.id}
v(`<div class=card><b>شكوى جديدة</b><select id=rs>${RS.map(r=>`<option>${r}</option>`).join('')}</select><textarea id=bd rows=5 placeholder="اشرح المشكلة"></textarea><label class=mut>صورة (اختياري)</label><input id=at type=file accept="image/*"><button class=btn onclick="cmpSave(${oid?`'${oid}'`:null},'${sid}')">إرسال</button><button class=lnk onclick="go('${tab}')">رجوع</button></div>`)}
async function cmpSave(oid,sid){try{const f=$('#at').files[0],m=me.role=='merchant';const{error}=await sb.from('complaints').insert({type:m?'merchant':'customer',from_user:me.id,store_id:sid,order_id:oid,reason:val('rs'),body:$('#bd').value,attachment_url:f?await up(f):null,priority:/تأخير|لم أستلم/.test(val('rs'))?1:2,escalated:m});
if(error)throw error;toast('تم إرسال الشكوى');go('cmp')}catch(e){toast('تعذر الإرسال')}}
async function cdet(id){const{data:c}=await sb.from('complaints').select('*,stores(name)').eq('id',id).single(),{data:ms}=await sb.from('complaint_messages').select('*').eq('complaint_id',id).order('created_at');
const who=m=>m.sender==me.id?'أنا':m.sender==c.from_user?'الزبون':'المحل / الإدارة';
v(`<button class=lnk onclick="go('cmp')">رجوع</button><div class=card><b>تذكرة #${c.ticket_no}</b> <span class=tag>${CS[c.status]}</span><div class=mut>${esc(c.stores?.name||'')} · ${esc(c.reason||'')}</div><pre>${esc(c.body||'')}</pre>${c.attachment_url?`<img src="${esc(c.attachment_url)}" style="width:100%;border-radius:10px;margin-top:8px">`:''}</div>
${(ms||[]).map(m=>`<div class=card><small class=mut>${who(m)}</small><pre>${esc(m.body)}</pre></div>`).join('')}
<input id=mg placeholder="اكتب رداً"><button class=btn onclick="sendMsg('${id}')">إرسال</button>
${!c.escalated&&c.from_user==me.id?`<button class="btn r" onclick="esc2('${id}')">تصعيد الشكوى إلى الإدارة</button>`:''}
${isA()?`<div class=row><button class="btn s" onclick="cst('${id}','reviewing')">جاري الفحص</button><button class="btn g" onclick="cst('${id}','resolved')">تم الحل</button><button class="btn s" onclick="cst('${id}','closed')">إغلاق</button></div><button class="btn s" onclick="sprof('${c.store_id}')">ملف المحل</button>`:''}`)}
const sendMsg=async id=>{if(!val('mg'))return;await sb.from('complaint_messages').insert({complaint_id:id,sender:me.id,body:val('mg')});cdet(id)};
const esc2=async id=>{await sb.rpc('escalate_complaint',{p_id:id});toast('وصلت الشكوى للإدارة');cdet(id)};
const cst=async(id,s)=>{await sb.from('complaints').update({status:s}).eq('id',id);cdet(id)};
VIEWS.stores=async()=>{const{data}=await sb.from('stores').select('*').order('name');
v(`<input placeholder="ابحث باسم المحل" oninput="document.querySelectorAll('.st').forEach(e=>e.hidden=!e.dataset.n.includes(this.value))">`+(data||[]).map(s=>`<div class="card st" data-n="${esc(s.name)}" onclick="sprof('${s.id}')"><b>${esc(s.name)}</b> ${s.is_trusted?'<span class=tag>موثوق</span>':''}${s.accepting_orders?'':'<span class=tag>إجازة</span>'}</div>`).join(''))};
async function sprof(id){const[{data:s},{data:o},{data:c},{data:p}]=await Promise.all([sb.from('stores').select('*').eq('id',id).single(),sb.from('orders').select('*').eq('store_id',id),sb.from('complaints').select('*').eq('store_id',id),sb.from('penalties').select('*').eq('store_id',id).order('created_at',{ascending:false})]);
const late=(o||[]).filter(x=>!x.received_at&&!['completed','cancelled'].includes(x.status)&&days(x.deadline_at)<0).length;
v(`<button class=lnk onclick="go('stores')">رجوع</button><div class=card><h3 style="margin:0">${esc(s.name)}</h3><div class=mut>طلبات: ${o.length} · متأخرة: ${late} · شكاوى: ${c.length} · مصعّدة: ${c.filter(x=>x.escalated).length}</div></div>
<div class=card><b>العقوبات</b>${(p||[]).map(x=>`<div>${PK[x.kind]} — ${esc(x.reason||'')} ${x.lifted_at?'<span class=tag>مرفوعة</span>':''}</div>`).join('')||'<div class=mut>لا توجد</div>'}</div>
<div class=card><input id=rs placeholder="سبب العقوبة"><button class="btn s" onclick="pen('${id}','warning',0)">1. إنذار رسمي</button><button class="btn s" onclick="pen('${id}','suspend_products',0)">2. إيقاف المنتجات</button><button class="btn s" onclick="pen('${id}','stop_orders',48)">3. إيقاف الطلبات 48 ساعة</button><button class="btn r" onclick="pen('${id}','freeze_account',0)">4. تجميد الحساب</button>
<button class="btn g" onclick="lift('${id}')">فك كل العقوبات</button><button class="btn s" onclick="trust('${id}',${!s.is_trusted})">${s.is_trusted?'إلغاء التوثيق':'توثيق المحل'}</button></div>`)}
const pen=async(id,k,h)=>{const{error}=await sb.rpc('apply_penalty',{p_store:id,p_kind:k,p_reason:val('rs')||null,p_hours:h});if(error)return er(error);toast('تم تطبيق العقوبة');sprof(id)};
const lift=async id=>{const{error}=await sb.rpc('lift_penalties',{p_store:id});if(error)return er(error);toast('تم فك العقوبات');sprof(id)};
let RT={p:0,s:0};
const star=k=>[1,2,3,4,5].map(i=>`<span data-k="${k}" data-i="${i}" onclick="setStar('${k}',${i})" style="font-size:34px;color:#999">★</span>`).join('');
const setStar=(k,n)=>{RT[k]=n;document.querySelectorAll(`[data-k="${k}"]`).forEach(e=>e.style.color=+e.dataset.i<=n?'#F0A500':'#999')};
const rform=id=>{RT={p:0,s:0};sheet(`<h3>تم الاستلام بنجاح 🎉</h3><p>شكراً لشرائك. قيّم القطعة:</p><div>${star('p')}</div><p>وقيّم المحل (الخامة والمقاس والالتزام بالوقت):</p><div>${star('s')}</div><input id=rc placeholder="تعليق قصير (اختياري)"><button class=btn onclick="rsub('${id}')">إرسال التقييم</button>`)};
const rsub=async id=>{if(!RT.p||!RT.s)return toast('اختر عدد النجوم للقطعة وللمحل');const{error}=await sb.rpc('submit_review',{p_order:id,p_pstars:RT.p,p_sstars:RT.s,p_comment:val('rc')});if(error)return er(error);document.getElementById('sh')?.remove();toast('شكراً على تقييمك');go('shop')};
const RTG=async()=>{const{data}=await sb.rpc('ratings'),m={};(data||[]).forEach(r=>m[r.kind+r.id]=r);return m};
const rtx=r=>r?`⭐ ${(+r.a).toFixed(1)} (${r.n})`:'جديد';
const _sh2=VIEWS.shop;VIEWS.shop=async()=>{await _sh2();const m=await RTG();document.querySelectorAll('.pc').forEach(e=>{const id=e.getAttribute('onclick').match(/'(.+?)'/)[1];e.insertAdjacentHTML('beforeend',`<small>${rtx(m['p'+id])}</small>`)})};
const _p2=prod;prod=async id=>{await _p2(id);const m=await RTG();$('#v h2')?.insertAdjacentHTML('afterend',`<div>${rtx(m['p'+id])} · المحل ${rtx(m['s'+P.store_id])}</div>`)};
const _my=VIEWS.my;VIEWS.my=async()=>{await _my();const[{data:co},{data:rv}]=await Promise.all([sb.from('orders').select('id').eq('customer_id',me.id).eq('status','completed'),sb.from('reviews').select('order_id').eq('customer_id',me.id)]);
const done=new Set((rv||[]).map(r=>r.order_id)),comp=new Set((co||[]).map(o=>o.id));
document.querySelectorAll('button[onclick^="cmpForm"]').forEach(b=>{const id=b.getAttribute('onclick').match(/'(.+?)'/)[1];if(comp.has(id)&&!done.has(id))b.insertAdjacentHTML('beforebegin',`<button class="btn" onclick="rform('${id}')">قيّم الطلب ⭐</button>`)})};
const _mi2=VIEWS.mine;VIEWS.mine=async()=>{await _mi2();const s=await myStore();if(!s)return;const m=await RTG();$('#v h3')?.insertAdjacentHTML('afterend',`<div>تقييم محلك: ${rtx(m['s'+s.id])}</div>`)};
const _sp=sprof;sprof=async id=>{await _sp(id);const m=await RTG();$('#v h3')?.insertAdjacentHTML('afterend',`<div>تقييم المحل: ${rtx(m['s'+id])}</div>`)};
let QM={};
const CK='toki_cart',cart=()=>{try{return JSON.parse(localStorage.getItem(CK)||'[]')}catch{return[]}},csave=c=>{try{localStorage.setItem(CK,JSON.stringify(c))}catch{}};
TABS.customer.splice(1,0,['cart','السلة']);TABS.admin.unshift(['dash','الرئيسية']);
const addc=()=>{const c=cart(),sz=$('#sz')?.value||null,cl=$('#cl')?.value||null,q=+val('qt')||1,i=c.findIndex(x=>x.id==P.id&&x.sz==sz&&x.cl==cl);i>=0?c[i].q+=q:c.push({id:P.id,q,sz,cl});csave(c);toast('تمت الإضافة إلى السلة')};
const cq=(i,d)=>{const c=cart();c[i].q+=d;if(c[i].q<=0)c.splice(i,1);csave(c);go('cart')};
VIEWS.cart=async()=>{const c=cart();if(!c.length)return v('<p class=mut>السلة فارغة. أضف قطعاً من المتجر.</p>');
const{data}=await sb.from('products').select('id,name,price,quantity,images,store_id,stores(name)').in('id',c.map(x=>x.id)),pm=Object.fromEntries((data||[]).map(p=>[p.id,p])),by={};let tot=0;
c.forEach((x,i)=>{const p=pm[x.id];if(!p)return;tot+=p.price*x.q;(by[p.stores.name]??=[]).push({x,i,p})});
v(Object.entries(by).map(([n,l])=>`<div class=card><b>${esc(n)}</b>${l.map(({x,i,p})=>`<div class=row style="align-items:center;margin-top:8px"><img src="${esc(p.images?.[0]||'')}" style="width:56px;height:70px;object-fit:cover;border-radius:8px"><div style="flex:1"><div>${esc(p.name)}</div><small class=mut>${esc(x.sz||'')} ${esc(x.cl||'')} · ${p.price} ج</small></div><button class="btn s" style="width:40px;flex:none" onclick="cq(${i},-1)">−</button><b>${x.q}</b><button class="btn s" style="width:40px;flex:none" onclick="cq(${i},1)">+</button></div>`).join('')}</div>`).join('')+
`<div class=card><input id=n placeholder="الاسم" value="${esc(me.full_name)}"><input id=ph type=tel placeholder="رقم الهاتف" value="${esc(me.phone||'')}"><input id=ad placeholder="العنوان بالتفصيل"><input id=nt placeholder="ملاحظات التوصيل"><h3>الإجمالي: ${tot} ج</h3><p class=mut>أقصى مدة للتوصيل 7 أيام</p><button class=btn onclick=sendCart()>إرسال الطلب للإدارة والمحل</button></div>`)};
const sendCart=async()=>{if(!val('n')||!val('ph')||!val('ad'))return toast('اكتب الاسم والهاتف والعنوان');const c=cart();
const{data,error}=await sb.rpc('place_cart',{p_items:c.map(x=>({product_id:x.id,qty:x.q,size:x.sz,color:x.cl})),p_name:val('n'),p_phone:val('ph').replace(/[\s-]/g,''),p_address:val('ad'),p_notes:val('nt')||null});
if(error)return er(error);csave([]);sheet(`<h3>تم إرسال ${data} طلب للمحلات والإدارة</h3><p>أقصى مدة للتوصيل أسبوع واحد (7 أيام).</p>`);go('my')};
const _p3=prod;prod=async id=>{await _p3(id);$('#v .card:last-child .btn')?.insertAdjacentHTML('afterend','<button class="btn s" onclick="addc()">أضف إلى السلة</button>');const s=$('#v .mut');if(s){s.style.textDecoration='underline';s.onclick=()=>storePage(P.store_id)}};
async function storePage(id){const[{data:s},{data:ps}]=await Promise.all([sb.from('stores').select('*').eq('id',id).single(),sb.from('products').select('*').eq('store_id',id).eq('is_active',true)]),m=await RTG();
v(`<button class=lnk onclick="go('shop')">رجوع</button><div class=card><h2 style="margin:0">${esc(s.name)} ${s.is_trusted?'✔':''}</h2><div>${rtx(m['s'+id])}</div><p>${esc(s.about||'')}</p><pre class=mut>${esc(s.policy||'')}</pre><button class="btn s" onclick="cmpForm(null,'${id}')">تواصل مع المحل / شكوى</button></div><div class=grid>${(ps||[]).map(p=>`<div class=pc onclick="prod('${p.id}')"><img src="${esc(p.images?.[0]||'')}" loading=lazy><b>${esc(p.name)}</b><span class=pr>${p.price} ج</span><small>${rtx(m['p'+p.id])}</small></div>`).join('')}</div>`)}
const _oc2=oc;oc=(o,a='')=>{let h=_oc2(o,a);if(!o.received_at){const d=days(o.deadline_at);if(d>=0&&d<=2)h=h.replace('<span class=tag>متبقي','<span class=tag style="background:#F5C542;color:#14232B">متبقي')}return h};
const qadj=async(id,d)=>{await sb.from('products').update({quantity:Math.max(0,(QM[id]??0)+d)}).eq('id',id);go('mine')};
const _mi3=VIEWS.mine;VIEWS.mine=async()=>{await _mi3();const s=await myStore();if(!s)return;
const[{data:ps},{data:os}]=await Promise.all([sb.from('products').select('id,quantity').eq('store_id',s.id),sb.from('orders').select('price,status').eq('store_id',s.id)]);
QM=Object.fromEntries((ps||[]).map(p=>[p.id,p.quantity]));const nw=(os||[]).filter(o=>['new','confirmed'].includes(o.status)).length,sales=(os||[]).filter(o=>o.status=='completed').reduce((a,o)=>a+ +o.price,0);
$('#v').insertAdjacentHTML('afterbegin',`<div class=grid style="margin-bottom:12px"><div class=card style="margin:0"><small class=mut>طلبات جديدة</small><h2 style="margin:0">${nw}</h2></div><div class=card style="margin:0"><small class=mut>إجمالي المبيعات</small><h2 style="margin:0">${sales} ج</h2></div></div>`);
document.querySelectorAll('button[onclick^="tg("]').forEach(b=>{const id=b.getAttribute('onclick').match(/'(.+?)'/)[1];b.insertAdjacentHTML('beforebegin',`<div class=row style="align-items:center"><button class="btn s" onclick="qadj('${id}',-1)">−</button><b style="flex:1;text-align:center">${QM[id]??0}</b><button class="btn s" onclick="qadj('${id}',1)">+</button></div>`)})};
VIEWS.dash=async()=>{const nI=new Date().toISOString(),H={count:'exact',head:true},c=q=>q.then(r=>r.count??0);
const[t,a,l,cm,sp]=await Promise.all([c(sb.from('orders').select('*',H)),c(sb.from('orders').select('*',H).is('received_at',null).not('status','in','(completed,cancelled)')),c(sb.from('orders').select('*',H).is('received_at',null).lt('deadline_at',nI).not('status','in','(completed,cancelled)')),c(sb.from('complaints').select('*',H).eq('escalated',true).in('status',['new','reviewing'])),c(sb.from('stores').select('*',H).or(`accepting_orders.eq.false,orders_paused_until.gt.${nI}`))]);
const{data:o}=await sb.from('orders').select('*,products(name),stores(name)').order('created_at',{ascending:false}).limit(5);
const K=(n,t2,g,r)=>`<div class=card onclick="go('${g}')" style="margin:0${r&&n?';border-color:var(--bad)':''}"><small class=mut>${t2}</small><h2 style="margin:4px 0 0">${n}</h2></div>`;
v(`<div class=grid style="margin-bottom:12px">${K(t,'إجمالي المشتريات','aord')}${K(a,'الطلبات النشطة','aord')}${K(l,'متأخرة عن أسبوع','late',1)}${K(cm,'شكاوى مفتوحة','cmp',1)}${K(sp,'محلات موقوفة / إجازة','stores')}</div><button class="btn s" onclick="go('stores')">بحث عن محل بالاسم</button><h3>آخر الطلبات</h3>`+(o||[]).map(x=>oc(x)).join(''))};
document.head.insertAdjacentHTML('beforeend',`<style>
:root{--p:#8E1B3A;--paper:#F7F8FA}
@media(prefers-color-scheme:dark){:root{--paper:#0F1115}body[data-role=admin],body[data-role=super_admin]{--p:#4C86A8}}
body[data-role=customer]{--p:#8E1B3A}body[data-role=merchant]{--p:#F26B1D}body[data-role=admin],body[data-role=super_admin]{--p:#14232B}
.hero{background:var(--p)}.hero p{color:#FFE2B0}
.btn:not(.s):not(.g):not(.r){background:var(--p);color:#fff}
.card,.pc{border-radius:16px;box-shadow:0 1px 4px #0001}
.pr{color:var(--p)}
body[data-role=customer] header,body[data-role=merchant] header{background:var(--card);color:var(--ink);border-bottom:1px solid var(--line)}
body[data-role=customer] header span,body[data-role=merchant] header span{color:var(--p)}
body[data-role=customer] header button,body[data-role=merchant] header button{color:var(--ink);border-color:var(--line)}
body[data-role=customer] nav,body[data-role=merchant] nav{background:var(--card);border-top:1px solid var(--line)}
body[data-role=customer] nav button,body[data-role=merchant] nav button{color:var(--mut)}
body[data-role=customer] nav .on,body[data-role=merchant] nav .on{color:var(--p);box-shadow:inset 0 3px var(--p)}
</style>`);
const _shl=shell;shell=function(){document.body.dataset.role=me.role;_shl()};
const _lv=loginView;loginView=function(){delete document.body.dataset.role;_lv()};
const _sh3=VIEWS.shop;VIEWS.shop=async()=>{await _sh3();$('#v input')?.insertAdjacentHTML('afterend','<div class=card style="background:linear-gradient(120deg,var(--p),#C2415D);color:#fff;border:0"><b style="font-size:18px">عروض الموسم</b><div>كولكشن جديد من أفضل المحلات</div></div><h3 style="margin:4px 0 8px">الأكثر طلباً</h3>')};
const FULL=[...TABS.admin];TABS.super_admin=[...FULL,['team','الفريق']];
const PM={regs:'approve_accounts',aord:'orders',late:'orders',cmp:'complaints',stores:'penalties'};
const _shl2=shell;shell=async function(){if(me.role=='admin'&&!me.perm){const{data}=await sb.from('admin_permissions').select('*').eq('admin_id',me.id).maybeSingle();me.perm=data||{};TABS.admin=FULL.filter(t=>!PM[t[0]]||me.perm[PM[t[0]]])}_shl2()};
const PL=[['approve_accounts','الموافقة على الحسابات'],['orders','الطلبات'],['complaints','الشكاوى'],['penalties','العقوبات والمحلات']];
VIEWS.team=async()=>{const[{data:a},{data:pm}]=await Promise.all([sb.from('profiles').select('id,full_name,username,status').eq('role','admin'),sb.from('admin_permissions').select('*')]),P2=Object.fromEntries((pm||[]).map(p=>[p.admin_id,p]));
v(`<div class=card><b>إضافة عضو إدارة</b><input id=u placeholder="اسم المستخدم (إنجليزي)" autocapitalize=none><input id=n placeholder="الاسم بالكامل"><input id=w type=tel placeholder="رقم واتساب العضو">${PL.map(([k,t])=>`<label style="display:block;margin-bottom:8px"><input type=checkbox id=pm_${k} style="width:auto;margin:0 0 0 8px">${t}</label>`).join('')}<button class=btn onclick=addAdmin()>إضافة وإرسال الرمز</button></div>`+(a||[]).map(x=>{const p=P2[x.id]||{},sus=x.status=='suspended';return `<div class=card><b>${esc(x.full_name)}</b> <span class=tag>${esc(x.username)}</span>${sus?' <span class="tag late">موقوف</span>':''}${PL.map(([k,t])=>`<label style="display:block;margin:6px 0"><input type=checkbox style="width:auto;margin:0 0 0 8px" ${p[k]?'checked':''} onchange="setPerm('${x.id}','${k}',this.checked)">${t}</label>`).join('')}<button class="btn ${sus?'g':'r'}" onclick="admSt('${x.id}','${sus?'approved':'suspended'}')">${sus?'إعادة تفعيل':'إيقاف'}</button></div>`}).join(''))};
const setPerm=async(id,k,x)=>{const{error}=await sb.from('admin_permissions').upsert({admin_id:id,[k]:x});error?er(error):toast('تم الحفظ')};
const admSt=async(id,s)=>{await sb.from('profiles').update({status:s}).eq('id',id);go('team')};
const addAdmin=async()=>{const u=val('u').toLowerCase(),n=val('n'),w=val('w');if(!/^[a-z0-9_.]{3,20}$/.test(u)||!n||!w)return toast('أكمل البيانات (اسم المستخدم بحروف إنجليزية)');
const code=String(Math.floor(100000+Math.random()*900000)),t=supabase.createClient(URL_,KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const{data,error}=await t.auth.signUp({email:mail(u),password:code});if(error||!data.user)return toast(error?.message||'تعذر إنشاء الحساب');
const a=await sb.from('profiles').insert({id:data.user.id,username:u,full_name:n,whatsapp:w,role:'admin',status:'approved'});if(a.error)return toast('تعذر حفظ الحساب');
const pm={admin_id:data.user.id};PL.forEach(([k])=>pm[k]=$('#pm_'+k).checked);await sb.from('admin_permissions').insert(pm);
const msg=`أهلاً ${n} 👋\nتمت إضافتك لفريق إدارة طلبات توكي شوبينج.\nاسم المستخدم: ${u}\nالرمز: ${code}\nغيّر الرمز بعد أول دخول.`;
sheet(`<h3>تمت إضافة ${esc(n)}</h3><p>اسم المستخدم: <b>${esc(u)}</b><br>الرمز: <b>${code}</b></p><a class="btn g" target=_blank href="${wa(w,msg)}">إرسال الرمز بالواتساب</a>`);go('team')};
const _p4=prod;prod=async id=>{await _p4(id);const q=P.quantity;$('#v h3')?.insertAdjacentHTML('beforeend',` <span class=tag>${q<=0?'نفد':q<=3?'أوشك على النفاد ('+q+')':q<=10?'الكمية محدودة ('+q+')':'متوفر'}</span>`);
const{data}=await sb.from('reviews').select('product_stars,comment').eq('product_id',id).not('comment','is',null).order('created_at',{ascending:false}).limit(10);
if(data?.length)$('#v').insertAdjacentHTML('beforeend','<h3>آراء المشترين</h3>'+data.map(r=>`<div class=card>${'★'.repeat(r.product_stars)}<pre>${esc(r.comment)}</pre></div>`).join(''))};
const _sh4=VIEWS.shop;VIEWS.shop=async()=>{await _sh4();const{data}=await sb.from('products').select('id,price,sizes,colors').eq('is_active',true),M=Object.fromEntries((data||[]).map(p=>[p.id,p])),cs=[...document.querySelectorAll('.pc')],inp=$('#v input');if(!inp)return;
cs.forEach(e=>{const p=M[e.getAttribute('onclick').match(/'(.+?)'/)[1]]||{};e.dataset.pr=p.price??0;e.dataset.sz='|'+(p.sizes||[]).join('|')+'|';e.dataset.cl='|'+(p.colors||[]).join('|')+'|'});
const U=k=>[...new Set((data||[]).flatMap(p=>p[k]||[]))],O=k=>U(k).map(s=>`<option>${esc(s)}</option>`).join('');inp.id='q';
inp.insertAdjacentHTML('afterend',`<div class=row><input id=fp type=number placeholder="السعر حتى"><select id=fs><option value="">كل المقاسات</option>${O('sizes')}</select><select id=fc><option value="">كل الألوان</option>${O('colors')}</select></div>`);
const flt=()=>{const q=val('q'),mx=+val('fp')||1e9,s=val('fs'),c=val('fc');cs.forEach(e=>e.hidden=!(e.dataset.n.includes(q)&&+e.dataset.pr<=mx&&(!s||e.dataset.sz.includes('|'+s+'|'))&&(!c||e.dataset.cl.includes('|'+c+'|'))))};
['q','fp','fs','fc'].forEach(i=>{$('#'+i).oninput=flt;$('#'+i).onchange=flt})};
const AK='toki_accts',RL={customer:'زبون',merchant:'تاجر',admin:'إدارة',super_admin:'مدير عام'};
const accs=()=>{try{return JSON.parse(localStorage.getItem(AK)||'{}')}catch{return{}}},asave=a=>{try{localStorage.setItem(AK,JSON.stringify(a))}catch{}};
async function saveAcc(){if(!me)return;const{data:{session}}=await sb.auth.getSession();if(!session)return;const A=accs();if(!A[me.username]&&Object.keys(A).length>=50)return toast('الحد الأقصى 50 حساب على الجهاز');
A[me.username]={n:me.full_name,r:me.role,at:session.access_token,rt:session.refresh_token};asave(A)}
const _shl3=shell;shell=async function(){await _shl3();const h=$('header span');if(h){h.textContent=me.full_name+' ▾';h.style.cursor='pointer';h.onclick=accSheet}saveAcc()};
function accSheet(){const A=accs(),k=Object.keys(A);sheet(`<h3>حساباتي (${k.length}/50)</h3>${k.map(u=>`<div class=row style="align-items:center;margin-bottom:6px"><button class="btn ${u==me?.username?'':'s'}" style="flex:3" onclick="swAcc('${u}')">${esc(A[u].n)} · ${RL[A[u].r]}</button><button class="btn s" style="flex:none;width:44px" onclick="delAcc('${u}')">✕</button></div>`).join('')}<button class="btn g" onclick="addAcc()">+ إضافة حساب</button>`)}
async function swAcc(u){document.getElementById('sh')?.remove();if(me&&u==me.username)return;await saveAcc();const a=accs()[u];if(!a)return;
const{error}=await sb.auth.setSession({access_token:a.at,refresh_token:a.rt});if(error){toast('انتهت جلسة هذا الحساب، سجّل الدخول من جديد');return loginView()}me=null;STORE=null;P=null;boot()}
async function delAcc(u){const A=accs();delete A[u];asave(A);document.getElementById('sh')?.remove();
if(me&&u==me.username){await sb.auth.signOut({scope:'local'});me=null;STORE=null;const k=Object.keys(A);k.length?swAcc(k[0]):loginView()}else accSheet()}
async function addAcc(){document.getElementById('sh')?.remove();await saveAcc();loginView()}
out=async()=>{const u=me?.username,A=accs();if(u){delete A[u];asave(A)}await sb.auth.signOut({scope:'local'});me=null;STORE=null;loginView()};
const _lv2=loginView;loginView=function(){_lv2();const A=accs(),k=Object.keys(A);if(k.length)$('.wrap')?.insertAdjacentHTML('beforeend',`<div class=card><b>الحسابات المحفوظة على هذا الجهاز</b>${k.map(u=>`<button class="btn s" onclick="swAcc('${u}')">${esc(A[u].n)} · ${RL[A[u].r]}</button>`).join('')}</div>`)};
document.head.insertAdjacentHTML('beforeend',`<style>
@keyframes shm{to{background-position:-200% 0}}
.sk{aspect-ratio:3/4;border-radius:16px;background:linear-gradient(90deg,var(--line),var(--card),var(--line));background-size:200% 100%;animation:shm 1.2s infinite}
.ph{position:relative}.ph img{width:100%;aspect-ratio:3/4;object-fit:cover;display:block;background:var(--line)}
.bd{position:absolute;top:8px;inset-inline-start:8px;background:#F0A500;color:#14232B;font-style:normal;font-size:11px;font-weight:800;padding:3px 8px;border-radius:99px}
.bd.out{background:var(--bad);color:#fff;top:auto;bottom:8px}
.pp{position:absolute;bottom:8px;inset-inline-end:8px;background:var(--p);color:#fff;font-style:normal;font-weight:800;font-size:13px;padding:3px 10px;border-radius:99px}
.pc{padding-bottom:10px}.pc b{font-size:14px}.pc small{font-size:12px}
.fl{display:flex;gap:8px;overflow-x:auto;margin-bottom:10px}.fl>*{flex:0 0 130px;margin:0!important}
.ban{background:linear-gradient(120deg,var(--p),#C2415D);color:#fff;border-radius:16px;padding:16px;margin-bottom:12px;display:flex;flex-direction:column;gap:2px}.ban b{font-size:18px}
nav button{font-size:11px}
</style>`);
const SKEL=`<div class=grid>${'<div class=sk></div>'.repeat(6)}</div>`;
const IC={shop:'🛍️',cart:'🛒',my:'📦',cmp:'💬',mine:'👕',add:'➕',sord:'📋',dash:'📊',regs:'👥',aord:'🧾',late:'⏰',stores:'🏬',team:'🧑‍💼'};
const _shl4=shell;shell=async function(){await _shl4();const m=$('#v');if(m&&!m.innerHTML)m.innerHTML=SKEL;
document.querySelectorAll('nav button').forEach(b=>{const k=(b.getAttribute('onclick').match(/'(.+?)'/)||[])[1];b.innerHTML=`<span style="font-size:19px;display:block">${IC[k]||'•'}</span>${b.textContent}`})};
const shrink=f=>new Promise(r=>{if(!f.type.startsWith('image/'))return r(f);const i=new Image(),u=URL.createObjectURL(f);
i.onload=()=>{const s=Math.min(1,1080/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);
c.toBlob(b=>{URL.revokeObjectURL(u);r(b?new File([b],f.name.replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}):f)},'image/jpeg',.8)};i.onerror=()=>r(f);i.src=u});
up=async f=>{if(f.type.startsWith('video/')&&f.size>25e6)throw new Error('video too big');f=await shrink(f);
const path=`${me.id}/${Date.now()}_${f.name.replace(/[^\w.]/g,'')}`,{error}=await sb.storage.from('media').upload(path,f,{cacheControl:'31536000'});if(error)throw error;return sb.storage.from('media').getPublicUrl(path).data.publicUrl};
const _ad=VIEWS.add;VIEWS.add=()=>{_ad();const x=$('#vd');if(x)x.onchange=e=>{if(e.target.files[0]?.size>25e6){toast('الفيديو أكبر من 25 ميجا، اختر فيديو أقصر');e.target.value=''}}};
const _p5=prod;prod=async id=>{await _p5(id);document.querySelectorAll('#v video').forEach(x=>{x.poster=P.images?.[0]||''});document.querySelectorAll('#v .imgs img').forEach(x=>{x.loading='lazy';x.decoding='async'})};
const SC={t:0,d:null};
VIEWS.shop=async()=>{if(SC.d&&Date.now()-SC.t<30000)return drawShop(SC.d);v(SKEL);
const[{data:ps},{data:rk},m]=await Promise.all([sb.from('products').select('id,name,price,images,sizes,colors,quantity,store_id,stores(name)').eq('is_active',true).order('created_at',{ascending:false}),sb.rpc('rank_products'),RTG()]);
SC.d={ps:ps||[],rk:Object.fromEntries((rk||[]).map(r=>[r.product_id,+r.score])),m};SC.t=Date.now();drawShop(SC.d)};
function drawShop({ps,rk,m}){const L=[...ps].sort((a,b)=>(rk[b.id]??0)-(rk[a.id]??0)),hot=new Set(L.filter(p=>(rk[p.id]??0)>0).slice(0,3).map(p=>p.id)),U=k=>[...new Set(ps.flatMap(p=>p[k]||[]))],O=k=>U(k).map(s=>`<option>${esc(s)}</option>`).join('');
v(`<input id=q placeholder="🔍 ابحث عن قطعة"><div class=fl><input id=fp type=number placeholder="السعر حتى"><select id=fs><option value="">كل المقاسات</option>${O('sizes')}</select><select id=fc><option value="">كل الألوان</option>${O('colors')}</select></div><div class=ban><b>عروض الموسم</b><span>كولكشن جديد من أفضل المحلات</span></div><h3 style="margin:6px 0 10px">الأكثر طلباً</h3><div class=grid>${L.map(p=>{const r=m['p'+p.id];return `<div class=pc data-n="${esc(p.name)}" data-pr="${p.price}" data-sz="|${(p.sizes||[]).join('|')}|" data-cl="|${(p.colors||[]).join('|')}|" onclick="prod('${p.id}')"><div class=ph><img src="${esc(p.images?.[0]||'')}" loading=lazy decoding=async alt="">${hot.has(p.id)?'<i class=bd>🔥 الأكثر طلباً</i>':''}${p.quantity<=0?'<i class="bd out">نفد</i>':''}<i class=pp>${p.price} ج</i></div><b>${esc(p.name)}</b><small>${esc(p.stores?.name)}${r?' · ⭐ '+(+r.a).toFixed(1):''}</small></div>`}).join('')}</div>${L.length?'':'<p class=mut>لا توجد منتجات بعد</p>'}`);
const cs=[...document.querySelectorAll('.pc')],flt=()=>{const q=val('q'),mx=+val('fp')||1e9,s=val('fs'),c=val('fc');cs.forEach(e=>e.hidden=!(e.dataset.n.includes(q)&&+e.dataset.pr<=mx&&(!s||e.dataset.sz.includes('|'+s+'|'))&&(!c||e.dataset.cl.includes('|'+c+'|'))))};
['q','fp','fs','fc'].forEach(i=>{$('#'+i).oninput=flt;$('#'+i).onchange=flt})}
