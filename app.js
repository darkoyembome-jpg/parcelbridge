import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';
function readAccountLink() {
  const url = new URL(location.href);
  const fragment = new URLSearchParams(url.hash.slice(1));
  const params = fragment.has('error') || fragment.has('error_code') ? fragment : url.searchParams;
  if (params.has('error') || params.has('error_code')) {
    history.replaceState(null, '', url.pathname);
    return 'invalid';
  }
  return fragment.has('access_token') ? fragment.get('type') : null;
}

const accountLink = readAccountLink();
const db=createClient('https://doqvvptsxiaebdhbndap.supabase.co','sb_publishable_-69ko_CXcUSMWhIjX-CnQA_dA5hka0Q');
const $=id=>document.getElementById(id), msg=t=>$('message').textContent=t;let user=null, generation=0, recovering=false;const redirectTo=location.origin+location.pathname;
function node(tag,text,parent){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
function check(r){if(r.error)throw r.error;return r.data}
async function action(fn){try{await fn()}catch(e){msg('Request failed. Please check your input or try again.')}}
function button(parent,text,fn){const b=node('button',text,parent);b.type='button';b.onclick=()=>action(async()=>{b.disabled=true;try{await fn()}finally{b.disabled=false}});return b}
async function load(){const n=++generation;const u=user;if(!u)return;const admins=check(await db.from('platform_admins').select('user_id').eq('user_id',u.id));if(n!==generation||user?.id!==u.id)return;if (admins.length) {
  await loadAdmin(u, n);
  return;
}
$('admin').hidden=true;const [profile,ships,requests,orgs]=await Promise.all([db.from('profiles').select('*').eq('user_id',u.id).maybeSingle(),db.from('shipments').select('id,recipient_id,retailer_id,courier_id,reference,created_at').order('created_at',{ascending:false}),db.from('delivery_requests').select('id,shipment_id,instruction,status,created_at,decided_at,decline_reason').order('created_at',{ascending:false}),db.from('organizations').select('id,name,kind,verified')]);if(n!==generation||user?.id!==u.id)return;const p=check(profile),s=check(ships),r=check(requests),o=check(orgs);const role=o.length?(o.length===1&&o[0].verified?o[0].kind:'pending'):'recipient';$('workspaceTitle').textContent=({recipient:'Recipient dashboard',retailer:'Retailer dashboard',courier:'Courier dashboard',pending:'Business verification pending'})[role];$('profileCard').hidden=role!=='recipient';$('businessCard').hidden=role==='recipient';$('workspace').hidden=false;$('retailerTools').replaceChildren();let availableCouriers = [];
let receipts = null;
$('lockerLedger').hidden = true;
$('lockerLedger').replaceChildren();
if (role === 'courier') {
  const result = await db.from('locker_receipts')
    .select('id,shipment_id,sender_id,host_id,sender_name,host_name,status,fee_cents,created_at,decided_at')
    .order('created_at', {ascending: false});
  if (n !== generation || user?.id !== u.id) return;
  if (result.error) {
    $('lockerLedger').hidden = false;
    node('p', 'Locker receipts unavailable. Refresh to try again.', $('lockerLedger'));
  } else {
    receipts = result.data;
    showLedger(o[0], receipts);
  }
}
if (role === 'retailer') {
  const result = await db.from('assignable_couriers').select('id,name').order('name').order('id');
  if (n !== generation || user?.id !== u.id) return;
  if (result.error) node('p', 'Courier list unavailable. Refresh to try again, or leave this parcel unassigned.', $('retailerTools'));
  else {
    availableCouriers = result.data;
    if (!availableCouriers.length) node('p', 'No participating couriers are listed yet. You can create a parcel and assign it later.', $('retailerTools'));
  }
  const choices = [['unassigned', 'Assign later'], ...availableCouriers.map(courier => [courier.id, courier.name])];
  entryForm($('retailerTools'), 'Create shipment', [
    ['recipient_id', 'ParcelBridge reference or recipient account UUID'],
    ['reference', 'Parcel reference'],
    ['courier_id', 'Participating courier', choices]
  ], async data => check(await db.from('shipments').insert({
    recipient_id: recipientId(data.recipient_id), reference: data.reference,
    courier_id: data.courier_id === 'unassigned' ? null : data.courier_id, retailer_id: o[0].id
  })));
}
for(const k of ['display_name','preferences','locale'])$('profile').elements[k].value=p?.[k]??(k==='locale'?'en':'');$('identity').textContent=(u.email||'Signed in')+' · Account ID: '+u.id;if(role==='recipient') showProfileReference($('identity'),u.id);for(const id of ['shipments','requests','business'])$(id).replaceChildren();
const historyByShipment = new Map();
for (const request of r) {
  if (!historyByShipment.has(request.shipment_id)) historyByShipment.set(request.shipment_id, []);
  historyByShipment.get(request.shipment_id).push(request);
}
if (!s.length) node('p', 'No shipments yet.', $('shipments'));
for (const shipment of s) {
  const card = node('article', '', $('shipments'));
  const history = historyByShipment.get(shipment.id) || [];
  historyByShipment.delete(shipment.id);
  const recent = history[0];
  card.dataset.reference = shipment.reference.toLowerCase();
  card.dataset.status = recent?.status || 'none';
  node('strong', shipment.reference, card);
  if (recent) {
    node('p', 'Latest instruction · ' + (recent.status === 'rejected' ? 'declined' : recent.status), card);
    node('p', recent.instruction, card);
    showDeclineReason(card, recent);
  }
  const courier = availableCouriers.find(item => item.id === shipment.courier_id);
  if (courier) node('small', 'Assigned courier · ' + courier.name, card);
  if (!shipment.courier_id) {
    node('small', 'Awaiting courier assignment', card);
    if (role === 'retailer' && availableCouriers.length) {
      courierAssignment(card, shipment, availableCouriers);
    }
  } else if (!courier && role !== 'courier') {
    node('small', 'Courier assigned', card);
  }
  if (history.length) {
    const details = node('details', '', card);
    node('summary', 'Instruction history (' + history.length + ')', details);
    const list = node('ol', '', details);
    for (const request of history) showHistoryEntry(node('li', '', list), request);
  }
  if (role === 'courier' && recent?.status === 'pending' && o[0].id === shipment.courier_id) {
    decisionForm(card, recent.id);
  }
  if (role === 'courier' && receipts && o[0].id === shipment.courier_id) {
    lockerRequest(card, shipment, recent, o[0], receipts);
  }
  if (role === 'recipient' && shipment.recipient_id === u.id) {
    if (recent?.status === 'pending') {
      pendingInstruction(card, recent, shipment.reference);
      continue;
    }
    parcelInstruction(card, shipment, p?.preferences || '', recent, async instruction => {
      if (user?.id !== u.id || generation !== n) return;
      const result = await db.from('delivery_requests').insert({shipment_id: shipment.id, instruction});
      if (user?.id !== u.id || generation !== n) return;
      if (result.error?.code === '23505') {
        msg('This parcel already has a pending instruction. Review it before making a change.');
        await load();
        return;
      }
      check(result);
      msg(shipment.courier_id
        ? 'Instruction sent for ' + shipment.reference + '. Awaiting a courier decision.'
        : 'Instruction shared with your retailer. The assigned courier will see it once selected.');
      await load();
    });
  }
}
$('parcelFilters').hidden = !s.length;
applyParcelFilters();
$('otherHistory').hidden = !historyByShipment.size;
for (const history of historyByShipment.values()) {
  for (const request of history) showHistoryEntry(node('article', '', $('requests')), request);
}
if(!o.length)node('p','No business membership assigned.',$('business'));for(const x of o)node('p',x.name+' · '+x.kind+' · '+(x.verified?'Verified':'Pending verification'),$('business'))}

function receiptReference(receipt) {
  return 'LR-' + receipt.id.slice(0, 13).toUpperCase();
}

function lockerRequest(card, shipment, request, operator, receipts) {
  const active = receipts.find(row => row.shipment_id === shipment.id && row.status !== 'declined');
  if (active) {
    node('p', receiptReference(active) + ' · ' + active.host_name + ' · ' + active.status, card);
    return;
  }
  if (request?.status !== 'accepted') return;
  const details = node('details', '', card);
  node('summary', 'Record partner locker use', details);
  node('p', 'Only record a test handoff that has taken place. The locker operator must confirm it before the €1.20 test fee is recorded.', details);
  const form = node('form', '', details);
  const partner = node('input', '', node('label', 'Locker operator code', form));
  partner.required = true;
  partner.placeholder = 'OP-…';
  partner.autocomplete = 'off';
  const send = node('button', 'Request confirmation', form);
  const feedback = node('p', '', form);
  feedback.setAttribute('role', 'status');
  form.onsubmit = async event => {
    event.preventDefault();
    if (send.disabled) return;
    const code = partner.value.trim();
    if (!/^OP-[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(code)) {
      feedback.textContent = 'Enter the entire OP- code from your locker partner.';
      return;
    }
    const host = code.slice(3).toLowerCase();
    if (host === operator.id) {
      feedback.textContent = 'Own locker use has no partner fee. Choose a different operator.';
      return;
    }
    send.disabled = true;
    try {
      const result = await db.from('locker_receipts').insert({
        shipment_id: shipment.id, request_id: request.id, sender_id: operator.id, host_id: host
      }).select('id').single();
      if (!card.isConnected) return;
      if (result.error) {
        feedback.textContent = result.error.code === '23505'
          ? 'A receipt already exists. Refresh the workspace to see it.'
          : 'Check the partner code and refresh the shipment before retrying.';
        return;
      }
      msg('Share ' + receiptReference(result.data) + ' with your locker partner to match the handoff.');
      await load();
    } catch {
      feedback.textContent = 'Could not verify the receipt. Refresh before trying again.';
    } finally {
      send.disabled = false;
    }
  };
}

function partnerBalances(panel, operator, receipts) {
  const balances = new Map();
  for (const receipt of receipts) {
    if (receipt.status !== 'confirmed') continue;
    const incoming = receipt.host_id === operator.id;
    const id = incoming ? receipt.sender_id : receipt.host_id;
    const name = incoming ? receipt.sender_name : receipt.host_name;
    if (!balances.has(id)) balances.set(id, {name, cents: 0, count: 0});
    const balance = balances.get(id);
    balance.cents += incoming ? receipt.fee_cents : -receipt.fee_cents;
    balance.count++;
  }
  if (!balances.size) return;
  node('h3', 'Test balances by partner', panel);
  node('small', 'Based on the confirmed receipts shown below.', panel);
  for (const balance of balances.values()) {
    const value = '€' + (Math.abs(balance.cents) / 100).toFixed(2);
    const row = node('div', '', panel);
    node('strong', balance.name, row);
    const direction = balance.cents > 0 ? 'You are owed ' : 'You owe ';
    const amount = balance.cents === 0 ? 'Even · €0.00' : direction + value;
    node('div', amount + ' · ' + balance.count + (balance.count === 1 ? ' handoff' : ' handoffs'), row);
  }
}

function showLedger(operator, receipts) {
  const panel = $('lockerLedger');
  panel.replaceChildren();
  panel.hidden = false;
  node('h2', 'Partner locker receipts', panel);
  node('p', 'Test ledger only. Each confirmed handoff records €1.20. No payments are sent.', panel);
  const code = node('input', '', node('label', 'Your locker operator code', panel));
  code.readOnly = true;
  code.value = 'OP-' + operator.id;
  code.onclick = () => code.select();
  node('small', 'Share this code with a courier that used your locker. Match the receipt reference before confirming.', panel);
  partnerBalances(panel, operator, receipts);
  if (!receipts.length) node('p', 'No partner receipts yet.', panel);
  else node('h3', 'Receipt history', panel);
  for (const receipt of receipts) {
    const incoming = receipt.host_id === operator.id;
    const row = node('article', '', panel);
    const partner = incoming ? receipt.sender_name : receipt.host_name;
    node('strong', receiptReference(receipt) + ' · ' + partner, row);
    node('p', incoming ? 'Your locker · ' + receipt.status : 'Partner locker · ' + receipt.status, row);
    if (receipt.status === 'confirmed') {
      const fee = (receipt.fee_cents / 100).toFixed(2);
      node('p', incoming ? 'Test credit €' + fee : 'Test charge €' + fee, row);
    } else {
      node('p', 'No charge', row);
    }
    node('small', new Date(receipt.decided_at || receipt.created_at).toLocaleString(), row);
    if (!incoming || receipt.status !== 'pending') continue;
    const actions = node('div', '', row);
    actions.className = 'actions';
    for (const status of ['confirmed', 'declined']) {
      const control = button(actions, status === 'confirmed' ? 'Confirm locker use' : 'Decline receipt', async () => {
        for (const item of actions.children) item.disabled = true;
        try {
          const changed = check(await db.from('locker_receipts').update({status})
            .eq('id', receipt.id).eq('status', 'pending').select('id'));
          if (!row.isConnected) return;
          msg(changed.length ? 'Locker receipt ' + status + '.' : 'This receipt already changed.');
          await load();
        } finally {
          for (const item of actions.children) item.disabled = false;
        }
      });
      if (status === 'declined') control.className = 'secondary';
    }
  }
}

function showHistoryEntry(entry, request) {
  const status = request.status === 'rejected' ? 'Declined' : request.status;
  node('strong', status.charAt(0).toUpperCase() + status.slice(1), entry);
  node('p', request.instruction, entry);
  showDeclineReason(entry, request);
  node('small', 'Sent · ' + new Date(request.created_at).toLocaleString(), entry);
  if (request.decided_at) {
    const caption = request.status === 'withdrawn' ? 'Withdrawn by shopper · ' : 'Decision recorded · ';
    node('small', caption + new Date(request.decided_at).toLocaleString(), entry);
  }
}

function applyParcelFilters() {
  const query = $('parcelSearch').value.trim().toLowerCase();
  const status = $('parcelStatus').value;
  const cards = $('shipments').querySelectorAll('article');
  let matches = 0;
  let pending = 0;
  for (const card of cards) {
    card.hidden = !card.dataset.reference.includes(query) || Boolean(status && card.dataset.status !== status);
    if (!card.hidden) {
      matches++;
      if (card.dataset.status === 'pending') pending++;
    }
  }
  $('clearFilters').disabled = !query && !status;
  $('parcelCount').hidden = !cards.length;
  $('parcelCount').textContent = matches
    ? matches + ' of ' + cards.length + ' parcels · ' + pending + ' pending'
    : 'No matching parcels. Try another reference or clear the filters.';
}

$('parcelSearch').oninput = applyParcelFilters;
$('parcelStatus').onchange = applyParcelFilters;
$('clearFilters').onclick = () => {
  $('parcelSearch').value = '';
  $('parcelStatus').value = '';
  applyParcelFilters();
  $('parcelSearch').focus();
};

function courierAssignment(card, shipment, couriers) {
  const label = node('label', 'Choose a courier for ' + shipment.reference, card);
  const select = node('select', '', label);
  node('option', 'Select a courier', select).value = '';
  for (const courier of couriers) node('option', courier.name, select).value = courier.id;
  node('small', 'The selected courier will see this parcel’s instructions. Assignment is final.', card);
  const controls = node('div', '', card);
  const assign = button(controls, 'Assign courier', async () => {
    const courierId = select.value;
    if (!courierId) return;
    select.disabled = true;
    try {
      const result = await db.from('shipments').update({courier_id: courierId})
        .eq('id', shipment.id).is('courier_id', null).select('id');
      if (result.error) {
        msg('Could not assign this courier. Refresh the workspace to check available couriers.');
        return;
      }
      msg(result.data.length ? 'Courier assigned.' : 'The parcel has changed. Check its current assignment.');
      await load();
    } finally {
      select.disabled = false;
    }
  });
  assign.disabled = true;
  select.onchange = () => { assign.disabled = !select.value; };
}

const declineReasons = {
  pickup_unavailable: 'Pickup location unavailable',
  outside_service_area: 'Location outside the courier’s service area',
  too_late: 'Too late to change this delivery',
  needs_detail: 'More delivery details needed',
  other: 'Other delivery restriction'
};

function showDeclineReason(card, request) {
  if (request.status === 'rejected' && declineReasons[request.decline_reason]) {
    node('p', 'Courier’s reason: ' + declineReasons[request.decline_reason], card);
  }
}

function decisionForm(card, requestId) {
  const form = document.createElement('form');
  card.append(form);
  const label = node('label', 'Reason if declining', form);
  const reason = node('select', '', label);
  node('option', 'Select a reason', reason).value = '';
  for (const [value, caption] of Object.entries(declineReasons)) {
    node('option', caption, reason).value = value;
  }
  for (const [status, caption] of [['accepted', 'Accept'], ['rejected', 'Reject']]) {
    node('button', caption, form).value = status;
  }
  reason.onchange = () => reason.setCustomValidity('');
  form.onsubmit = event => {
    event.preventDefault();
    const status = event.submitter?.value;
    if (status !== 'accepted' && status !== 'rejected') return;
    if (status === 'rejected' && !reason.value) {
      reason.setCustomValidity('Choose a reason for declining.');
      reason.reportValidity();
      reason.setCustomValidity('');
      return;
    }
    const buttons = form.querySelectorAll('button');
    if (buttons[0].disabled) return;
    for (const control of buttons) control.disabled = true;
    action(async () => {
      try {
        const decision = {status, decline_reason: status === 'rejected' ? reason.value : null};
        const changed = check(await db.from('delivery_requests').update(decision)
          .eq('id', requestId).eq('status', 'pending').select('id'));
        msg(changed.length ? 'Decision saved.' : 'This request has already changed. Refresh to see its current status.');
        await load();
      } finally {
        for (const control of buttons) control.disabled = false;
      }
    });
  };
}

function recipientId(reference) {
  const id = reference.trim().replace(/^PB-/i, '').toLowerCase();
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id)) {
    throw new Error('Invalid recipient reference');
  }
  return id;
}

function showProfileReference(parent, id) {
  const reference = 'PB-' + id;
  const label = node('label', 'Your ParcelBridge reference', parent);
  const field = node('input', '', label);
  field.readOnly = true;
  field.value = reference;
  node('small', 'Give this reference to your retailer to link a parcel. You choose which delivery instruction to share for each parcel.', parent);
  const copy = node('button', 'Copy reference', parent);
  copy.type = 'button';
  copy.className = 'secondary';
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      if (parent.contains(copy)) msg('Reference copied.');
    } catch {
      field.focus();
      field.select();
      msg('Select Copy to copy your reference.');
    }
  };
}

function pendingInstruction(card, request, reference) {
  node('p', 'You can withdraw this instruction until the courier responds.', card);
  const controls = node('div', '', card);
  controls.className = 'actions';
  const confirm = node('div', '', card);
  confirm.hidden = true;
  const withdraw = button(controls, 'Withdraw instruction', () => {
    confirm.hidden = false;
    controls.hidden = true;
    cancel.focus();
  });
  withdraw.className = 'secondary';
  node('p', 'Withdraw the pending instruction for ' + reference + '? You can send a new one afterwards.', confirm);
  const actions = node('div', '', confirm);
  actions.className = 'actions';
  const cancel = button(actions, 'Keep instruction', () => {
    confirm.hidden = true;
    controls.hidden = false;
    withdraw.focus();
  });
  cancel.className = 'secondary';
  button(actions, 'Confirm withdrawal', async () => {
    cancel.disabled = true;
    try {
      const rows = check(await db.from('delivery_requests').update({status: 'withdrawn'})
        .eq('id', request.id).eq('status', 'pending').select('id'));
      if (!card.isConnected) return;
      msg(rows.length ? 'Instruction withdrawn. You can now send a replacement.'
        : 'This request has already changed. Check its latest status.');
      await load();
    } finally {
      cancel.disabled = false;
    }
  });
}

function parcelInstruction(card, shipment, preference, recent, submit) {
  const form = document.createElement('form');
  card.append(form);
  const label = node('label', 'Instruction for ' + shipment.reference, form);
  const field = node('textarea', '', label);
  field.required = true;
  field.maxLength = 1000;
  function draftButton(caption, instruction) {
    const reuse = node('button', caption, form);
    reuse.type = 'button';
    reuse.className = 'secondary';
    reuse.onclick = () => {
      field.value = instruction;
      field.setCustomValidity('');
      field.focus();
    };
  }
  if (recent?.status === 'rejected') {
    draftButton('Revise declined instruction', recent.instruction);
  }
  if (recent?.status === 'withdrawn') {
    draftButton('Edit withdrawn instruction', recent.instruction);
  }
  if (preference.trim()) {
    draftButton('Use my saved preference', preference);
  }
  node('p', 'Review the text before sending. The retailer and assigned courier can see this instruction for this parcel.', form);
  const send = node('button', 'Authorise and send instruction', form);
  send.type = 'submit';
  field.oninput = () => field.setCustomValidity('');
  form.onsubmit = event => {
    event.preventDefault();
    if (send.disabled) return;
    const instruction = field.value.trim();
    if (!instruction) {
      field.setCustomValidity('Enter a delivery instruction.');
      field.reportValidity();
      return;
    }
    send.disabled = true;
    action(async () => {
      try {
        await submit(instruction);
      } finally {
        send.disabled = false;
      }
    });
  };
}

async function loadAdmin(account, version) {
  const active = () => generation === version && user?.id === account.id;
  $('workspace').hidden = true;
  $('admin').hidden = false;
  const list = $('adminOrgs');
  list.replaceChildren();
  $('adminTools').replaceChildren();
  $('mfaPanel').replaceChildren();
  const assurance = check(await db.auth.mfa.getAuthenticatorAssuranceLevel());
  if (!active()) return;
  renderMfa(assurance, account, version);
  if (assurance.currentLevel !== 'aal2') return;

  const [businesses, parcels] = await Promise.all([
    db.from('organizations').select('id,name,kind,verified,listed_for_assignment').order('name'),
    db.from('shipments').select('id,reference,courier_id').is('courier_id', null)
  ]);
  if (!active()) return;
  const orgs = check(businesses);
  const shipments = check(parcels);
  renderAdminTools(assurance, orgs);
  const couriers = orgs.filter(org => org.verified && org.kind === 'courier')
    .map(org => [org.id, org.name]);
  if (shipments.length && couriers.length) {
    entryForm($('adminTools'), 'Assign unassigned shipment', [
      ['id', 'Shipment', shipments.map(parcel => [parcel.id, parcel.reference])],
      ['courier_id', 'Courier', couriers]
    ], async data => {
      const rows = check(await db.from('shipments').update({courier_id: data.courier_id})
        .eq('id', data.id).is('courier_id', null).select('id'));
      if (rows.length !== 1) throw Error('Shipment was not assigned.');
    });
  }
  if (!orgs.length) node('p', 'No businesses registered yet.', list);
  for (const org of orgs) {
    const card = node('article', '', list);
    node('strong', org.name + ' · ' + org.kind, card);
    if (!org.verified) {
      node('p', 'Pending verification', card);
      button(card, 'Verify business', async () => {
        const rows = check(await db.from('organizations').update({verified: true})
          .eq('id', org.id).eq('verified', false).select('id'));
        msg(rows.length ? 'Business verified.' : 'Check the current verification status.');
        await load();
      });
      continue;
    }
    if (org.kind !== 'courier') {
      node('p', 'Verified', card);
      continue;
    }
    const listed = org.listed_for_assignment;
    node('p', listed ? 'Verified · Listed for retailers' : 'Verified · Hidden from retailer choices', card);
    if (listed) node('small', 'Removing this courier keeps existing parcel assignments in place.', card);
    const controls = node('div', '', card);
    button(controls, listed ? 'Remove from retailer choices' : 'List for retailer assignment', async () => {
      const changed = check(await db.from('organizations')
        .update({listed_for_assignment: !listed})
        .eq('id', org.id).eq('verified', true).eq('listed_for_assignment', listed).select('id'));
      msg(changed.length ? 'Courier listing updated.' : 'Listing changed. Check its current status.');
      await load();
    });
  }
}

function renderMfa(assurance,u,n){const panel=$('mfaPanel');panel.replaceChildren();if(assurance.currentLevel==='aal2'){node('p','Two-factor authentication active.',panel);return;}node('h2','Administrator security',panel);button(panel,'Set up or verify authenticator',async()=>{const factors=check(await db.auth.mfa.listFactors());if(user?.id!==u.id||generation!==n)return;let factor=factors.totp.find(x=>x.status==='verified');panel.replaceChildren();if(!factor){const enrolled=check(await db.auth.mfa.enroll({factorType:'totp',friendlyName:'ParcelBridge administrator'}));if(user?.id!==u.id||generation!==n)return;factor=enrolled;node('p','Add this setup key manually in your authenticator app. Keep it private.',panel);node('code',enrolled.totp.secret,panel);}const f=document.createElement('form');panel.append(f);const l=node('label','Six-digit authenticator code',f),input=document.createElement('input');input.required=true;input.inputMode='numeric';input.autocomplete='one-time-code';input.pattern='[0-9]{6}';l.append(input);const b=node('button','Verify code',f);f.onsubmit=e=>{e.preventDefault();action(async()=>{if(user?.id!==u.id||generation!==n)return;b.disabled=true;try{check(await db.auth.mfa.challengeAndVerify({factorId:factor.id,code:input.value}));panel.replaceChildren();msg('Two-factor verification completed.');await load()}finally{b.disabled=false}})};});}
function entryForm(parent,title,fields,submit){node('h2',title,parent);const f=document.createElement('form');parent.append(f);for(const [name,label,options] of fields){const l=node('label',label,f),i=document.createElement(options?'select':'input');i.name=name;i.required=true;if(options){for(const [value,text] of options){const o=node('option',text,i);o.value=value}}else {
  i.maxLength=100;
  if (name==='recipient_id') {
    i.pattern='([Pp][Bb]-)?[0-9A-Fa-f]{8}(-[0-9A-Fa-f]{4}){3}-[0-9A-Fa-f]{12}';
    i.title='Enter the shopper’s full ParcelBridge reference or account UUID.';
    i.addEventListener('change',()=>{i.value=i.value.trim()});
  }
}l.append(i)}const b=node('button','Save',f);f.onsubmit=e=>{e.preventDefault();action(async()=>{b.disabled=true;try{await submit(Object.fromEntries(new FormData(f)));msg('Saved.');await load()}finally{b.disabled=false}})}}
function renderAdminTools(assurance,orgs){const p=$('adminTools');p.replaceChildren();if(assurance.currentLevel!=='aal2')return;const opts=orgs.map(o=>[o.id,o.name]);entryForm(p,'Register business',[['name','Business name'],['kind','Business type',[['retailer','Retailer'],['courier','Courier']]]],async d=>check(await db.from('organizations').insert(d)));if(opts.length)entryForm(p,'Assign existing account',[['organization_id','Business',opts],['user_id','Account UUID']],async d=>check(await db.from('memberships').insert(d)));const retailers=orgs.filter(o=>o.verified&&o.kind==='retailer').map(o=>[o.id,o.name]);const couriers=orgs.filter(o=>o.verified&&o.kind==='courier').map(o=>[o.id,o.name]);if(retailers.length)entryForm(p,'Create assigned shipment',[['recipient_id','ParcelBridge reference or recipient account UUID'],['reference','Parcel reference'],['retailer_id','Retailer',retailers],['courier_id','Courier',[['none','Not assigned'],...couriers]]],async d=>check(await db.from('shipments').insert({...d,recipient_id:recipientId(d.recipient_id),courier_id:d.courier_id==='none'?null:d.courier_id})));}
function feedback(id, message) {
  const status = $(id);
  status.textContent = message;
  status.hidden = !message;
}

function accountMessage(message) {
  feedback('accountStatus', message);
  if (message) $('account').scrollIntoView({block: 'start'});
}

function session(s) {
  const previousId = user?.id;
  user = s?.user || null;
  if (previousId !== user?.id) {
    $('parcelSearch').value = '';
    $('parcelStatus').value = '';
    $('parcelCount').textContent = '';
  }
  if (previousId && user?.id !== previousId) recovering = false;
  if (!user) {
    recovering = false;
    sessionStorage.removeItem('pb-recovery-user');
  } else if (recovering) {
    sessionStorage.setItem('pb-recovery-user', user.id);
  } else {
    recovering = sessionStorage.getItem('pb-recovery-user') === user.id;
  }
  ++generation;
  for (const id of ['adminTools', 'retailerTools', 'mfaPanel', 'adminOrgs', 'lockerLedger',
    'shipments', 'requests', 'business', 'identity']) $(id).replaceChildren();
  $('profile').reset();
  $('admin').hidden = true;
  $('workspace').hidden = true;
  $('profileCard').hidden = true;
  $('businessCard').hidden = true;
  $('recovery').hidden = !recovering;
  $('landing').hidden = !!user;
  $('logout').hidden = !user;
  if (!recovering) {
    $('reset').reset();
    feedback('resetStatus', '');
  }
  if (user) {
    accountMessage('');
    if (initialLink === 'invalid') msg('This link is invalid or expired. Sign out to request a new email link.');
  }
  if (user && !recovering) action(load);
}

$('start').onclick = () => $('account').scrollIntoView({behavior: 'smooth'});
$('auth').onsubmit = async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const signup = event.submitter?.value === 'signup';
  const data = new FormData(form);
  const credentials = {email: data.get('email').trim(), password: data.get('password')};
  const buttons = form.querySelectorAll('button');
  if (buttons[0].disabled) return;
  for (const button of buttons) button.disabled = true;
  accountMessage('');
  msg('');
  try {
    const result = signup
      ? await db.auth.signUp({...credentials, options: {emailRedirectTo: redirectTo}})
      : await db.auth.signInWithPassword(credentials);
    if (result.error) {
      if (result.error.code === 'email_not_confirmed') {
        accountMessage('Confirm your email first. You can request a new confirmation below.');
      } else if (result.error.status === 429) {
        accountMessage('Too many attempts. Wait a few minutes before trying again.');
      } else {
        accountMessage(signup ? 'Could not create the account. Check your details and try again.'
          : 'Sign-in failed. Check your email and password or request a reset link below.');
      }
      return;
    }
    form.reset();
    if (signup && !result.data.session) {
      form.elements.email.value = credentials.email;
      accountMessage('Check your inbox and spam folder for a confirmation link.');
    } else {
      msg('Signed in.');
    }
  } catch {
    accountMessage('Could not reach the account service. Please try again.');
  } finally {
    for (const button of buttons) button.disabled = false;
  }
};
$('profile').onsubmit=e=>{e.preventDefault();const f=new FormData(e.currentTarget);action(async()=>{const id=user.id;const values={display_name:f.get('display_name'),preferences:f.get('preferences'),locale:f.get('locale')};const existing=check(await db.from('profiles').select('user_id').eq('user_id',id).maybeSingle());check(await (existing?db.from('profiles').update(values).eq('user_id',id):db.from('profiles').insert({...values,user_id:id})));msg('Preferences saved.');await load()})};$('logout').onclick=()=>action(async()=>{check(await db.auth.signOut());msg('Signed out.')});$('refresh').onclick=()=>action(load);$('adminRefresh').onclick=()=>action(load);
function emailAction(id, send) {
  $(id).onclick = async () => {
    const field = $('auth').elements.email;
    if (!field.reportValidity()) return;
    $('forgot').disabled = $('resend').disabled = true;
    const purpose = id === 'forgot' ? 'password reset' : 'confirmation';
    accountMessage('Requesting a ' + purpose + ' link…');
    try {
      const {error} = await send(field.value.trim());
      if (error?.status === 429) {
        accountMessage('Please wait a few minutes before requesting another link.');
      } else if (error && (!error.status || error.status >= 500)) {
        accountMessage('The email service is temporarily unavailable. Please try again.');
      } else {
        accountMessage('If this address is eligible, check your inbox and spam folder for a ' + purpose + ' link.');
      }
    } catch {
      accountMessage('Could not request the link. Check your connection and try again.');
    } finally {
      $('forgot').disabled = $('resend').disabled = false;
    }
  };
}
emailAction('forgot', email => db.auth.resetPasswordForEmail(email, {redirectTo}));
emailAction('resend', email => db.auth.resend({type: 'signup', email, options: {emailRedirectTo: redirectTo}}));

$('reset').onsubmit = async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button');
  if (submit.disabled || !recovering || !user) return;
  const password = form.elements.password.value;
  if (password !== form.elements.confirm.value) {
    feedback('resetStatus', 'The passwords do not match. Enter the same password twice.');
    form.elements.confirm.focus();
    return;
  }
  submit.disabled = true;
  feedback('resetStatus', 'Updating password…');
  let updated = false;
  try {
    const result = await db.auth.updateUser({password});
    if (result.error) {
      feedback('resetStatus', result.error.code === 'same_password'
        ? 'Choose a password different from your current one.'
        : 'Could not update your password. Try a different password or sign out and request a new link.');
      return;
    }
    updated = true;
    form.reset();
    check(await db.auth.signOut());
    session(null);
    msg('');
    accountMessage('Password updated. Sign in with your new password.');
  } catch {
    feedback('resetStatus', updated
      ? 'Password updated. Use Sign out above before signing back in.'
      : 'Could not confirm the update. Check your connection and try again.');
  } finally {
    submit.disabled = false;
  }
};

if (accountLink === 'invalid') {
  accountMessage('This link is invalid or expired. Enter your email below and request a new reset or confirmation link.');
}
let authEventVersion = 0;
let initialLink = accountLink;
db.auth.onAuthStateChange((event, current) => {
  if (event === 'PASSWORD_RECOVERY') {
    recovering = true;
    if (current?.user) sessionStorage.setItem('pb-recovery-user', current.user.id);
  }
  if (event === 'SIGNED_OUT') recovering = false;
  const version = ++authEventVersion;
  setTimeout(() => {
    if (version !== authEventVersion) return;
    session(current);
    if (current && initialLink === 'signup') msg('Email confirmed. You are signed in.');
    if (current) initialLink = null;
  }, 0);
});
