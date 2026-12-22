// Run with node tests/sun.cjs [plugin folder].
const assert = require("node:assert/strict")
const fs = require("node:fs")
const vm = require("node:vm")
const root = process.argv[2] || "pl.local.czteryporyroku"
const sky = {}
vm.runInNewContext(fs.readFileSync(root + "/contents/ui/Sky.js", "utf8"), sky)
function arc(lat,lon,month,year=2026) {
    const midnight=Date.UTC(year,month-1,21)-lon*240000
    const points=[]
    for(let i=0;i<1440;i++) {
        const pos=sky.sunPosition(midnight+i*60000,{lat,lon})
        assert([pos.x,pos.lift,pos.altitude,...pos.light].every(Number.isFinite))
        assert(pos.light.every(x=>x>=0 && x<=1))
        assert(pos.lift>=0 && pos.lift<=158)
        if(pos.altitude>0) points.push(pos)
    }
    return points
}
for(const [lat,lon] of [[51.11,17.04],[-33.87,151.21],[0,179.9],[40.72,-74]]) {
    for(const month of [3,6,9,12]){
        const a=arc(lat,lon,month)
        assert(a[0].x>=403 && a[0].x<408)
        assert(a.at(-1).x>1344 && a.at(-1).x<=1349)
        assert(a.every((p,i)=>!i || p.x>=a[i-1].x))
        const noon=a[Math.floor(a.length/2)]
        assert(noon.x>500 && noon.x<1180 && noon.lift>120)
    }
}
for(const lat of [69.65,90,-90]) {
    const summer=arc(lat,18.96,lat>0?6:12)
    assert.equal(summer.length,1440)
    assert.equal(arc(lat,18.96,lat>0?12:6).length,0)
    assert(Math.abs(summer[0].x-summer.at(-1).x)<10)
}
console.log("PASS solar arc, seasons, both hemispheres, date line and polar day/night")
