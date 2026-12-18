const grid=document.querySelector("#grid");
const search=document.querySelector("#search");
const count=document.querySelector("#count");
const dialog=document.querySelector("#detail");
const body=document.querySelector("#detailBody");
let category="All";
const data=window.RECIPES||[];

function safe(value=""){
  return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function slug(title){
  return title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
}
function recipeBySlug(value){return data.find(recipe=>slug(recipe.title)===value);}
function render(){
  const q=search.value.toLowerCase().trim();
  const items=data.filter(recipe=>(category==="All"||recipe.category===category)&&recipe.title.toLowerCase().includes(q));
  count.textContent=items.length+" of "+data.length+" verified recipe titles";
  if(!items.length){
    grid.innerHTML='<p class="empty">No recipes found. Try another search or category.</p>';
    return;
  }
  grid.innerHTML=items.map((recipe,index)=>'<button class="card" type="button" data-slug="'+safe(slug(recipe.title))+'" aria-label="Open '+safe(recipe.title)+'"><span class="visual t'+index%3+'" aria-hidden="true">'+safe(recipe.icon||"🍽️")+'</span><span class="cardbody"><span class="cat">'+safe(recipe.category)+'</span><span class="cardtitle">'+safe(recipe.title)+'</span><span class="cardfoot"><span>View recipe</span><span aria-hidden="true">↗</span></span></span></button>').join("");
  grid.querySelectorAll(".card").forEach(card=>card.addEventListener("click",()=>navigateToRecipe(card.dataset.slug)));
}
function section(title,content){
  return '<section class="recipe-section"><h3>'+title+'</h3>'+content+'</section>';
}
function recipeMarkup(recipe){
  const details=(window.RECIPE_DETAILS||{})[recipe.title]||{};
  const list=(items,ordered=false)=>Array.isArray(items)&&items.length?'<'+(ordered?'ol':'ul')+'>'+items.map(item=>'<li>'+safe(item)+'</li>').join('')+'</'+(ordered?'ol':'ul')+'>':'<p class="missing">Not yet imported from the source recipe sheet.</p>';
  const sectionIf=(title,value)=>value?section(title,'<p>'+safe(value)+'</p>'):'';
  const meta=[["Serves / makes",details.serves],["Preparation",details.preparation],["Cooking",details.cooking],["Total time",details.total],["Heat / oven setting",details.heat]].filter(x=>x[1]);
  const metadata=meta.length?'<div class="recipe-meta">'+meta.map(x=>'<div><small>'+safe(x[0])+'</small><b>'+safe(x[1])+'</b></div>').join('')+'</div>':'';
  const allergens=details.allergens?'<p>'+safe(details.allergens)+'</p>':'<p class="missing">Allergen information is awaiting verification against the original recipe sheet. Do not use this page as an allergen reference yet.</p>';
  const extras=sectionIf("Nutritional considerations",details.nutrition)+sectionIf("Practical skills",details.skills)+sectionIf("Presentation",details.presentation);
  const safety=details.safety?list(details.safety):'<p class="missing">Food-safety notes have not yet been imported.</p>';
  return '<div class="recipe-detail"><a class="back-link" href="#collection" id="backToCollection">← Back to collection</a><span class="cat">'+safe(recipe.category)+'</span><h2 class="detailtitle">'+safe(recipe.title)+'</h2><p class="detail-intro">Prepare carefully. Work safely. Evaluate honestly.</p>'+metadata+section("Ingredients",list(details.ingredients))+section("Equipment",list(details.equipment))+section("Allergen information",allergens)+section("Method",list(details.method,true))+section("Food safety",safety)+extras+'<p class="source-note">Transcribed from the supplied recipe sheet. Check every packet and any substitutions; avoid cross-contact. Allergen information does not guarantee suitability for someone with an allergy.</p><button class="print" id="printRecipe" type="button">Print this recipe</button></div>';
}
function openRecipe(recipe){
  if(!recipe)return;
  body.innerHTML=recipeMarkup(recipe);
  if(!dialog.open)dialog.showModal();
  document.querySelector("#printRecipe").addEventListener("click",()=>window.print());
}
function navigateToRecipe(value){
  const next="#recipe/"+value;
  if(location.hash!==next)history.pushState(null,"",next);
  openRecipe(recipeBySlug(value));
}
function syncRoute(){
  const match=location.hash.match(/^#recipe\/(.+)$/);
  if(match){
    const recipe=recipeBySlug(decodeURIComponent(match[1]));
    if(recipe){openRecipe(recipe);return;}
  }
  if(dialog.open)dialog.close();
}
search.addEventListener("input",render);
document.querySelector("#filters").addEventListener("click",event=>{
  const button=event.target.closest("button[data-cat]");
  if(!button)return;
  category=button.dataset.cat;
  document.querySelectorAll("#filters button").forEach(item=>item.classList.toggle("active",item===button));
  render();
});
document.querySelector("#close").addEventListener("click",()=>{
  dialog.close();
  if(location.hash.startsWith("#recipe/"))history.pushState(null,"", "#collection");
});
dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});
dialog.addEventListener("close",()=>{if(location.hash.startsWith("#recipe/"))history.replaceState(null,"", "#collection");});
document.querySelector("#printAll").addEventListener("click",()=>window.print());
document.querySelector("#year").textContent=new Date().getFullYear();
window.addEventListener("popstate",syncRoute);
window.addEventListener("hashchange",syncRoute);
render();
syncRoute();
