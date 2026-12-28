import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const SUPABASE_URL='https://xcariphntrpiwprxvjpq.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_Fp0z6sz8VNWYrFLpkHJwhQ_Lt6HRe8L';
const supabase=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
const $=id=>document.getElementById(id);
const products={
 pop2d:{title:'POP2D',kicker:'2D EDITION',description:'Explore Dune, meet the wildlife and build your place in the POP world.',url:'../pop2d.html',demoUrl:'https://13d3e9cc.popeys-dune-sneak-peek.pages.dev/',status:'IN DEVELOPMENT',news:[['Dune world development','The Dune map continues to take shape, with its creek crossings and exploration systems.','Development update']]},
 pop3d:{title:'POP3D',kicker:'3D EDITION',description:'The 3D adventure is planned as another part of the shared POP world.',url:'../index.html#editions',status:'COMING SOON',news:[['POP3D','The 3D edition is planned. Development news will appear here when available.','Project update']]},
 messages:{title:'POP-MESSAGES',kicker:'COMMUNITY APP',description:'Chat with your POP friends and stay connected across the POP community.',url:'https://pop-messages.pages.dev',status:'AVAILABLE',news:[['POP-MESSAGES','Open the current POP-MESSAGES app using your existing POP account.','App']]},
 account:{title:'YOUR POP ACCOUNT',kicker:'SHARED IDENTITY',description:'Your POP account is the identity shared across the POP ecosystem.',url:'../index.html',status:'CONNECTED ACCOUNT',news:[['One POP identity','Use your existing POP account across supported POP apps.','Account']]}
};
let current='pop2d';let signedInUser=null;let toons=[];let selectedToonId=null;
function showProduct(key){current=key;const p=products[key];document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.game===key));$('game-title').textContent=p.title;$('game-kicker').textContent=p.kicker;$('game-description').textContent=p.description;$('game-status').textContent=p.status;$('open-link').href=p.url;$('open-link').textContent=key==='account'?'OPEN POP WEBSITE ↗':'OPEN '+(key==='messages'?'APP':'GAME PAGE')+' ↗';$('demo-link').hidden=!p.demoUrl;if(p.demoUrl)$('demo-link').href=p.demoUrl;$('play-button').disabled=true;$('play-button').textContent='PLAY GAME';$('toon-section').hidden=!(key==='pop2d'||key==='pop3d');if(key==='pop2d'||key==='pop3d')renderToons();$('build-note').textContent=key==='messages'?'POP-MESSAGES opens as its own app.':'The selected toon will be loaded from the secure POP save when the game integration is ready. PLAY remains disabled until a verified production build and secure game handoff are connected.';$('news-list').replaceChildren(...p.news.map(([title,body,type])=>{const el=document.createElement('article');el.className='news-item';const strong=document.createElement('strong');strong.textContent=title;const desc=document.createElement('p');desc.textContent=body;const small=document.createElement('small');small.textContent=type;el.append(strong,desc,small);return el;}));}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>showProduct(b.dataset.game)));
function renderToons(){
 const list=$('toon-list');list.replaceChildren();$('toon-count').textContent=toons.length+' / 5 characters';
 if(!toons.length){const empty=document.createElement('p');empty.className='toon-empty';empty.textContent='No characters found on this POP account yet. Create a toon in the POP2D character area and it will appear here.';list.append(empty);return;}
 if(!toons.some(t=>t.id===selectedToonId))selectedToonId=toons[0].id;
 for(const toon of toons){const card=document.createElement('button');card.type='button';card.className='toon-card'+(toon.id===selectedToonId?' selected':'');card.setAttribute('aria-pressed',String(toon.id===selectedToonId));const avatar=document.createElement('span');avatar.className='toon-avatar';avatar.textContent=(toon.toon_name||'?').slice(0,1).toUpperCase();const info=document.createElement('span');info.className='toon-info';const name=document.createElement('strong');name.textContent=toon.toon_name;const meta=document.createElement('small');meta.textContent='LEVEL '+toon.level+' · '+(toon.character_role||'Adventurer');const xp=document.createElement('small');xp.textContent=Number(toon.xp||toon.current_xp||0).toLocaleString()+' XP';info.append(name,meta,xp);const mark=document.createElement('span');mark.className='toon-selected-mark';mark.textContent=toon.id===selectedToonId?'SELECTED':'SELECT';card.append(avatar,info,mark);card.addEventListener('click',()=>{selectedToonId=toon.id;renderToons();});list.append(card);}
}
async function loadToons(){
 if(!signedInUser)return;
 $('toon-status').textContent='Loading your characters…';
 const {data,error}=await supabase.from('toons').select('id,slot_number,toon_name,character_role,appearance,level,xp,current_xp,creatures_defeated,buk_buks,health,starting_area,starting_weapon,equipped_weapon,equipped_armour,equipped_accessory,position_x,position_y,home_x,home_y,discovered_camps,rescue_available_at,homestone_available_at,save_data,updated_at').eq('user_id',signedInUser.id).order('slot_number',{ascending:true});
 if(error){$('toon-status').textContent='Could not load characters: '+error.message;toons=[];renderToons();return;}
 toons=data||[];if(!toons.some(t=>t.id===selectedToonId))selectedToonId=toons[0]?.id||null;renderToons();$('toon-status').textContent=toons.length?'Your character saves are securely stored with your POP account.':'';
}

$('login-form').addEventListener('submit',async e=>{e.preventDefault();$('login-status').textContent='Signing in…';const {error}=await supabase.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});$('login-status').textContent=error?error.message:'';});
$('signout').addEventListener('click',async()=>{await supabase.auth.signOut();});
function renderSession(session){const signedIn=!!session;signedInUser=session?.user||null;$('login-panel').hidden=signedIn;$('library').hidden=!signedIn;$('signout').hidden=!signedIn;$('account-label').textContent=signedIn?(session.user.email||'POP member'):'Not signed in';if(signedIn){showProduct(current);queueMicrotask(()=>loadToons());}else{toons=[];selectedToonId=null;renderToons();}}
supabase.auth.onAuthStateChange((_event,session)=>renderSession(session));
showProduct(current);supabase.auth.getSession().then(({data})=>renderSession(data.session));
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));