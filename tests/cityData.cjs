// Load the city list the page uses, in the order index.html names it.
const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');
module.exports=()=>{
 const files=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/src="(cities[^"]*\.js)"/g)].map(m=>m[1]);
 return new Function(files.map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n')+';return cityList')();
};
