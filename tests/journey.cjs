// One shared fictional data set and distinct JS contexts for each signed-in person.
// Tests the actual dashboard handlers and their API payloads. Does not emulate Postgres RLS.
const assert=require('node:assert/strict');
const harness=require('./harness.cjs');
const state={events:[],reads:new Set(),approval:null,shipments:[],requests:[],receipts:[]};
const store={kind:'retailer',id:'store',verified:true,name:'Test store'};
const courier={kind:'courier',id:'partner',verified:true,name:'Test courier'};
const host={...courier,id:'host',name:'Partner lockers'};
const preference='Leave at reception';
const errors=[];
function client(id,org){
  let onAuth,poll;
  const db={
    auth:{onAuthStateChange(fn){onAuth=fn}},
    from(table){
      let operation='read',values;
      const filters=[];let start=0,end=0;
      const matches=row=>filters.every(([key,value])=>row[key]===value);
      const query={
        range(a,b){start=a;end=b;return query},select(){return query},order(){return query},maybeSingle(){return query},
        eq(key,value){filters.push([key,value]);return query},
        is(key,value){return query.eq(key,value)},
        insert(data){operation='insert';values=data;return query},
        update(data){operation='update';values=data;return query},
        then(resolve,reject){
          try{resolve(execute())}catch(e){errors.push(e);reject(e)}
        }
      };
      function execute(){
        if(table==='notification_inbox'){
          assert.equal(Object.fromEntries(filters).viewer_id,id);
          if(state.failInbox)return {error:{code:'offline'}};
          const rows=state.events.map(r=>({...r,is_read:state.reads.has(id+r.event_key)})).filter(matches);
          if(state.wrongViewer)return {data:[{...rows[0],viewer_id:'other'}],count:1};
          return {data:rows.slice(start,end+1),count:rows.length};
        }
        if(table==='notification_reads'){
          assert.equal(operation,'insert');
          assert.equal(values.user_id,id);
          assert.ok(state.events.some(r=>r.viewer_id===id&&r.event_key===values.event_key));
          state.reads.add(id+values.event_key);
          return {data:null};
        }
        if(table==='retailer_request_metrics'){
          assert.equal(org.kind,'retailer');
          const {retailer_id,period_key}=Object.fromEntries(filters);
          assert.equal(retailer_id,org.id);
          const shipments=state.shipments.filter(s=>s.retailer_id===org.id);
          const requests=state.requests.filter(r=>shipments.some(s=>s.id===r.shipment_id));
          if(!requests.length||period_key==='2026-11')return {data:null};
          const count=status=>requests.filter(r=>r.status===status).length;
          const accepted=count('accepted'),rejected=count('rejected'),timed=accepted+rejected;
          const pending=count('pending');
          return {data:{retailer_id:state.wrongStore?'other':org.id,period_key,total:requests.length,
            parcels:new Set(requests.map(r=>r.shipment_id)).size,pending,
            unassigned:shipments[0].courier_id?0:pending,withdrawn:count('withdrawn'),
            accepted,rejected,timed,median_seconds:timed?180:null}};
        }
        if(table==='locker_statements'){
          assert.equal(org.kind,'courier');
          const {courier_id,period_key}=Object.fromEntries(filters);
          assert.equal(courier_id,org.id);
          assert.ok(period_key);
          if(state.wrongOrg)return {data:{courier_id:'someone-else',period_key,partners:[]}};
          const rows=state.receipts.filter(r=>r.status==='confirmed'&&
            [r.host_id,r.sender_id].includes(org.id)&&(period_key==='all'||period_key==='2026-12'));
          if(!rows.length)return {data:null};
          const partners=rows.map(r=>org.id===r.host_id?
            {id:r.sender_id,name:r.sender_name,earned:r.fee_cents,owed:0,confirmed:1}:
            {id:r.host_id,name:r.host_name,owed:r.fee_cents,earned:0,confirmed:1});
          return {data:{courier_id,period_key,partners}};
        }
        const data={
          pilot_invoice_tests:[],profiles:{preferences:preference},memberships:org?[{organization_id:org.id,user_id:id}]:[],
          organizations:org?[org]:[],platform_admins:[],assignable_couriers:[courier],
          shipments:state.shipments,delivery_requests:state.requests,locker_receipts:state.receipts,
          parcel_approvals:state.approval?.recipient_id===id?state.approval:null
        }[table];
        if(operation==='read'){
          assert.notEqual(data,undefined);
          if(table==='profiles'||table==='parcel_approvals')assert.ok(!org);
          return {data:structuredClone(Array.isArray(data)?data.filter(matches):data)};
        }
        if(operation==='insert'){
          if(table==='locker_receipts'){
            assert.equal(org,courier);
            assert.equal(values.sender_id,courier.id);
            assert.equal(values.host_id,host.id);
            assert.equal(values.request_id,state.requests[0].id);
            assert.equal(values.shipment_id,state.shipments[0].id);
            assert.deepEqual(Object.keys(values).sort(),['host_id','request_id','sender_id','shipment_id']);
            state.receipts.unshift({...values,id:'receipt-'+state.receipts.length,
              sender_name:courier.name,host_name:host.name,created_at:new Date().toISOString(),status:'pending'});
          }else if(table==='parcel_approvals'){
            assert.equal(values.retailer_id,store.id);
            state.approval={...values,recipient_id:id,retailer_name:store.name,
              code:'test-once',expires_at:new Date(Date.now()+1800000).toISOString()};
          }else if(table==='shipments'){
            const approval=state.approval;
            if(!approval||values.link_code!==approval.code||values.reference!==approval.reference||
               values.retailer_id!==approval.retailer_id)return {error:{code:'P0001'}};
            assert.equal(org,store);
            assert.ok(!('recipient_id' in values));
            state.shipments.push({id:'shipment',recipient_id:approval.recipient_id,
              reference:values.reference,retailer_id:org.id,courier_id:values.courier_id});
            state.approval=null;
          }else{
            assert.equal(table,'delivery_requests');
            assert.equal(id,state.shipments[0].recipient_id);
            assert.equal(values.shipment_id,'shipment');
            if(state.requests.some(r=>r.status==='pending'))return {error:{code:'23505'}};
            state.requests.unshift({...values,id:'r'+state.requests.length,status:'pending',created_at:new Date().toISOString()});
          }
          return {data:null};
        }
        const updated=data.filter(matches);
        if(table==='locker_receipts'){
          assert.equal(org,host);
          assert.deepEqual(Object.keys(values),['status']);
          assert.ok(filters.some(([k,v])=>k==='host_id'&&v===host.id));
          assert.ok(filters.some(([k,v])=>k==='status'&&v==='pending'));
          for(const row of updated)row.fee_cents=values.status==='confirmed'?120:0;
        }else if(table==='shipments'){
          assert.equal(org,store);
          assert.equal(values.courier_id,courier.id);
        }else{
          assert.equal(table,'delivery_requests');
          assert.ok(filters.some(([k,v])=>k==='status'&&v==='pending'));
          if(values.status!=='withdrawn')assert.equal(org,courier);
        }
        for(const row of updated)Object.assign(row,values);
        return {data:updated};
      }
      return query;
    }
  };
  const {ids,flush}=harness('const db=window.backend;const changes=[];',{backend:db,setInterval(fn,ms){assert.equal(ms,60000);poll=fn;return 1},clearInterval(){poll=null}});
  onAuth('SIGNED_IN',{user:{id}});
  return {ids,flush,poll:async()=>{poll();await flush()},refresh:()=>ids.refresh.onclick()};
}
async function submit(client,panel,values={}){
  const form=client.ids[panel].all.find(x=>x.tag==='form');
  assert.ok(form,panel);
  for(const [name,value] of Object.entries(values))form.all.find(x=>x.name===name).value=value;
  form.onsubmit({preventDefault(){}});
  await client.flush();
}
const textarea=c=>c.ids.shipments.all.find(x=>x.tag==='textarea');
async function run(){
  const recipient=client('person'),retailer=client('shop',store),driver=client('driver',courier);
  const other=client('another-person'),secondTab=client('person');
  await recipient.flush();
  await submit(recipient,'approval',{retailer_id:'store',reference:'ABC'});
  await recipient.ids.approval.find('Show one-time code').onclick();
  const link={link_code:recipient.ids.approval.find('test-once').textContent,reference:'ABC',courier_id:'none'};
  await submit(retailer,'retailerTools',{...link,reference:'different'});
  assert.ok(state.approval);assert.equal(state.shipments.length,0);
  await submit(retailer,'retailerTools',link);
  assert.equal(state.approval,null);
  await submit(retailer,'retailerTools',link);
  assert.equal(state.shipments.length,1);
  await recipient.refresh();await secondTab.refresh();
  assert.equal(textarea(recipient).value,'');
  await recipient.ids.shipments.find('Use saved preferences').onclick();
  assert.equal(textarea(recipient).value,preference);
  assert.equal(state.requests.length,0);
  textarea(recipient).value='Reception after 3 pm';
  await submit(recipient,'shipments');
  assert.equal(state.requests[0].instruction,'Reception after 3 pm');
  assert.equal(state.requests[0].allow_partner_locker,false);
  recipient.ids.shipments.find('Waiting for the store to assign a courier.');
  textarea(secondTab).value='Duplicate';
  await submit(secondTab,'shipments');
  assert.match(secondTab.ids.message.textContent,/already a pending/);
  assert.equal(state.requests.length,1);
  await retailer.refresh();
  await retailer.flush();
  retailer.ids.metrics.find('No decisions');
  retailer.ids.metrics.find('No data');
  retailer.ids.metrics.find('0 with a courier · 1 unassigned');
  retailer.ids.shipments.find('Assign a courier to review this request.');
  await submit(retailer,'shipments',{courier_id:'partner'});
  await driver.refresh();
  driver.ids.requests.find('Reception after 3 pm');
  driver.ids.requests.all.find(x=>x.tag==='select').value='needs_detail';
  await driver.ids.requests.find('Reject').onclick();
  await recipient.refresh();
  recipient.ids.requests.find('More detail needed');
  textarea(recipient).value='Reception desk, ground floor';
  await submit(recipient,'shipments');
  await driver.refresh();
  await driver.ids.requests.find('Accept').onclick();
  for(const c of [recipient,retailer,driver]){
    await c.refresh();
    c.ids.shipments.find('Latest request · accepted');
    c.ids.requests.find('Reception desk, ground floor');
    c.ids.requests.find('ABC · rejected');
    assert.ok(!c.ids.requests.all.some(x=>x.textContent===preference));
  }
  await retailer.flush();
  retailer.ids.metrics.find('50.0%');
  retailer.ids.metrics.find('3 min');
  retailer.ids.metrics.find('1 parcel');
  retailer.ids.metrics.find('1 accepted · 1 rejected');
  assert.equal(recipient.ids.metrics.children.length,0);
  assert.equal(driver.ids.metrics.children.length,0);
  const secondStore=client('another-shop',{...store,id:'other-store'});
  await secondStore.flush();
  secondStore.ids.metrics.find('No delivery changes requested in this period.');
  const filter=retailer.ids.metrics.all.find(x=>x.type==='month');
  filter.value='2026-11';
  await filter.onchange();
  retailer.ids.metrics.find('No delivery changes requested in this period.');
  assert.ok(!retailer.ids.metrics.all.some(x=>x.textContent==='50.0%'));
  state.wrongStore=true;
  await retailer.ids.metrics.find('All time').onclick();
  retailer.ids.metrics.find('Delivery metrics unavailable. Refresh the workspace to retry.');
  state.wrongStore=false;
  await retailer.ids.metrics.find('All time').onclick();
  retailer.ids.metrics.find('50.0%');
  assert.ok(!driver.ids.lockers.all.some(x=>x.tag==='form'));
  textarea(recipient).value='Use the agreed partner locker';
  const permission=recipient.ids.shipments.all.find(x=>x.type==='checkbox');
  assert.equal(permission.checked,false);
  permission.checked=true;
  await submit(recipient,'shipments');
  assert.equal(state.requests[0].allow_partner_locker,true);
  await driver.refresh();
  assert.ok(!driver.ids.lockers.all.some(x=>x.tag==='form'));
  await driver.ids.requests.find('Accept').onclick();
  await submit(driver,'lockers',{shipment_id:'shipment',host_id:courier.id});
  assert.equal(state.receipts.length,0);
  const partner=client('locker-agent',host);
  const unrelated=client('third-courier',{...courier,id:'unrelated'});
  const send=()=>submit(driver,'lockers',{shipment_id:'shipment',host_id:host.id});
  await send();
  assert.equal(state.receipts.length,1);
  assert.ok(!driver.ids.lockers.all.some(x=>x.tag==='form'||x.textContent==='Confirm receipt'));
  await partner.refresh();await unrelated.refresh();
  partner.ids.requests.find('No delivery requests yet.');
  partner.ids.shipments.find('No shipments assigned yet.');
  unrelated.ids.lockers.find('No locker receipts yet.');
  assert.ok(!partner.ids.lockers.all.some(x=>x.textContent.includes('Use the agreed partner locker')));
  partner.ids.statement.find('No confirmed locker handoffs for this period.');
  await partner.ids.lockers.find('Decline receipt').onclick();
  assert.equal(state.receipts[0].status,'declined');
  await partner.flush();
  partner.ids.statement.find('No confirmed locker handoffs for this period.');
  await driver.refresh();
  await send();
  assert.equal(state.receipts.length,2);
  await partner.refresh();
  await partner.ids.lockers.find('Confirm receipt').onclick();
  assert.equal(state.receipts[0].status,'confirmed');
  await driver.refresh();
  await driver.flush();
  driver.ids.statement.find('Net to pay · €1.20');
  partner.ids.statement.find('Net to receive · €1.20');
  driver.ids.statement.find('Partner lockers');
  partner.ids.statement.find('Test courier');
  await unrelated.refresh();await unrelated.flush();
  unrelated.ids.statement.find('No confirmed locker handoffs for this period.');
  const month=driver.ids.statement.all.find(x=>x.type==='month');
  month.value='2026-11';
  await month.onchange();
  driver.ids.statement.find('No confirmed locker handoffs for this period.');
  assert.ok(!driver.ids.statement.all.some(x=>x.textContent.includes('€1.20')));
  month.value='2026-12';
  await month.onchange();
  driver.ids.statement.find('2026-12 · UTC');
  driver.ids.statement.find('Net to pay · €1.20');
  state.wrongOrg=true;
  await driver.ids.statement.find('All time').onclick();
  driver.ids.statement.find('Statement unavailable. Refresh the workspace to retry.');
  state.wrongOrg=false;
  await driver.ids.statement.find('All time').onclick();
  driver.ids.statement.find('Confirmed handoffs · 1');
  for(const c of [driver,partner]){
    c.ids.lockers.find('Simulated service fee · €1.20');
    assert.ok(!c.ids.lockers.all.some(x=>x.tag==='form'||x.textContent==='Confirm receipt'));
  }
  for(const c of [recipient,retailer]){
    await c.refresh();
    assert.equal(c.ids.lockers.children.length,0);
    assert.equal(c.ids.statement.children.length,0);
  }
  await other.refresh();
  other.ids.shipments.find('No shipments assigned yet.');
  other.ids.requests.find('No delivery requests yet.');
  recipient.ids.inbox.find('Delivery updates · 0 unread');
  const event={viewer_id:'person',kind:'request_pending',label:'ABC',event_key:'request:abc:pending',occurred_at:'2026-12-19T13:00:00Z'};
  state.events.push(event,{...event,viewer_id:'shop'});
  await recipient.poll();await retailer.poll();
  recipient.ids.inbox.find('Delivery change requested');
  await recipient.ids.inbox.find('Mark read').onclick();
  recipient.ids.inbox.find('Delivery updates · 0 unread');
  await secondTab.poll();
  secondTab.ids.inbox.find('You’re caught up.');
  await retailer.poll();
  retailer.ids.inbox.find('Delivery updates · 1 unread');
  await recipient.ids.inbox.find('All updates').onclick();
  recipient.ids.inbox.find('Read');
  event.kind='request_accepted';event.event_key='request:abc:accepted';
  await recipient.ids.inbox.find('Unread only').onclick();
  recipient.ids.inbox.find('Instruction accepted');
  for(let i=0;i<5;i++)state.events.push({...event,event_key:'shipment:'+i+':assigned',kind:'assigned',label:'Shipment '+i});
  await recipient.poll();
  recipient.ids.inbox.find('Delivery updates · 6 unread');
  await recipient.ids.inbox.find('Older').onclick();
  recipient.ids.inbox.find('Shipment 4');
  await recipient.ids.inbox.find('Mark read').onclick();
  recipient.ids.inbox.find('Delivery updates · 5 unread');
  state.wrongViewer=true;
  await recipient.poll();
  recipient.ids.inbox.find('Delivery updates unavailable');
  assert.ok(!recipient.ids.inbox.all.some(x=>x.textContent==='ABC'));
  state.wrongViewer=false;
  state.failInbox=true;
  await recipient.poll();
  recipient.ids.inbox.find('Use Check now to retry.');
  state.failInbox=false;
  await recipient.ids.inbox.find('Check now').onclick();
  recipient.ids.inbox.find('Delivery updates · 5 unread');
  await other.poll();
  other.ids.inbox.find('You’re caught up.');
  assert.deepEqual(errors,[]);
  console.log('PASS simulated full journey, reference mismatch, replay, draft privacy, duplicate submission, courier assignment, rejection, revision, acceptance, unrelated recipient, partner permission, host isolation, decline, retry, fee, monthly statements, retailer metrics, empty periods, wrong-account rejection, private read markers, polling, inbox pagination and recovery');
}
run().catch(e=>{console.error(e);process.exitCode=1});
