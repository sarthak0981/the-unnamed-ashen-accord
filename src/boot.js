
"use strict";
const $=id=>document.getElementById(id),cv=$('world');
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false})||cv.getContext('webgl2',{alpha:false,antialias:false});
if(gl){
 // Keep the individual classic scripts in their original order and scopes.
 for(const part of $('engine').content.querySelectorAll('script')){
  const tag=document.createElement('script');
  tag.textContent=part.textContent;
  document.body.appendChild(tag);
 }
}else{
 overture.abort();$('loading').hidden=cv.hidden=true;
 $('helpMark').src=$('identity').href;
 $('graphicsHelp').hidden=false;
 $('retryGraphics').onclick=()=>location.reload();
}
$('engine').remove();
