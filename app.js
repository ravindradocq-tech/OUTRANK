const supabaseUrl = 'https://kskegtsiswkiedxxyafq.supabase.co';
const supabaseKey = 'sb_publishable_z53HWLlImBfqzfg7Ty9GxQ_oGFZCMTE';
const sb = supabase.createClient(supabaseUrl, supabaseKey);
let currentItems = [];

async function getListings(){
  const { data, error } = await sb
    .from('listings')
    .select('*')
    .order('bid_amount', { ascending: false })
    .order('updated_at', { ascending: true });
  if(error){ console.error(error); return []; }
  return data;
}

async function render(){
  const board = document.getElementById("board");
  currentItems = await getListings();
  document.getElementById("listing-count").textContent = `${currentItems.length} listings`;
  board.innerHTML = currentItems.map((x,i)=>`
    <article class="row">
      <div class="rank ${i===0?'top':''}">#${i+1}</div>
      <div>
        <div class="name">${escapeHtml(x.name)}</div>
        <div class="desc">${escapeHtml(x.description || x.website_url)}</div>
      </div>
      <div class="bid">$${Number(x.bid_amount).toFixed(0)}</div>
      <div class="clicks">${x.clicks||0} clicks</div>
      <button class="outbid" onclick="outbid('${x.id}')">Outbid →</button>
    </article>`).join("");
}

function outbid(id){
  const target = currentItems.find(x=>x.id===id);
  if(!target) return;
  const max = Math.max(...currentItems.map(x=>Number(x.bid_amount)), 0);
  const next = Math.max(Number(target.bid_amount)+1, max+1);
  document.getElementById("bid").value=next;
  document.getElementById("name").value=target.name;
  document.getElementById("url").value=target.website_url;
  document.getElementById("description").value=target.description||"";
  document.getElementById("form-message").textContent=`To take the next position, place a test bid of $${next}.`;
  location.hash="submit";
}

document.getElementById("listing-form").addEventListener("submit", async e=>{
  e.preventDefault();
  const name=document.getElementById("name").value.trim();
  const url=document.getElementById("url").value.trim();
  const description=document.getElementById("description").value.trim();
  const bid=Number(document.getElementById("bid").value);
  const msg=document.getElementById("form-message");
  if(!name || !url || !Number.isFinite(bid) || bid<1){msg.textContent="Please enter valid details.";return;}

  const clean=url.replace(/\/$/,"").toLowerCase();

  const { data: existingRows, error: findError } = await sb
    .from('listings')
    .select('*')
    .ilike('website_url', clean);

  if(insertError){ msg.textContent="ERROR: " + insertError.message; console.error(insertError); return; }

  const existing = existingRows && existingRows[0];

  if(existing){
    if(bid<=Number(existing.bid_amount)){
      msg.textContent=`Your bid must be higher than $${existing.bid_amount}.`;
      return;
    }
    const { error: updateError } = await sb
      .from('listings')
      .update({ name, description, bid_amount: bid, updated_at: new Date().toISOString() })
      .eq('id', existing.id);
    if(updateError){ msg.textContent="Update failed."; console.error(updateError); return; }
    msg.textContent=`Updated. ${name} is now bidding $${bid}.`;
  } else {
    const { error: insertError } = await sb
      .from('listings')
      .insert({ name, website_url: clean, description, bid_amount: bid, clicks: 0 });
    if(insertError){ msg.textContent="Could not add listing."; console.error(insertError); return; }
    msg.textContent=`Added ${name} with a $${bid} test bid.`;
  }

  await render();
  e.target.reset();
});

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));
}

render();
