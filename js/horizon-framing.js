/* Perspective sphere framing, in pixels. No geometry distortion or image mask. */
(function(root){
 function horizonFrame(width,height,distance){
  const radius=Math.max(width*1.3,height*1.25)*.70,rise=height*.20;
  const edgeRise=cx=>Math.sqrt(radius*radius-(width-cx)**2)-Math.sqrt(radius*radius-cx*cx);
  let low=width/2,high=radius*.995;
  for(let i=0;i<60;i++){const mid=(low+high)/2;if(edgeRise(mid)<rise)low=mid;else high=mid;}
  const cx=(low+high)/2,cy=height*.18+Math.sqrt(radius*radius-(width/2-cx)**2);
  const fov=2*Math.atan(height/(2*radius*Math.sqrt(distance*distance-1)))*180/Math.PI;
  return {radius,cx,cy,fov,offset:[cx-width/2,cy-height/2],left:cy-Math.sqrt(radius*radius-cx*cx),right:cy-Math.sqrt(radius*radius-(width-cx)**2)};
 }
 if(typeof module!=='undefined'&&module.exports)module.exports=horizonFrame;else root.horizonFrame=horizonFrame;
})(globalThis);
