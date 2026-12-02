// Approved option 1: Georgia Bold outlined once, with the original tatreez crest.
// Small shared overlays preserve every original card/photo byte.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(dir,'..');
const type=JSON.parse(await fs.readFile(path.join(dir,'sources/footer-serif-path.json'),'utf8'));
for(const color of ['blue','green','gold']){
 const background=(await fs.readFile(path.join(dir,'sources/footer-'+color+'-background.png'))).toString('base64');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="2100" viewBox="0 0 1500 2100"><title>Approved ${color} footer: @friend_not_phoe, printed serif</title><image x="639" y="2006" width="222" height="94" href="data:image/png;base64,${background}"/><g transform="scale(1.4150943396226414)"><path d="${type.path}" transform="${type.transform}" fill="${type.ink}"/></g></svg>\n`;
 await fs.writeFile(path.join(root,'assets/card-finish-v1/footer-'+color+'.svg'),svg);
}
console.log('Built three approved footer overlays.');
