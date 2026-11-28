function luminance(hex:string){
 const rgb=hex.slice(1).match(/[a-f\d]{2}/gi);
 if(!rgb||rgb.length!==3)return 0;
 const [r,g,b]=rgb.map(value=>{
  const channel=parseInt(value,16)/255;
  return channel<=0.04045?channel/12.92:((channel+0.055)/1.055)**2.4;
 });
 return 0.2126*r+0.7152*g+0.0722*b;
}

export function invitationInk(color:string,background:string){
 const ink=luminance(color),paper=luminance(background);
 if((Math.max(ink,paper)+0.05)/(Math.min(ink,paper)+0.05)>=4.5)return color;
 return (paper+0.05)/0.05>=1.05/(paper+0.05)?'#000000':'#ffffff';
}
