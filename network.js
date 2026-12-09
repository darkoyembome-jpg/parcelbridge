'use strict';

const carriers = ['Aster Parcel', 'Birch Express'];
const places = {
  Work: ['Office Square locker', 'Station Road locker'],
  Home: ['Garden Street locker', 'Market Square locker']
};
const stages = ['Shopper · Share your profile', 'Retailer · Choose a delivery option',
  'Shopper · Review this parcel', 'Courier · Review the instruction',
  'Courier · Confirm locker use', 'Parcel complete'];
const profile = {area: 'Work'};
const ledger = [];
let previousCarrier = '';
let orderNumber = 1001;

function newParcel() {
  return {id: orderNumber++, stage: 0, carrier: '', host: '', location: '',
    events: ['Parcel created. No profile shared for this order.']};
}
let order = newParcel();
const byId = id => document.getElementById(id);
function add(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}
function choice(parent, label, options, value) {
  const select = add(add(parent, 'label', label), 'select', '');
  for (const item of options) add(select, 'option', item).value = item;
  select.value = value;
  return select;
}
function button(parent, label, callback, secondary = false) {
  const element = add(parent, 'button', label);
  element.type = 'button';
  if (secondary) element.className = 'secondary';
  element.addEventListener('click', callback);
}
function advance(stage, event) {
  order.stage = stage;
  order.events.push(event);
  render(event);
  byId('heading').focus();
}
function render(message = '') {
  byId('profileText').textContent = order.stage ? 'Pickup near ' + profile.area.toLowerCase() : 'Profile PB-104';
  byId('parcel').textContent = 'Parcel PB-' + order.id + (order.carrier ? ' · ' + order.carrier : '');
  const panel = byId('step');
  panel.replaceChildren();
  const heading = add(panel, 'h2', stages[order.stage]);
  heading.id = 'heading';
  heading.tabIndex = -1;
  if (order.stage === 0) {
    const area = choice(panel, 'Preferred pickup area', Object.keys(places), profile.area);
    button(panel, 'Share profile with retailer', () => {
      profile.area = area.value;
      advance(1, 'Shopper shared pickup near ' + profile.area.toLowerCase() + ' for this parcel.');
    });
  } else if (order.stage === 1) {
    const carrier = choice(panel, 'Delivering courier', carriers, order.carrier || carriers.find(c => c !== previousCarrier));
    const host = choice(panel, 'Available locker near ' + profile.area.toLowerCase(), places[profile.area],
      order.location || places[profile.area][carriers.indexOf(carrier.value)]);
    carrier.onchange = () => { host.selectedIndex = carrier.selectedIndex; };
    button(panel, 'Propose this locker', () => {
      order.carrier = carrier.value;
      order.host = carriers[host.selectedIndex];
      order.location = host.value;
      advance(2, order.carrier + ' proposed ' + order.location + ', operated by ' + order.host + '.');
    });
  } else if (order.stage === 2 || order.stage === 3) {
    add(panel, 'p', order.carrier + ' would deliver this parcel to ' + order.location + ', operated by ' + order.host + '.');
    if (order.stage === 2) {
      button(panel, 'Authorise this delivery', () => advance(3, 'Shopper authorised delivery to ' + order.location + '.'));
      button(panel, 'Request another option', () => advance(1, 'Shopper requested a different option.'), true);
    } else {
      button(panel, 'Accept instruction', () => advance(4, order.carrier + ' accepted the instruction.'));
      button(panel, 'Decline instruction', () => advance(1, order.carrier + ' declined. A new proposal needs shopper approval.'), true);
    }
  } else if (order.stage === 4) {
    add(panel, 'p', 'Confirm when the parcel has been placed in ' + order.location + '.');
    button(panel, 'Confirm parcel deposited', () => {
      if (order.stage !== 4) return;
      if (order.carrier !== order.host) ledger.push({parcel: order.id, payer: order.carrier, payee: order.host});
      advance(5, order.host + ' locker use confirmed.');
    });
  } else {
    add(panel, 'p', 'Ready for collection at ' + order.location + '.');
    button(panel, 'Try another parcel with this profile', () => {
      previousCarrier = order.carrier;
      order = newParcel();
      render('New parcel created. Your preferred area was retained.');
      byId('heading').focus();
    });
  }
  byId('history').replaceChildren();
  for (const event of order.events) add(byId('history'), 'li', event);
  const summary = byId('ledger');
  summary.replaceChildren();
  add(summary, 'small', 'Demo agreement · €1.20 per confirmed use of the other operator’s locker.');
  if (order.stage === 5 && order.host === order.carrier) add(summary, 'p', 'Own locker used. No fee for this parcel.');
  if (!ledger.length) add(summary, 'p', 'No inter-operator fees recorded.');
  for (const row of ledger) add(summary, 'p', 'PB-' + row.parcel + ' · ' + row.payer + ' owes ' + row.payee + ' €1.20.');
  byId('status').textContent = message;
}
render();
