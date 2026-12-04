const {test}=require('node:test'),assert=require('node:assert/strict');
const policy=require('../js/map-policy.js'),airports=require('../js/airport-coordinates.js');
test('EWR to LAX and reverse are always static',()=>{assert.equal(policy.requiresFollow(airports.EWR,airports.LAX),false);assert.equal(policy.requiresFollow(airports.LAX,airports.EWR),false);assert.equal(policy.isWestbound(airports.EWR,airports.LAX),true);assert.equal(policy.isWestbound(airports.LAX,airports.EWR),false);});
test('Distance threshold applies worldwide, independent of viewport and state boundaries',()=>{assert.equal(policy.requiresFollow(airports.EWR,airports.BOS),false);assert.equal(policy.requiresFollow(airports.LHR,airports.CDG),false);assert.equal(policy.requiresFollow(airports.JFK,airports.PVG),true);});
