"""Offline role and workflow tests. Run with Python Playwright and Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parent
if root.name=='tests':root=root.parent
mock="""
let eventHandler;
const changes=[];
window.reads=[];
const org={id:'org',kind:'retailer',name:'Fictional store',verified:true};
window.login=(role,verified=true)=>{
  org.kind=role==='admin'?'retailer':role;org.verified=verified;
  window.role=role;
  eventHandler('SIGNED_IN',{user:{id:'test',email:'fictional@example.invalid'}});
};
window.fail=false;
window.testBills=[];
window.empty=false;
const db={
 auth:{onAuthStateChange(fn){eventHandler=fn},signOut(){eventHandler('SIGNED_OUT',null);return {data:{}}},
 mfa:{getAuthenticatorAssuranceLevel(){return {data:{currentLevel:window.level}}}}},
 from(table){
   window.reads.push(table);
   let write=false;
   const q={range(){return q},eq(){return q},is(){return q},order(){return q},select(){return q},maybeSingle(){return q},
     update(d){
       if(table==='pilot_invoice_tests'&&d.status){
         const bill=window.testBills[0];
         bill.status=d.status;
         if(d.status==='shared_test')bill.shared_at='2026-12-19';
       }
       changes.push([table,d]);write=true;return q},
     insert(d){
       if(table==='pilot_invoice_tests')window.testBills=[{
         id:'test-123',retailer_id:d.retailer_id,retailer_name:'Fictional store',status:'draft',
         starts_on:'2026-12-19',amount_cents:9900
       }];
       if(table==='parcel_approvals')window.testApproval={...d,code:'private-test-code',retailer_name:'Test shop',expires_at:new Date(Date.now()+1800000).toISOString()};
       return this.update(d)
     },
     delete(){window.testApproval=null;return this.update({removed:true})},
     then(resolve){
       const business=['courier','retailer'].includes(window.role);
       const rows={pilot_invoice_tests:window.testBills,notification_inbox:[],retailer_request_metrics:null,locker_statements:null,locker_receipts:[],parcel_approvals:window.testApproval||null,platform_admins:window.role==='admin'?[{}]:[],profiles:{display_name:'Test Person'},
        memberships:business?[{organization_id:'org'}]:[],
        organizations:business||window.role==='admin'?[org]:[],
        assignable_couriers:[{id:'partner',name:'Fictional delivery'}],
        shipments:[{id:'s',recipient_id:'test',retailer_id:'org',courier_id:window.role==='courier'?'org':null,reference:'TEST-101'}],
        delivery_requests:[{id:'r',shipment_id:'s',status:'pending',instruction:'Leave at front desk'},
          {id:'z',shipment_id:'foreign',status:'pending',instruction:'Outside scope'}]};
       resolve(window.fail?{error:{}}:{count:0,data:write?(window.empty?[]:[{id:'r'}]):rows[table]});
     }};
   return q;
 }
};
"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    width=int(os.getenv('VIEWPORT_WIDTH','360'))
    page=browser.new_page(viewport={'width':width,'height':800},has_touch=width<=430,is_mobile=width<=430)
    page.set_default_timeout(3000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    code=mock+'\n'+'\n'.join((root/'app.js').read_text().splitlines()[2:])+'\nwindow.changes=changes;'
    def serve(route):
        if route.request.url=='https://test.invalid/':route.fulfill(content_type='text/html',body=(root/'index.html').read_text())
        elif route.request.url=='https://test.invalid/app.js':route.fulfill(content_type='text/javascript',body=code)
        else:route.abort()
    page.route('**/*',serve)
    page.goto('https://test.invalid/')
    def expect(text):
        page.get_by_text(text,exact=True).first.wait_for()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),text
        assert 'Outside scope' not in page.locator('body').inner_text()
    def click(text):page.get_by_role('button',name=text,exact=True).click()
    def absent(selector):assert not page.locator(selector).first.is_visible(),selector
    def login(role):page.evaluate('r=>login(r)',role)
    login('recipient')
    expect('Recipient dashboard')
    expect('Delivery updates · 0 unread')
    page.locator('#inbox summary').click()
    expect('You’re caught up.')
    click('All updates')
    expect('No updates yet.')
    click('Unread only')
    expect('You’re caught up.')
    page.locator('#approval input[name=retailer_id]').fill('org')
    page.locator('#approval input[name=reference]').fill('TEST-101')
    click('Create 30-minute code')
    expect('Test shop')
    absent('#approval code')
    click('Show one-time code')
    expect('private-test-code')
    click('Cancel code')
    expect('Link a parcel')
    absent('#shipments textarea')
    absent('#admin')
    page.on('dialog',lambda dialog:dialog.accept())
    click('Withdraw request')
    expect('Request withdrawn.')
    assert page.evaluate('changes.at(-1)[1]')=={'status':'withdrawn'}
    login('retailer')
    expect('Retailer dashboard')
    absent('#profileCard')
    absent('#requests button')
    page.locator('#shipments select').select_option('partner')
    page.locator('#shipments button').click()
    expect('Saved.')
    assert page.evaluate('changes.at(-1)[1]')=={'courier_id':'partner'}
    login('courier')
    expect('Courier dashboard')
    absent('#retailerTools form')
    page.locator('#requests select').select_option('too_late')
    click('Reject')
    expect('Request rejected.')
    assert page.evaluate('changes.at(-1)[1]')=={'status':'rejected','decline_reason':'too_late'}
    page.evaluate('window.empty=true')
    click('Accept')
    expect('No change. Check the latest request status.')
    page.evaluate('window.empty=false')
    page.evaluate("login('retailer',false)")
    expect('Business verification pending')
    absent('#requests')
    absent('#shipments')
    page.evaluate("window.reads=[];window.level='aal1';login('admin')")
    expect('Set up or verify authenticator')
    absent('#adminTools form')
    absent('#adminBusinesses')
    assert page.evaluate('reads')==['platform_admins']
    absent('#workspace')
    page.evaluate("window.level='aal2';login('admin')")
    expect('Register business')
    assert page.locator('#adminBusinesses').is_visible()
    page.locator('#adminBilling select').select_option('org')
    click('Create test draft')
    expect('Status · Draft')
    expect('Amount due · €0.00')
    click('Show in test account')
    expect('Status · Shared in test account')
    click('Simulate payment')
    expect('Status · Payment simulated')
    login('retailer')
    expect('Retailer dashboard')
    expect('Status · Payment simulated')
    assert page.get_by_role('button',name='Simulate payment').count()==0
    page.locator('#storeBilling button').first.click()
    expect('Testrechnung')
    expect('Status · Zahlung simuliert')
    login('courier')
    expect('Courier dashboard')
    absent('#storeBilling')
    login('admin')
    expect('Register business')
    page.evaluate('window.fail=true')
    page.locator('#adminRefresh').click()
    expect('Unable to load your dashboard')
    absent('#admin')
    page.evaluate("window.fail=false;login('recipient')")
    expect('Recipient dashboard')
    click('Sign out')
    expect('Account access')
    assert not page.locator('#requests').inner_text()
    assert not page.locator('#profile input').input_value()
    with page.expect_navigation():
        page.locator('#switchLanguage').click()
    expect('Kontozugang')
    assert page.locator('html').get_attribute('lang')=='de'
    login('recipient')
    expect('Meine Pakete')
    expect('TEST-101 · ausstehend')
    expect('Leave at front desk')
    expect('Paket verknüpfen')
    assert page.locator('#profile input').input_value()=='Test Person'
    click('Anfrage zurückziehen')
    expect('Anfrage zurückgezogen.')
    login('retailer')
    expect('Händlerübersicht')
    expect('Sendung erstellen')
    expect('Fictional store · Händler')
    login('courier')
    expect('Zustellübersicht')
    expect('Belege für Partnerstationen')
    click('Annehmen')
    expect('Anfrage angenommen.')
    page.evaluate("window.level='aal1';login('admin')")
    expect('Authenticator einrichten oder bestätigen')
    absent('#adminBusinesses')
    page.evaluate("window.level='aal2';login('admin')")
    expect('Unternehmen registrieren')
    expect('Manueller Rechnungstest')
    click('Abmelden')
    with page.expect_navigation():
        page.locator('#switchLanguage').click()
    expect('Account access')
    assert page.locator('html').get_attribute('lang')=='en'
    assert not errors,errors
    print(f'PASS {width}px role isolation, MFA controls, assignment, withdrawal, rejection, stale write, failed refresh, logout')
    browser.close()
