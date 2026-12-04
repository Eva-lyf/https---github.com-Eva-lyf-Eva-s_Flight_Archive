/* Renderer-independent civil-time calculation. No solar-time or geographic rules. */
(function(root){
'use strict';
const zones=typeof module!=='undefined'&&module.exports?require('./airport-timezones.js'):root.AirportTimezones;
const formatters=new Map();
function formatter(zone){
 if(!formatters.has(zone))formatters.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}));
 return formatters.get(zone);
}
function wallAt(utc,zone){
 const p=Object.fromEntries(formatter(zone).formatToParts(utc).map(v=>[v.type,v.value]));
 return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);
}
function offsetAt(utc,zone){return (wallAt(utc,zone)-utc)/60000;}
function localToUtc(local,zone,disambiguation='reject'){
 if(!['reject','earlier','later'].includes(disambiguation))throw new RangeError('Invalid disambiguation');
 if(typeof local!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local))throw new TypeError('Local timestamp must be YYYY-MM-DDTHH:mm');
 const wall=Date.parse(local+':00Z');
 if(!Number.isFinite(wall)||new Date(wall).toISOString().slice(0,16)!==local)throw new RangeError('Invalid local date/time');
 // Gather both offsets around transitions; round-trip candidates to reject gaps.
 const offsets=new Set();
 for(let hour=-48;hour<=48;hour+=6)offsets.add(offsetAt(wall+hour*3600000,zone));
 const matches=[...offsets].map(o=>wall-o*60000).filter(utc=>wallAt(utc,zone)===wall).sort((a,b)=>a-b);
 if(!matches.length)throw new RangeError('Nonexistent local time in '+zone);
 if(matches.length>1&&disambiguation==='reject')throw new RangeError('Ambiguous local time; specify earlier or later');
 return disambiguation==='later'?matches[matches.length-1]:matches[0];
}
function resolveAirport(code,airportTimezones=zones){
 const iata=typeof code==='string'?code.trim().toUpperCase():'';
 const zone=Object.hasOwn(airportTimezones,iata)?airportTimezones[iata]:null;
 if(!/^[A-Z]{3}$/.test(iata)||!zone)throw new RangeError('Unknown airport IATA code: '+code);
 formatter(zone);return zone;
}
function calculateFiberQuantities(input,{totalFibers=180,airportTimezones=zones}={}){
 if(!Number.isSafeInteger(totalFibers)||totalFibers<0)throw new RangeError('totalFibers must be a nonnegative safe integer');
 const departureTimezone=resolveAirport(input.departureAirport,airportTimezones);
 const arrivalTimezone=resolveAirport(input.arrivalAirport,airportTimezones);
 const departureUtc=localToUtc(input.departureLocal,departureTimezone,input.departureDisambiguation);
 const supplied=input.flightDurationMinutes;
 if(supplied!==undefined&&(!Number.isFinite(supplied)||supplied<=0||!Number.isInteger(supplied)))throw new RangeError('Flight duration must be positive whole minutes');
 let arrivalUtc;
 if(input.arrivalLocal!==undefined){
  arrivalUtc=localToUtc(input.arrivalLocal,arrivalTimezone,input.arrivalDisambiguation);
 }else{
  if(supplied===undefined)throw new TypeError('Arrival timestamp or flight duration required');
  arrivalUtc=departureUtc+supplied*60000;
 }
 const flightDurationMinutes=(arrivalUtc-departureUtc)/60000;
 if(!Number.isFinite(flightDurationMinutes)||flightDurationMinutes<=0)throw new RangeError('Arrival must follow departure in UTC');
 if(supplied!==undefined&&supplied!==flightDurationMinutes)throw new RangeError('Flight duration conflicts with supplied timestamps');
 const departureUtcOffsetMinutes=offsetAt(departureUtc,departureTimezone);
 const arrivalUtcOffsetMinutes=offsetAt(arrivalUtc,arrivalTimezone);
 const offsetDifferenceMinutes=arrivalUtcOffsetMinutes-departureUtcOffsetMinutes;
 const elapsedWeight=flightDurationMinutes,timezoneWeight=Math.abs(offsetDifferenceMinutes);
 const totalWeight=elapsedWeight+timezoneWeight;
 const elapsedRatio=elapsedWeight/totalWeight,timezoneRatio=timezoneWeight/totalWeight;
 const elapsedCount=Math.round(totalFibers*elapsedRatio),timezoneCount=totalFibers-elapsedCount;
 return {totalFibers,flightDurationMinutes,departureTimezone,arrivalTimezone,departureUtc,arrivalUtc,departureUtcOffsetMinutes,arrivalUtcOffsetMinutes,offsetDifferenceMinutes,elapsedWeight,timezoneWeight,totalWeight,elapsedRatio,timezoneRatio,elapsedCount,timezoneCount,elapsedDirection:'right',timezoneDirection:offsetDifferenceMinutes<0?'left':offsetDifferenceMinutes>0?'right':null};
}
const api={calculateFiberQuantities,resolveAirport,localToUtc};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FiberQuantity=api;
})(globalThis);
