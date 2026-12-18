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
