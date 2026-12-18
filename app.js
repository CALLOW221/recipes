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
  const ingredients=Array.isArray(recipe.ingredients)&&recipe.ingredients.length
    ?'<ul>'+recipe.ingredients.map(item=>'<li>'+safe(item)+'</li>').join("")+'</ul>'
    :'<p class="missing">Original ingredients and quantities have not yet been imported from the source recipe sheet.</p>';
  const method=Array.isArray(recipe.method)&&recipe.method.length
    ?'<ol>'+recipe.method.map(step=>'<li>'+safe(step)+'</li>').join("")+'</ol>'
    :'<p class="missing">The original cooking method has not yet been imported.</p>';
  const allergens=Array.isArray(recipe.allergens)&&recipe.allergens.length
    ?'<p>'+recipe.allergens.map(safe).join(", ")+'</p>'
    :'<p class="missing">Allergen information is awaiting verification against the original recipe sheet. Do not use this page as an allergen reference yet.</p>';
  return '<div class="recipe-detail"><a class="back-link" href="#collection" id="backToCollection">← Back to collection</a><span class="cat">'+safe(recipe.category)+'</span><h2 class="detailtitle">'+safe(recipe.title)+'</h2><p class="detail-intro">From the Recipes collection.</p>'+section("Ingredients",ingredients)+section("Method",method)+section("Allergen information",allergens)+'<p class="source-note">Recipe details are being migrated. Any section marked as awaiting import is intentionally left blank rather than guessed.</p><button class="print" id="printRecipe" type="button">Print this recipe</button></div>';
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
