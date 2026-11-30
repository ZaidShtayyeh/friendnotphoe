// Keep old /cards/name/ links working at the canonical /name/ address.
(()=>{const slug=document.currentScript?.dataset.card;if(slug&&/^[a-z0-9-]+$/.test(slug)){const query=new URLSearchParams(location.search);query.delete('v');location.replace('/'+slug+'/'+(query.size?'?'+query:'')+location.hash)};})();
