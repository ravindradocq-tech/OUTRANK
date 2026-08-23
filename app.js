const supabaseUrl = 'https://kskegtsiswkiedxxyafq.supabase.co';
const supabaseKey = 'sb_publishable_z53HWLlImBfqzfg7Ty9GxQ_oGFZCMTE';
const sb = supabase.createClient(supabaseUrl, supabaseKey);
const KEY = "outrank_mvp_listings_v1";

const seed = [
  {id:"1",name:"Nova AI",url:"https://example.com",description:"AI tools for modern teams.",bid:42,clicks:124},
  {id:"2",name:"LaunchLab",url:"https://example.com",description:"A toolkit for startup founders.",bid:31,clicks:87},
  {id:"3",name:"BuildStack",url:"https://example.com",description:"Simple infrastructure for builders.",bid:18,clicks:51}
];

function getListings(){
  const raw = localStorage.getItem(KEY);
  if(!raw){ localStorage.setItem(KEY, JSON.stringify(seed)); return seed; }
  return JSON.parse(raw);
}
function saveListings(x){ localStorage.setItem(KEY, JSON.stringify(x)); }

function render(){
  const board = document.getElementById("board");
  const items = getListings().sort((a,b)=>b.bid-a.bid || a.created-a.created);
  document.getElementById("listing-count").textContent = `${items.length} listings`;
  board.innerHTML = items.map((x,i)=>`
    <article class="row">
      <div class="rank ${i===0?'top':''}">#${i+1}</div>
      <div>
        <div class="name">${escapeHtml(x.name)}</div>
        <div class="desc">${escapeHtml(x.description || x.url)}</div>
      </div>
      <div class="bid">$${Number(x.bid).toFixed(0)}</div>
      <div class="clicks">${x.clicks||0} clicks</div>
      <button class="outbid" onclick="outbid('${x.id}')">Outbid →</button>
    </article>`).join("");
}

function outbid(id){
  const items=getListings();
  const target=items.find(x=>x.id===id);
  const max=Math.max(...items.map(x=>Number(x.bid)),0);
  const next=Math.max(Number(target.bid)+1,max+1);
  document.getElementById("bid").value=next;
  document.getElementById("name").value=target.name;
  document.getElementById("url").value=target.url;
  document.getElementById("description").value=target.description||"";
  document.getElementById("form-message").textContent=`To take the next position, place a test bid of $${next}.`;
  location.hash="submit";
}

document.getElementById("listing-form").addEventListener("submit",e=>{
  e.preventDefault();
  const name=document.getElementById("name").value.trim();
  const url=document.getElementById("url").value.trim();
  const description=document.getElementById("description").value.trim();
  const bid=Number(document.getElementById("bid").value);
  const msg=document.getElementById("form-message");
  if(!name || !url || !Number.isFinite(bid) || bid<1){msg.textContent="Please enter valid details.";return;}
  const items=getListings();
  const clean=url.replace(/\/$/,"").toLowerCase();
  const existing=items.find(x=>x.url.replace(/\/$/,"").toLowerCase()===clean);
  if(existing){
    if(bid<=Number(existing.bid)){msg.textContent=`Your bid must be higher than $${existing.bid}.`;return;}
    existing.bid=bid; existing.name=name; existing.description=description;
    msg.textContent=`Updated. ${name} is now bidding $${bid}.`;
  }else{
    items.push({id:crypto.randomUUID(),name,url,description,bid,clicks:0,created:Date.now()});
    msg.textContent=`Added ${name} with a $${bid} test bid.`;
  }
  saveListings(items); render(); e.target.reset();
});

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));
}
render();
