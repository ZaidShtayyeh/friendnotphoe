/* Shared by the browser and static-page builder so public URLs stay identical. */
(function(scope){
 'use strict';
 const slug=value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const cardPath=card=>'/'+slug(card.name)+'/';
 const postPath=post=>'/'+slug(post.title)+'/';
 function resolve(pathname,hash,{cards,posts}){
  const cardHash=hash.match(/^#card\/([^/]+)$/),postHash=hash.match(/^#post-(\d+)$/);
  if(cardHash){const card=cards.find(c=>slug(c.name)===cardHash[1]);return card?{kind:'card',item:card,path:cardPath(card)}:null;}
  if(postHash){const post=posts.find(p=>p.id===Number(postHash[1]));return post?{kind:'article',item:post,path:postPath(post)}:null;}
  if(hash)return null;
  const route=pathname.replace(/\/index\.html$/,'/').replace(/\/?$/,'/');
  const card=cards.find(c=>cardPath(c)===route||'/cards'+cardPath(c)===route);
  if(card)return {kind:'card',item:card,path:cardPath(card)};
  const post=posts.find(p=>postPath(p)===route);
  return post?{kind:'article',item:post,path:postPath(post)}:null;
 }
 const api={slug,cardPath,postPath,resolve};
 if(typeof module==='object'&&module.exports)module.exports=api;
 scope.FnpRoutes=api;
})(typeof window==='object'?window:globalThis);
