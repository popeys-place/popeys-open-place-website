import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const SUPABASE_URL='https://xcariphntrpiwprxvjpq.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_Fp0z6sz8VNWYrFLpkHJwhQ_Lt6HRe8L';
const supabase=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const products={
 pop2d:{title:'POP2D',kicker:'2D EDITION',description:'Explore Dune, meet the wildlife and build your place in the POP world.',url:'../pop2d.html',demoUrl:'https://13d3e9cc.popeys-dune-sneak-peek.pages.dev/',status:'IN DEVELOPMENT',news:[['Dune world development','The Dune map continues to take shape, with its creek crossings and exploration systems.','Development update']]},
 pop2d-demo:{title:'POP2D DUNE DEMO',kicker:'PLAYABLE DEMO',description:'Launch the Dune demo using your selected POP2D character. Your POP3D character remains separate.',url:'../characters/?edition=2d',status:'DEMO AVAILABLE',news:[['Dune demo','Choose your POP2D character in Character List, then continue to launch the Dune demo.','Playable demo']]},
 pop3d:{title:'POP3D',kicker:'3D EDITION',description:'The 3D adventure is planned as another part of the shared POP world.',url:'../index.html#editions',status:'COMING SOON',news:[['POP3D','The 3D edition is planned. Development news will appear here when available.','Project update']]},
 messages:{title:'POP-MESSAGES',kicker:'COMMUNITY APP',description:'Chat with your POP friends and stay connected across the POP community.',url:'https://pop-messages.pages.dev',status:'AVAILABLE',news:[['POP-MESSAGES','Open the current POP-MESSAGES app using your existing POP account.','App']]}
};
let current=params.get('edition')==='3d'?'pop3d':'pop2d',signedInUser=null;
function showProduct(key){current=key;const p=products[key];document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.game===key));$('game-title').textContent=p.title;$('game-kicker').textContent=p.kicker;$('game-description').textContent=p.description;$('game-status').textContent=p.status;$('play-button').disabled=true;$('play-button').textContent='PLAY GAME';$('build-note').textContent=key==='pop2d-demo'?'Character selection happens in POP Character List. Your POP account session is shared, so you should not need to sign in again.':'PLAY remains disabled until a verified production build and secure game handoff are connected.';$('news-list').replaceChildren(...p.news.map(([title,body,type])=>{const el=document.createElement('article');el.className='news-item';const strong=document.createElement('strong');strong.textContent=title;const desc=document.createElement('p');desc.textContent=body;const small=document.createElement('small');small.textContent=type;el.append(strong,desc,small);return el;}));}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>showProduct(b.dataset.game)));
$('login-form').addEventListener('submit',async e=>{e.preventDefault();$('login-status').textContent='Signing in…';const {error}=await supabase.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});$('login-status').textContent=error?error.message:'';});
$('signout').addEventListener('click',async()=>{await supabase.auth.signOut();});
function renderSession(session){const signedIn=!!session;signedInUser=session?.user||null;$('login-panel').hidden=signedIn;$('library').hidden=!signedIn;$('signout').hidden=!signedIn;$('account-label').textContent=signedIn?(session.user.email||'POP member'):'Not signed in';if(signedIn)showProduct(current);}
supabase.auth.onAuthStateChange((_event,session)=>renderSession(session));
showProduct(current);supabase.auth.getSession().then(({data})=>renderSession(data.session));
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));