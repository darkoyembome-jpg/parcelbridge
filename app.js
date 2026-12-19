import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';
const db=createClient('https://doqvvptsxiaebdhbndap.supabase.co','sb_publishable_-69ko_CXcUSMWhIjX-CnQA_dA5hka0Q');
const $=id=>document.getElementById(id), msg=t=>$('message').textContent=t;let user=null, generation=0, recovering=false;const redirectTo=location.origin+location.pathname;
function node(tag,text,parent){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
function check(r){if(r.error)throw r.error;return r.data}
async function action(fn){try{await fn()}catch(e){msg('Request failed. Check your input or refresh to try again.')}}
function button(parent,text,fn){const b=node('button',text,parent);b.type='button';b.onclick=()=>action(async()=>{b.disabled=true;try{await fn()}finally{b.disabled=false}});return b}
function showApproval(approval,stale){
  const panel=$('approval');
  panel.replaceChildren();
  if(!approval){
    node('p','Ask the store for its ParcelBridge retailer ID and your parcel reference. You can have one open code at a time.',panel);
    entryForm(panel,'Link a parcel',[
      ['retailer_id','Retailer ID'],['reference','Parcel reference']
    ],async d=>{
      if(stale())throw Error();
      check(await db.from('parcel_approvals').insert({
        retailer_id:d.retailer_id.trim(),reference:d.reference.trim()
      }));
    },'Create 30-minute code');
    return;
  }
  node('h2','Parcel approval',panel);
  node('strong',approval.retailer_name,panel);
  node('p','Parcel reference · '+approval.reference,panel);
  const expired=()=>Date.parse(approval.expires_at)<=Date.now();
  if(!expired()){
    node('p','Check the store and parcel above. Share this code privately with that store only. It can link this parcel once and see delivery requests for it.',panel);
    node('p','Expires '+new Date(approval.expires_at).toLocaleString(),panel);
    const output=node('div','',panel);
    const reveal=button(panel,'Show one-time code',async()=>{
      if(stale()||expired()){await load();return}
      output.replaceChildren();
      node('code',approval.code,output);
      reveal.hidden=true;
      if(globalThis.navigator?.clipboard?.writeText){
        button(output,'Copy code',async()=>{
          if(stale()||expired()){await load();return}
          await navigator.clipboard.writeText(approval.code);
          if(!stale())msg('Code copied. Share it privately with the verified store.');
        });
      }
    });
  }else node('p','This code expired. Clear it to start again.',panel);
  button(panel,expired()?'Clear expired code':'Cancel code',async()=>{
    if(stale())return;
    const rows=check(await db.from('parcel_approvals').delete().eq('expires_at',approval.expires_at).select('expires_at'));
    if(stale())return;
    msg(rows.length?'Code cleared.':'Code already used or removed. Check your shipments.');
    await load();
  });
}

async function createShipment(d){
  const result=await db.from('shipments').insert({
    link_code:d.link_code.trim(),retailer_id:d.retailer_id,reference:d.reference.trim(),
    courier_id:d.courier_id==='none'?null:d.courier_id
  });
  if(result.error){
    msg('Shipment could not be confirmed. Refresh first, then check the code, retailer and parcel reference.');
    return false;
  }
  return true;
}

const testStates={
  draft:['Draft','Entwurf'],shared_test:['Shared in test account','Im Testkonto sichtbar'],
  paid_test:['Payment simulated','Zahlung simuliert'],void_test:['Voided','Storniert']
};
function drawTestInvoice(parent,row,german=false){
  const tr=(en,de)=>german?de:en;
  const stamp=new Date(row.starts_on+'T12:00:00Z');
  const date=d=>d.toLocaleDateString(german?'de-DE':'en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
  const start=date(stamp);
  stamp.setUTCDate(stamp.getUTCDate()+29);
  const end=date(stamp);
  const card=node('article','',parent);
  card.className='invoice-paper';
  node('strong','ParcelBridge',card);
  node('h3',tr('Test invoice','Testrechnung'),card);
  node('p',tr('SIMULATION ONLY · NO PAYMENT DUE','NUR ZUR SIMULATION · KEINE ZAHLUNG FÄLLIG'),card).className='test-only';
  node('small','TEST-'+row.id,card);
  node('p',tr('Retailer · ','Händler · ')+row.retailer_name,card);
  node('p',tr('Status · ','Status · ')+testStates[row.status][german?1:0],card);
  node('p',tr('Pilot access · 30 days','Pilotzugang · 30 Tage'),card);
  node('small',start+' – '+end,card);
  const money=n=>new Intl.NumberFormat(german?'de-DE':'en-IE',{style:'currency',currency:'EUR'}).format(n/100);
  node('p',tr('Example price · ','Beispielpreis · ')+money(row.amount_cents),card);
  node('strong',tr('Amount due · ','Zahlbetrag · ')+money(0),card);
  node('small',tr('For testing only. No payment or tax document is issued.','Nur für Tests. Kein Zahlungsbeleg und keine steuerliche Rechnung.'),card);
  return card;
}
function printTestInvoice(row,german){
  const out=$('printInvoice');
  out.replaceChildren();
  drawTestInvoice(out,row,german);
  document.body.classList.add('invoice-print');
  try{window.print()}finally{
    document.body.classList.remove('invoice-print');
    out.replaceChildren();
  }
}
async function renderBilling({admin=false,orgs,stale}){
  const panel=$(admin?'adminBilling':'storeBilling');
  panel.replaceChildren();
  node('h2','Manual invoice test',panel);
  node('p','€99 example for a 30-day pilot. No email, money transfer or subscription.',panel);
  const info=node('p','',panel);
  info.setAttribute('role','status');
  let rows;
  try{
    let q=db.from('pilot_invoice_tests').select('id,retailer_id,retailer_name,amount_cents,starts_on,status,shared_at,created_at')
      .order('created_at',{ascending:false});
    if(!admin)q=q.eq('retailer_id',orgs[0].id);
    rows=check(await q);
    if(stale())return;
    if(!Array.isArray(rows)||rows.some(r=>!Object.hasOwn(testStates,r.status)||r.amount_cents!==9900||
      (!admin&&(r.retailer_id!==orgs[0].id||!r.shared_at||r.status==='draft'))))throw Error();
  }catch{
    if(!stale())info.textContent='Test invoices unavailable. Refresh to retry.';
    return;
  }
  async function change(row,status,question){
    if(!admin||stale()||!confirm(question))return;
    const result=await db.from('pilot_invoice_tests').update({status})
      .eq('id',row.id).eq('status',row.status).select('id');
    if(stale())return;
    if(result.error||result.data?.length!==1){
      info.textContent='No change confirmed. Refresh and check the current status.';
      return;
    }
    await load();
  }
  if(admin){
    const open=new Set(rows.filter(r=>['draft','shared_test'].includes(r.status)).map(r=>r.retailer_id));
    const choices=orgs.filter(o=>o.kind==='retailer'&&o.verified&&!open.has(o.id));
    if(choices.length){
      entryForm(panel,'New test invoice',[['retailer_id','Verified test retailer',
        [['','Choose a store'],...choices.map(o=>[o.id,o.name+' · '+o.id.slice(0,8)])]]],async d=>{
        if(stale()||!choices.some(o=>o.id===d.retailer_id))return false;
        const result=await db.from('pilot_invoice_tests').insert({retailer_id:d.retailer_id});
        if(result.error){
          info.textContent='Draft not confirmed. Refresh to check for an existing test invoice.';
          return false;
        }
      },'Create test draft');
    }else if(!rows.length)node('p','A verified test retailer is required.',panel);
  }
  if(!rows.length)node('p','No test invoices yet.',panel);
  for(const row of rows){
    const preview=node('div','',panel);
    let german=false;
    const render=()=>{preview.replaceChildren();drawTestInvoice(preview,row,german)};
    render();
    const actions=node('div','',panel);
    actions.className='actions';
    const lang=button(actions,'Deutsch',async()=>{
      german=!german;
      lang.textContent=german?'English':'Deutsch';
      render();
    });
    lang.className='secondary';
    button(actions,'Print test copy',async()=>{if(!stale())printTestInvoice(row,german)}).className='secondary';
    if(!admin)continue;
    if(row.status==='draft')button(actions,'Show in test account',()=>change(row,'shared_test',
      'Show this sample in the test dashboard for '+row.retailer_name+'? No email will be sent.'));
    if(row.status==='shared_test')button(actions,'Simulate payment',()=>change(row,'paid_test',
      'Mark the example as paid in the simulation? No money will move.'));
    if(row.status==='draft'||row.status==='shared_test')button(actions,'Void test invoice',()=>change(row,'void_test',
      'Void this test record? This closes it permanently.')).className='secondary';
  }
}

const updateNames={
  linked:'Parcel linked',assigned:'Courier assigned',
  request_pending:'Delivery change requested',request_accepted:'Instruction accepted',
  request_rejected:'Instruction declined',request_withdrawn:'Request withdrawn',
  receipt_pending:'Locker receipt submitted',receipt_confirmed:'Locker receipt confirmed',
  receipt_declined:'Locker receipt declined'
};
let stopInbox=()=>{};
function renderInbox(viewer,stale){
  const panel=$('inbox');
  const box=node('details','',panel);
  const title=node('summary','Delivery updates',box);
  title.setAttribute('aria-live','polite');
  node('small','Latest status per parcel, request and locker receipt. Checks every minute while this page is visible.',box);
  const controls=node('div','',box);
  controls.className='actions';
  const list=node('div','',box);
  const pages=node('div','',box);
  pages.className='actions';
  let unread=true,page=0,stamp=0,closed=false,busy=false,last='';
  const size=5;
  const stopped=()=>closed||stale();
  const toggle=button(controls,'All updates',async()=>{
    unread=!unread;
    page=0;
    toggle.textContent=unread?'All updates':'Unread only';
    await refresh();
  });
  button(controls,'Check now',()=>refresh()).className='secondary';
  async function mark(row){
    if(stopped())return;
    const result=await db.from('notification_reads').insert({user_id:viewer,event_key:row.event_key});
    if(stopped())return;
    if(result.error&&result.error.code!=='23505'){
      msg('Could not mark this update as read. Its status may have changed.');
    }
    await refresh();
  }
  async function refresh(){
    if(stopped())return;
    const seq=++stamp;
    busy=true;
    try{
      let query=db.from('notification_inbox')
        .select('viewer_id,event_key,kind,label,occurred_at,is_read',{count:'exact'}).eq('viewer_id',viewer);
      if(unread)query=query.eq('is_read',false);
      const response=await query.order('occurred_at',{ascending:false}).order('event_key')
        .range(page*size,(page+1)*size-1);
      if(stopped()||seq!==stamp)return;
      if(page>0&&(response.error?.code==='PGRST103'||response.data?.length===0)){
        page=0;
        return refresh();
      }
      const rows=check(response),count=response.count;
      if(!Array.isArray(rows)||!Number.isSafeInteger(count)||count<rows.length||
        rows.some(r=>r.viewer_id!==viewer||!Object.hasOwn(updateNames,r.kind)||
          typeof r.event_key!=='string'||typeof r.is_read!=='boolean'||(unread&&r.is_read)))throw Error();
      const signature=JSON.stringify([unread,page,count,rows]);
      if(last===signature)return;
      last=signature;
      title.textContent='Delivery updates · '+count+(unread?' unread':' total');
      list.replaceChildren();
      pages.replaceChildren();
      if(!count)node('p',unread?'You’re caught up.':'No updates yet.',list);
      for(const row of rows){
        const item=node('article','',list);
        node('strong',updateNames[row.kind],item);
        node('p',row.label,item);
        node('small',new Date(row.occurred_at).toLocaleString(),item);
        if(row.is_read)node('small','Read',item);
        else button(item,'Mark read',()=>mark(row)).className='secondary';
      }
      if(page>0)button(pages,'Newer',()=>{page--;return refresh()});
      if((page+1)*size<count)button(pages,'Older',()=>{page++;return refresh()});
    }catch{
      if(stopped()||seq!==stamp)return;
      last='';
      title.textContent='Delivery updates unavailable';
      list.replaceChildren();
      pages.replaceChildren();
      node('p','Use Check now to retry.',list);
    }finally{if(seq===stamp)busy=false}
  }
  const poll=()=>{if(!document.hidden&&!busy&&!stopped())void refresh()};
  const timer=window.setInterval?.(poll,60000);
  document.addEventListener?.('visibilitychange',poll);
  stopInbox=()=>{
    closed=true;
    window.clearInterval?.(timer);
    document.removeEventListener?.('visibilitychange',poll);
    panel.replaceChildren();
  };
  void refresh();
}

function responseTime(seconds){
  if(seconds===null)return 'No data';
  if(seconds<60)return '< 1 min';
  const minutes=Math.round(seconds/60);
  if(minutes<60)return minutes+' min';
  const hours=Math.floor(minutes/60);
  if(hours>=24)return Math.floor(hours/24)+' d '+hours%24+' h';
  return hours+' h '+minutes%60+' min';
}

function renderMetrics(org,stale){
  const panel=$('metrics');
  node('h2','Delivery changes',panel);
  const controls=node('div','',panel);
  controls.className='actions';
  const month=node('input','',node('label','Request month (UTC)',controls));
  month.type='month';
  month.placeholder='YYYY-MM';
  const result=node('div','',panel);
  result.setAttribute('aria-live','polite');
  let version=0;
  async function display(period){
    const stamp=++version;
    if(stale())return;
    result.replaceChildren();
    if(period!=='all'&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)){
      node('p','Enter a month as YYYY-MM.',result);
      return;
    }
    node('p','Loading delivery changes…',result);
    try{
      const data=check(await db.from('retailer_request_metrics').select(
        'retailer_id,period_key,total,parcels,pending,unassigned,withdrawn,accepted,rejected,timed,median_seconds'
      ).eq('retailer_id',org.id).eq('period_key',period).maybeSingle());
      if(stale()||stamp!==version)return;
      result.replaceChildren();
      node('h3',period==='all'?'All requests':'Submitted in '+period+' · UTC',result);
      if(data===null){
        node('p','No delivery changes requested in this period.',result);
        return;
      }
      const {total,parcels,pending,unassigned,withdrawn,accepted,rejected,timed,median_seconds}=data;
      const valid=v=>Number.isSafeInteger(v)&&v>=0;
      const decisions=accepted+rejected;
      if(data.retailer_id!==org.id||data.period_key!==period||
        ![total,parcels,pending,unassigned,withdrawn,accepted,rejected,timed].every(valid)||
        !parcels||parcels>total||unassigned>pending||pending+withdrawn+decisions!==total||
        timed>decisions||(timed?!valid(median_seconds):median_seconds!==null))throw Error();
      const grid=node('div','',result);
      grid.className='metric-grid';
      function tile(label,value,detail){
        const box=node('div','',grid);
        node('span',label,box);
        node('strong',String(value),box);
        node('small',detail,box);
      }
      tile('Change requests',total,parcels===1?'1 parcel':parcels+' parcels');
      tile('Awaiting a decision',pending,(pending-unassigned)+' with a courier · '+unassigned+' unassigned');
      tile('Acceptance rate',decisions?(accepted*100/decisions).toFixed(1)+'%':'No decisions',
        accepted+' accepted · '+rejected+' rejected');
      tile('Median response',responseTime(median_seconds),timed+' of '+decisions+' decisions timed');
      if(unassigned){
        const alert=node('p','Assign a courier under Assigned shipments for '+unassigned+
          (unassigned===1?' pending request.':' pending requests.'),result);
        alert.className='notice';
      }
      node('p','Withdrawn requests · '+withdrawn,result);
      const details=node('details','',result);
      node('summary','How these numbers are calculated',details);
      node('p','Requests are grouped by submission month and show their current status. Revisions count as separate requests. Acceptance is the share of accepted requests among courier decisions.',details);
      node('p','Response time starts when both the request and the courier assignment exist. The median is the middle response time. Decisions with missing timestamps are excluded. Acceptance does not confirm delivery.',details);
    }catch{
      if(stale()||stamp!==version)return;
      result.replaceChildren();
      node('p','Delivery metrics unavailable. Refresh the workspace to retry.',result);
    }
  }
  month.onchange=()=>display(month.value||'all');
  button(controls,'All time',()=>{month.value='';return display('all')}).className='secondary';
  return display('all');
}

function renderStatement(org,stale){
  const panel=$('statement');
  node('h2','Locker settlement preview',panel);
  node('p','Simulated fees for confirmed handoffs only. No payments are due or processed.',panel);
  const controls=node('div','',panel);
  controls.className='actions';
  const label=node('label','Confirmation month (UTC)',controls);
  const month=node('input','',label);
  month.type='month';
  month.placeholder='YYYY-MM';
  const result=node('div','',panel);
  result.setAttribute('aria-live','polite');
  let version=0;
  const money=cents=>'€'+(cents/100).toFixed(2);
  const balance=(earned,owed)=>earned===owed?'Balanced · €0.00':
    earned>owed?'Net to receive · '+money(earned-owed):'Net to pay · '+money(owed-earned);
  async function display(period){
    const stamp=++version;
    if(stale())return;
    result.replaceChildren();
    node('p','Loading statement…',result);
    try{
      const data=check(await db.from('locker_statements').select('courier_id,period_key,partners')
        .eq('courier_id',org.id).eq('period_key',period).maybeSingle());
      if(stale()||stamp!==version)return;
      if(data!==null&&(data.courier_id!==org.id||data.period_key!==period||!Array.isArray(data.partners)))throw Error();
      const partners=data?.partners||[];
      let earned=0,owed=0,count=0;
      const seen=new Set();
      for(const row of partners){
        if(!row.id||row.id===org.id||seen.has(row.id)||typeof row.name!=='string'||
            ![row.earned,row.owed,row.confirmed].every(v=>Number.isSafeInteger(v)&&v>=0)||!row.confirmed)throw Error();
        seen.add(row.id);
        earned+=row.earned;owed+=row.owed;count+=row.confirmed;
      }
      if(![earned,owed,count].every(Number.isSafeInteger))throw Error();
      result.replaceChildren();
      node('h3',period==='all'?'All time':period+' · UTC',result);
      if(!count){
        node('p','No confirmed locker handoffs for this period.',result);
        return;
      }
      const totals=node('div','',result);
      totals.className='statement-totals';
      node('strong',balance(earned,owed),totals);
      node('p','Earned as host · '+money(earned),totals);
      node('p','Owed as sender · '+money(owed),totals);
      node('small','Confirmed handoffs · '+count,totals);
      node('h3','By partner',result);
      for(const row of partners){
        const item=node('article','',result);
        node('strong',row.name,item);
        node('small','Partner ID · '+row.id,item);
        node('p',balance(row.earned,row.owed),item);
        node('small','Earned '+money(row.earned)+' · Owed '+money(row.owed)+' · Confirmed '+row.confirmed,item);
      }
    }catch{
      if(stale()||stamp!==version)return;
      result.replaceChildren();
      node('p','Statement unavailable. Refresh the workspace to retry.',result);
    }
  }
  month.onchange=()=>{
    if(!month.value)return display('all');
    if(/^\d{4}-(0[1-9]|1[0-2])$/.test(month.value))return display(month.value);
    version++;
    result.replaceChildren();
    node('p','Enter a month as YYYY-MM.',result);
  };
  button(controls,'All time',()=>{month.value='';return display('all')}).className='secondary';
  return display('all');
}

function renderLockers(org,receipts,shipments,latest,stale){
  const panel=$('lockers');
  node('h2','Partner locker receipts',panel);
  node('p','Test records only. No locker is booked and no money moves.',panel);
  node('p','Your courier ID · '+org.id,panel);
  node('p','Give this ID to a partner who needs you to confirm a test handoff.',panel);
  const own=receipts.filter(r=>r.host_id===org.id||r.sender_id===org.id);
  const active=new Set(own.filter(r=>r.status!=='declined').map(r=>r.shipment_id));
  const eligible=[...shipments.values()].filter(s=>{
    const d=latest.get(s.id);
    return s.courier_id===org.id && d?.status==='accepted' &&
      d.allow_partner_locker===true && !active.has(s.id);
  });
  if(eligible.length){
    entryForm(panel,'Record a test handoff',[
      ['shipment_id','Eligible shipment',[['','Choose a shipment'],...eligible.map(s=>[s.id,s.reference])]],
      ['host_id','Partner courier ID']
    ],async d=>{
      const host=d.host_id.trim().toLowerCase();
      if(stale())return false;
      if(host===org.id||!host){
        msg('Enter the ID of a different verified courier.');
        return false;
      }
      const shipment=eligible.find(s=>s.id===d.shipment_id);
      if(!shipment)return false;
      if(!confirm('Send a test receipt for '+shipment.reference+' to courier '+host+'?'))return false;
      const response=await db.from('locker_receipts').insert({
        shipment_id:shipment.id,request_id:latest.get(shipment.id).id,sender_id:org.id,host_id:host
      });
      if(stale())return false;
      if(response.error){
        msg('Receipt could not be verified. Refresh, then check the partner ID and latest permission.');
        return false;
      }
    },'Send test receipt');
  }else{
    node('p','New receipts require an accepted instruction with partner locker permission and no active receipt.',panel);
  }
  if(!own.length)node('p','No locker receipts yet.',panel);
  for(const r of own){
    const host=r.host_id===org.id;
    const a=node('article','',panel);
    node('strong',(host?'From '+r.sender_name:'To '+r.host_name)+' · '+r.status,a);
    node('p','Receipt ID · '+r.id,a);
    if(!host&&shipments.has(r.shipment_id))node('p','Shipment · '+shipments.get(r.shipment_id).reference,a);
    node('small','Submitted '+new Date(r.created_at).toLocaleString(),a);
    if(r.decided_at)node('small','Decision recorded '+new Date(r.decided_at).toLocaleString(),a);
    if(r.status==='confirmed'&&Number.isInteger(r.fee_cents)){
      node('p','Simulated service fee · €'+(r.fee_cents/100).toFixed(2),a);
    }
    if(!host||r.status!=='pending')continue;
    node('p','Check the receipt ID with the sending courier before confirming.',a);
    const actions=node('div','',a);
    actions.className='actions';
    for(const status of ['confirmed','declined']){
      const label=status==='confirmed'?'Confirm receipt':'Decline receipt';
      button(actions,label,async()=>{
        if(stale()||!confirm(label+' from '+r.sender_name+'? This decision is final.'))return;
        const result=await db.from('locker_receipts').update({status})
          .eq('id',r.id).eq('host_id',org.id).eq('status','pending').select('id');
        if(stale())return;
        if(result.error)msg('Could not record this decision. Check that the latest request still permits a partner locker.');
        else msg(result.data?.length===1?'Receipt '+status+'.':'No change. Check the latest receipt status.');
        await load();
      });
    }
  }
}

const reasons={
  pickup_unavailable:'Pickup unavailable',
  outside_service_area:'Outside service area',
  too_late:'Too late to change delivery',
  needs_detail:'More detail needed',
  other:'Other'
};

async function load(){
  const expected=generation+1;
  try{await renderDashboard()}
  catch(error){
    if(expected!==generation)return;
    if(user&&!recovering&&$('workspace').hidden){
      $('admin').hidden=true;
      $('adminTools').replaceChildren();
      $('adminOrgs').replaceChildren();
      $('mfaPanel').replaceChildren();
      $('workspaceTitle').textContent='Unable to load your dashboard';
      $('profileCard').hidden=$('businessCard').hidden=true;
      $('requests').parentElement.hidden=$('shipments').parentElement.hidden=true;
      $('workspace').hidden=false;
    }
    throw error;
  }
}
async function renderDashboard(){
  stopInbox();
  const n=++generation, u=user;
  if(!u||recovering)return;
  const stale=()=>n!==generation||user?.id!==u.id;
  // Hide old controls before rechecking access, including failed refreshes.
  $('workspace').hidden=$('admin').hidden=true;
  for(const id of ['adminBilling','storeBilling','metrics','statement','lockers','approval','adminTools','adminOrgs','mfaPanel','requests','shipments','retailerTools','identity','business'])
    $(id).replaceChildren();
  $('profile').reset();
  const admins=check(await db.from('platform_admins').select('user_id').eq('user_id',u.id));
  if(stale())return;
  if(admins.length){
    const assurance=check(await db.auth.mfa.getAuthenticatorAssuranceLevel());
    if(stale())return;
    $('admin').hidden=false;
    renderMfa(assurance,u,n);
    $('adminBusinesses').hidden=assurance.currentLevel!=='aal2';
    if(assurance.currentLevel!=='aal2')return;
    const orgs=check(await db.from('organizations').select('id,name,kind,verified,listed_for_assignment'));
    if(stale())return;
    if(!orgs.length)node('p','No businesses registered yet.',$('adminOrgs'));
    renderAdminTools(assurance,orgs);
    void renderBilling({admin:true,orgs,stale});
    {
      const shipments=check(await db.from('shipments').select('id,reference,courier_id').is('courier_id',null));if(n!==generation||user?.id!==u.id)return;const couriers=orgs.filter(o=>o.verified&&o.kind==='courier').map(o=>[o.id,o.name]);if(shipments.length&&couriers.length)entryForm($('adminTools'),'Assign unassigned shipment',[['id','Shipment',shipments.map(s=>[s.id,s.reference])],['courier_id','Courier',couriers]],async d=>{const rows=check(await db.from('shipments').update({courier_id:d.courier_id}).eq('id',d.id).is('courier_id',null).select('id'));if(rows.length!==1)throw Error('Shipment was not assigned. Refresh and retry.');});}for(const org of orgs){const a=node('article','',$('adminOrgs'));node('strong',org.name+' · '+org.kind,a);node('p',org.verified?'Verified':'Pending',a);if(org.verified && org.kind==='courier' && assurance.currentLevel==='aal2'){
    button(a,org.listed_for_assignment?'Remove from retailer directory':'List for retailer assignment',async()=>{
      const rows=check(await db.from('organizations').update({listed_for_assignment:!org.listed_for_assignment})
        .eq('id',org.id).eq('verified',true).eq('listed_for_assignment',org.listed_for_assignment).select('id'));
      msg(rows.length?'Directory updated.':'No change. Check the latest listing.');
      await load();
    });
  }
  if(!org.verified&&assurance.currentLevel==='aal2')button(a,'Verify business',async()=>{const rows=check(await db.from('organizations').update({verified:true}).eq('id',org.id).select('id'));msg(rows.length?'Business verified.':'Verification denied.');await load()});}return;}
  const [memberships,organizations]=await Promise.all([
    db.from('memberships').select('organization_id').eq('user_id',u.id),
    db.from('organizations').select('id,name,kind,verified')
  ]);
  if(stale())return;
  const members=check(memberships), orgs=check(organizations), org=orgs[0];
  const verified=members.length===1 && orgs.length===1 &&
    org.verified && org.id===members[0].organization_id && ['retailer','courier'].includes(org.kind);
  const role=verified?org.kind:members.length||orgs.length?'pending':'recipient';
  $('workspaceTitle').textContent=({
    recipient:'Recipient dashboard', retailer:'Retailer dashboard',
    courier:'Courier dashboard',pending:'Business verification pending'
  })[role];
  $('identity').textContent=(u.email||'Signed in')+' · Account ID: '+u.id;
  $('profileCard').hidden=role!=='recipient';
  $('businessCard').hidden=role==='recipient';
  $('requests').parentElement.hidden=$('shipments').parentElement.hidden=role==='pending';
  if(org)node('p',org.name+' · '+org.kind,$('business'));
  if(role==='pending'){
    node('p','Shipment access requires a verified business membership.',$('business'));
    $('workspace').hidden=false;
    return;
  }
  const scope={recipient:'recipient_id',courier:'courier_id',retailer:'retailer_id'}[role];
  const owner=role==='recipient'?u.id:org.id;
  const [profile,ships,requests,directory,approval,receipts]=await Promise.all([
    role==='recipient'?db.from('profiles').select('display_name,preferences,locale').eq('user_id',u.id).maybeSingle():null,
    db.from('shipments').select('id,reference,courier_id'+(role==='courier'?'':','+scope))
      .eq(scope,owner).order('created_at',{ascending:false}),
    db.from('delivery_requests').select('id,shipment_id,instruction,allow_partner_locker,status,decline_reason,created_at,decided_at')
      .order('created_at',{ascending:false}),
    role==='retailer'?db.from('assignable_couriers').select('id,name').order('name'):null,
    role==='recipient'?db.from('parcel_approvals').select('code,retailer_name,reference,expires_at').maybeSingle():null,
    role==='courier'?db.from('locker_receipts')
      .select('id,shipment_id,sender_id,host_id,sender_name,host_name,status,created_at,decided_at,fee_cents')
      .order('created_at',{ascending:false}):null
  ]);
  if(stale())return;
  const shipments=check(ships).filter(x=>x[scope]===owner);
  const byId=new Map(shipments.map(x=>[x.id,x]));
  const history=check(requests).filter(x=>byId.has(x.shipment_id));
  const latest=new Map();
  for(const item of history){
    if(!latest.has(item.shipment_id)||item.status==='pending')latest.set(item.shipment_id,item);
  }
  if(role==='courier'){
    void renderStatement(org,stale);
    if(receipts.error)node('p','Locker receipts are unavailable. Refresh to retry.',$('lockers'));
    else renderLockers(org,receipts.data||[],byId,latest,stale);
  }
  let savedPreference='';
  const options=directory?check(directory).map(c=>[c.id,c.name]):[];
  if(profile){
    showApproval(check(approval),stale);
    const p=check(profile);
    savedPreference=p?.preferences?.trim()||'';
    for(const k of ['display_name','preferences','locale'])
      $('profile').elements[k].value=p?.[k]??(k==='locale'?'en':'');
  }
  if(role==='retailer'){
    void renderMetrics(org,stale);
    void renderBilling({orgs:[org],stale});
    node('p','Your retailer ID · '+org.id,$('retailerTools'));
    node('p','Give this ID and the exact parcel reference to the recipient. Ask them to create a one-time code in their dashboard.', $('retailerTools'));
    entryForm($('retailerTools'),'Create shipment',[
      ['link_code','One-time parcel code'],['reference','Parcel reference'],
      ['courier_id','Courier',[['none','Assign later'],...options]]
    ],d=>createShipment({...d,retailer_id:org.id}));
    if(!options.length)node('p','No couriers listed yet. You can assign one later.',$('retailerTools'));
  }
  if(!shipments.length)node('p','No shipments assigned yet.',$('shipments'));
  for(const x of shipments){
    const a=node('article','',$('shipments'));
    node('strong',x.reference,a);
    node('p',x.courier_id?'Courier assigned':'Awaiting courier assignment',a);
    if(role==='retailer'&&!x.courier_id&&options.length){
      entryForm(a,'Assign courier',[['courier_id','Courier',[['','Choose a courier'],...options]]],async d=>{
        const rows=check(await db.from('shipments').update({courier_id:d.courier_id})
          .eq('id',x.id).eq('retailer_id',org.id).is('courier_id',null).select('id'));
        if(rows.length!==1)throw Error();
      });
    }
    const current=latest.get(x.id);
    if(current){
      const summary=node('div','',a);
      summary.className='request-status '+current.status;
      const prompt={
        pending:!x.courier_id
          ?(role==='retailer'?'Assign a courier to review this request.':'Waiting for the store to assign a courier.')
          :(role==='courier'?'Review this request under Delivery requests.':'Waiting for the courier to respond.'),
        accepted:'The courier accepted the instruction. Delivery is still unconfirmed.',
        rejected:'The courier declined the instruction.'+(current.decline_reason?' '+reasons[current.decline_reason]+'.':''),
        withdrawn:'The recipient withdrew this request.'
      };
      node('strong','Latest request · '+current.status,summary);
      node('p',prompt[current.status]||'Refresh to see the latest decision.',summary);
    }
    if(role!=='recipient')continue;
    if(current?.status==='pending'){
      node('p','You can withdraw this under Delivery requests.',a);
      continue;
    }
    const form=node('form','',a);
    const input=node('textarea','',node('label','Delivery instruction',form));
    input.maxLength=1000;
    input.required=true;
    input.oninput=()=>input.setCustomValidity('');
    if(savedPreference){
      const use=button(form,'Use saved preferences',async()=>{
        if(stale()||(input.value.trim()&&!confirm('Replace your draft with your saved preferences?')))return;
        input.value=savedPreference;
        input.setCustomValidity('');
        input.focus();
      });
      use.className='secondary';
    }
    node('p','Review before sending. The store and assigned courier can read this instruction. Leave out passwords and access codes.',form);
    const consent=node('label','',form);
    const locker=node('input','',consent);
    locker.type='checkbox';
    locker.checked=false;
    node('span','Allow the courier to use a verified partner locker for this request. The partner sees a receipt without your delivery instructions.',consent);
    const submit=node('button','Submit request',form);
    form.onsubmit=e=>{
      e.preventDefault();
      if(stale()||submit.disabled)return;
      if(!input.value.trim()){
        input.setCustomValidity('Enter delivery instructions.');
        return input.reportValidity();
      }
      action(async()=>{
        submit.disabled=true;
        try{
          const result=await db.from('delivery_requests').insert({shipment_id:x.id,instruction:input.value.trim(),allow_partner_locker:locker.checked});
          if(stale())return;
          if(result.error?.code==='23505'){
            msg('There is already a pending request. Review it under Delivery requests.');
          }else{
            check(result);
            msg('Request submitted.');
          }
          await load();
        }finally{submit.disabled=false}
      });
    };
  }
  if(!history.length)node('p','No delivery requests yet.',$('requests'));
  for(const x of history){
    const a=node('article','',$('requests'));
    node('strong',byId.get(x.shipment_id).reference+' · '+x.status,a);
    node('p',x.instruction,a);
    node('small',x.allow_partner_locker?'Partner locker allowed':'Partner locker not authorised',a);
    if(x.created_at)node('small','Submitted '+new Date(x.created_at).toLocaleString(),a);
    if(x.decline_reason)node('p',reasons[x.decline_reason]||'Other',a);
    if(x.decided_at)node('small','Decision recorded '+new Date(x.decided_at).toLocaleString(),a);
    if(x.status!=='pending')continue;
    async function decide(status,reason){
      if(stale())return;
      const changes={status};
      if(reason)changes.decline_reason=reason;
      const rows=check(await db.from('delivery_requests').update(changes)
        .eq('id',x.id).eq('status','pending').select('id'));
      if(stale())return;
      msg(rows.length===1?'Request '+status+'.':'No change. Check the latest request status.');
      await load();
    }
    if(role==='recipient')button(a,'Withdraw request',async()=>{
      if(confirm('Withdraw this pending delivery request?'))await decide('withdrawn');
    });
    if(role==='courier'){
      button(a,'Accept',()=>decide('accepted'));
      const select=node('select','',node('label','Reason for rejection (optional)',a));
      for(const [key,label] of [['','No reason selected'],...Object.entries(reasons)])
        node('option',label,select).value=key;
      button(a,'Reject',()=>decide('rejected',select.value));
    }
  }
  renderInbox(u.id,stale);
  $('workspace').hidden=false;
}

function renderMfa(assurance,u,n){const panel=$('mfaPanel');panel.replaceChildren();if(assurance.currentLevel==='aal2'){node('p','Two-factor authentication active.',panel);return;}node('h2','Administrator security',panel);button(panel,'Set up or verify authenticator',async()=>{const factors=check(await db.auth.mfa.listFactors());if(user?.id!==u.id||generation!==n)return;let factor=factors.totp.find(x=>x.status==='verified');panel.replaceChildren();if(!factor){const enrolled=check(await db.auth.mfa.enroll({factorType:'totp',friendlyName:'ParcelBridge administrator'}));if(user?.id!==u.id||generation!==n)return;factor=enrolled;node('p','Add this setup key manually in your authenticator app. Keep it private.',panel);node('code',enrolled.totp.secret,panel);}const f=document.createElement('form');panel.append(f);const l=node('label','Six-digit authenticator code',f),input=document.createElement('input');input.required=true;input.inputMode='numeric';input.autocomplete='one-time-code';input.pattern='[0-9]{6}';l.append(input);const b=node('button','Verify code',f);f.onsubmit=e=>{e.preventDefault();action(async()=>{if(user?.id!==u.id||generation!==n)return;b.disabled=true;try{check(await db.auth.mfa.challengeAndVerify({factorId:factor.id,code:input.value}));if(user?.id!==u.id||generation!==n)return;panel.replaceChildren();msg('Two-factor verification completed.');await load()}finally{b.disabled=false}})};});}
function entryForm(parent,title,fields,submit,label='Save'){
  const renderVersion=generation;
  const owner=user?.id;
  const inactive=()=>generation!==renderVersion||!owner||user?.id!==owner||recovering;
  node('h2',title,parent);const f=document.createElement('form');parent.append(f);for(const [name,label,options] of fields){const l=node('label',label,f),i=document.createElement(options?'select':'input');i.name=name;i.required=true;if(options){for(const [value,text] of options){const o=node('option',text,i);o.value=value}}else i.maxLength=100;if(name==='link_code'){i.autocomplete='off';i.spellcheck=false}l.append(i)}const b=node('button',label,f);f.onsubmit=e=>{e.preventDefault();if(inactive()||b.disabled)return;
  action(async()=>{
    b.disabled=true;
    try{
      const saved=await submit(Object.fromEntries(new FormData(f)));
      if(saved===false||inactive())return;
      msg('Saved.');
      await load();
    }finally{b.disabled=false}
  })};
}
function renderAdminTools(assurance,orgs){const p=$('adminTools');p.replaceChildren();if(assurance.currentLevel!=='aal2')return;const opts=orgs.map(o=>[o.id,o.name]);entryForm(p,'Register business',[['name','Business name'],['kind','Business type',[['retailer','Retailer'],['courier','Courier']]]],async d=>check(await db.from('organizations').insert(d)));if(opts.length)entryForm(p,'Assign existing account',[['organization_id','Business',opts],['user_id','Account UUID']],async d=>check(await db.from('memberships').insert(d)));const retailers=orgs.filter(o=>o.verified&&o.kind==='retailer').map(o=>[o.id,o.name]);const couriers=orgs.filter(o=>o.verified&&o.kind==='courier').map(o=>[o.id,o.name]);if(retailers.length)entryForm(p,'Create assigned shipment',[['link_code','One-time parcel code'],['reference','Parcel reference'],['retailer_id','Retailer',retailers],['courier_id','Courier',[['none','Not assigned'],...couriers]]],createShipment);}
// Clear private content synchronously. Defer API calls until the auth callback finishes.
function session(s){
  const next=s?.user||null;
  const changed=user?.id!==next?.id;
  const version=++generation;
  stopInbox();
  $('workspace').hidden=$('admin').hidden=$('adminBusinesses').hidden=true;
  $('profileCard').hidden=$('businessCard').hidden=true;
  for(const id of ['adminBilling','storeBilling','metrics','statement','lockers','approval','adminTools','retailerTools','mfaPanel',
      'adminOrgs','shipments','requests','business','identity'])$(id).replaceChildren();
  $('workspaceTitle').textContent='Your workspace';
  $('profile').reset();
  $('reset').reset();
  if(changed){
    msg('');
    $('auth').reset();
  }
  user=next;
  if(!user)recovering=false;
  $('recovery').hidden=!recovering;
  $('landing').hidden=!!user;
  $('logout').hidden=!user;
  if(user&&!recovering)setTimeout(()=>{
    if(version===generation&&user?.id===next.id)action(load);
  },0);
}
$('start').onclick=()=>$('account').scrollIntoView({behavior:'smooth'});$('auth').onsubmit=e=>{e.preventDefault();const f=e.currentTarget, data=new FormData(f), signup=e.submitter?.value==='signup';action(async()=>{for(const b of f.querySelectorAll('button'))b.disabled=true;try{const credentials={email:data.get('email'),password:data.get('password')};const result=check(await (signup?db.auth.signUp({...credentials,options:{emailRedirectTo:redirectTo}}):db.auth.signInWithPassword(credentials)));f.reset();msg(signup&&!result.session?'Check your email to confirm your account.':'Signed in.')}finally{for(const b of f.querySelectorAll('button'))b.disabled=false}})};
$('profile').onsubmit=e=>{e.preventDefault();const f=new FormData(e.currentTarget);action(async()=>{const id=user.id;const values={display_name:f.get('display_name'),preferences:f.get('preferences'),locale:f.get('locale')};const existing=check(await db.from('profiles').select('user_id').eq('user_id',id).maybeSingle());
if(user?.id!==id)return;
const rows=check(await (existing?db.from('profiles').update(values).eq('user_id',id):db.from('profiles').insert({...values,user_id:id})).select('user_id'));
if(rows.length!==1)throw Error();msg('Preferences saved.');await load()})};$('logout').onclick=()=>action(async()=>{check(await db.auth.signOut());msg('Signed out.')});$('refresh').onclick=()=>action(load);$('adminRefresh').onclick=()=>action(load);function emailAction(id,fn){$(id).onclick=()=>action(async()=>{const field=$('auth').elements.email;if(!field.reportValidity())return;$(id).disabled=true;try{const result=await fn(field.value);if(result.error&&(!result.error.status||result.error.status===429||result.error.status>=500))throw Error('Email service temporarily unavailable. Please try again later.');msg('If the address is eligible, an email will arrive shortly. Check your inbox and spam folder.');}finally{$(id).disabled=false}})}
emailAction('forgot',email=>db.auth.resetPasswordForEmail(email,{redirectTo}));
emailAction('resend',email=>db.auth.resend({type:'signup',email,options:{emailRedirectTo:redirectTo}}));
$('reset').onsubmit=e=>{e.preventDefault();const f=e.currentTarget,d=new FormData(f);action(async()=>{if(!recovering||!user)throw Error('Open a valid recovery email first.');if(d.get('password')!==d.get('confirm'))throw Error('Passwords do not match.');check(await db.auth.updateUser({password:d.get('password')}));check(await db.auth.signOut());recovering=false;f.reset();msg('Password updated. Please sign in again.');session(null);})};
db.auth.onAuthStateChange((event,s)=>{
  if(event==='PASSWORD_RECOVERY')recovering=true;
  else if(user?.id!==s?.user?.id)recovering=false;
  session(s);
});
