// Approximate solar elevation following NOAA GML's General Solar Position Calculations.
// UTC plus longitude avoids a dependence on the desktop's time zone or DST.
function clamp(x){ return Math.max(0, Math.min(1, x)) }
function smooth(a,b,v){ var u=clamp((v-a)/(b-a)); return u*u*(3-2*u) }
function site(text){
    var a=String(text).split(",")
    if (a.length !== 2 || !a[0].trim() || !a[1].trim()) return null
    var y=Number(a[0]), x=Number(a[1])
    if (!isFinite(y) || !isFinite(x) || Math.abs(y)>90 || Math.abs(x)>180) return null
    return {lat: Math.round(y*100)/100, lon: Math.round(x*100)/100}
}
function sunPosition(ms, loc){
    var D=new Date(ms), y=D.getUTCFullYear()
    var start=Date.UTC(y,0,1), year=Date.UTC(y+1,0,1)-start
    var g=2*Math.PI*(ms-start-43200000)/year
    var e=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g))
    var d=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g)
    var rad=Math.PI/180
    var a=((D.getUTCHours()*60 + D.getUTCMinutes()+D.getUTCSeconds()/60+e)/4+loc.lon-180)*rad
    var lat=loc.lat*rad
    var el=Math.asin(Math.sin(lat)*Math.sin(d)+Math.cos(lat)*Math.cos(d)*Math.cos(a))/rad
    // Height is zero when the upper limb meets the apparent horizon.
    var height=el+.833
    var peak=90-Math.abs(loc.lat-d/rad)+.833
    var mean=Math.sin(lat)*Math.sin(d), swing=Math.cos(lat)*Math.cos(d)
    var limit=(Math.sin(-.833*rad)-mean)/Math.max(1e-10,swing)
    var span=Math.acos(Math.max(-1,Math.min(1,limit)))
    var hour=Math.atan2(Math.sin(a),Math.cos(a))
    // Map the morning and evening to the two gaps between the trees.
    // In the midnight sun the path must join continuously across local midnight.
    var t=Math.max(-1,Math.min(1,hour/Math.max(.001,span)))
    if (limit<=-1) {
        var turn=Math.min(.48,.001+Math.sqrt(-1-limit))
        t*=1-smooth(1-turn,1,Math.abs(t))
    }
    var across=t*(1.28-.28*t*t)
    var rise=Math.max(0,height)
    var lift=33*(1-Math.exp(-2.2*rise))+125*clamp(rise/Math.max(12,peak))
    return {altitude:height,x:876+472*across,lift:lift,light:light(el,Math.sin(a)>0)}
}
function sun(ms,loc) {
    return sunPosition(ms,loc).light
}
function light(el,west){
    return [smooth(-2,12,el), smooth(-8,-.4,el)*(1-smooth(1,11,el)),1-smooth(-12,-3,el),west?1:0]
}
function endpoint(loc){
    return "https://api.open-meteo.com/v1/forecast?latitude="+loc.lat.toFixed(2)+"&longitude="+loc.lon.toFixed(2)
        +"&current=weather_code,cloud_cover,precipitation,rain,showers,snowfall,wind_speed_10m,wind_direction_10m,visibility,temperature_2m,pressure_msl,snow_depth&timeformat=unixtime&wind_speed_unit=ms"
}
function valid(x){return typeof x==="number" && isFinite(x)}
var fireThreshold = 10
function needsFire(reading) {
    return !!reading && valid(reading.temperature_2m) && reading.temperature_2m < fireThreshold
}
function conditions(v){
    if (!v || !valid(v.weather_code) || !valid(v.cloud_cover) || v.cloud_cover<0 || v.cloud_cover>100) return null
    var code=v.weather_code
    var isSnow=(code>=71 && code<=77)||code===85||code===86
    var isRain=(code>=51 && code<=67)||(code>=80 && code<=82)||code>=95
    var wet=Math.max(0,Number(v.rain)||0)+Math.max(0,Number(v.showers)||0)
    var icy=Math.max(0,Number(v.snowfall)||0)
    var intensity=Math.max(0,Number(v.precipitation)||0)
    var snow=isSnow||icy>0 ? clamp(.34+.68*Math.sqrt(icy)+.08*Math.sqrt(intensity)) : 0
    var rain=isRain||wet>0 ? clamp(.25+.53*Math.sqrt(wet)+.1*Math.sqrt(intensity)) : 0
    if(code===75||code===86)snow=Math.max(.92,snow)
    if(code===73)snow=Math.max(.65,snow)
    if(code===65||code===82||code>=95)rain=Math.max(.86,rain)
    if(code===63||code===81)rain=Math.max(.6,rain)
    if(!rain&&!snow&&intensity>.001)rain=clamp(.19+.58*Math.sqrt(intensity))
    var fog=valid(v.visibility) ? .89*(1-smooth(250,4700,v.visibility)) : 0
    if(code===45||code===48)fog=Math.max(.82,fog)
    var speed=valid(v.wind_speed_10m)?v.wind_speed_10m:0
    var dir=valid(v.wind_direction_10m)?v.wind_direction_10m:270
    var wind=Math.min(3.1,speed*.32)*-Math.sin(dir*Math.PI/180)
    return [Math.max(v.cloud_cover/100,(snow||rain) ? .68 : 0),fog,snow,rain,wind]
}
function preset(mode){
    if(mode===2)return [0,0,0,0,0]
    if(mode===3)return [.94,.1,.78,0,1.3]
    if(mode===4)return [1,.23,0,.79,-1.62]
    if(mode===5)return [.93,.88,0,0,.27]
    if(mode===6)return [1,.06,0,0,-.8]
    return [.32,0,0,0,0]
}
// A preview only. Real weather is never requested during the demonstration.
function demo(seconds){
    var u=seconds%60
    var table=[
      [0,-15,0,0,0,0,0], [5,-11,0,0,0,0,0],
      [10,0,.06,0,0,0,0], [14,3,.08,0,0,0,.2],
      [18,24,0,0,0,0,.3], [22,30,.07,0,0,0,.3],
      [26,25,.94,.88,0,0,.4], [29,21,.94,.80,0,0,.2],
      [32,17,1,.21,0,.87,-1.5], [36,14,1,.17,0,.75,-1.3],
      [40,5,.12,0,0,0,.4], [44,.1,.02,0,0,0,.7],
      [48,-4,.79,.07,.87,0,1.4], [53,-8,.97,.16,.99,0,1.2],
      [56,-13,.69,.08,.56,0,.35], [60,-15,0,0,0,0,0]]
    var i=0
    while (i<table.length-2 && u>table[i+1][0])i++
    var a=table[i],b=table[i+1],f=smooth(a[0],b[0],u)
    var mix=[]
    for(var j=1;j<7;j++)mix.push(a[j]+(b[j]-a[j])*f)
    return {light:light(mix[0],u>30),weather:mix.slice(1)}
}

// Truncated lunar longitude, latitude and distance series (Meeus, chapter 47).
// UTC sets Earth's rotation. Approximate TT is used for the orbital arguments.
function moonOrbit(ms) {
    var rad = Math.PI / 180
    var ut = ms/86400000 - 10957.5
    var T = (ut + 69.184/86400) / 36525
    var t2 = T*T
    var L = (218.3164477 + 481267.88123421*T - .0015786*t2)*rad
    var D = (297.8501921 + 445267.1114034*T - .0018819*t2)*rad
    var m = (357.5291092 + 35999.0502909*T - .0001536*t2)*rad
    var a = (134.9633964 + 477198.8675055*T + .0087414*t2)*rad
    var f = (93.2720950 + 483202.0175233*T - .0036539*t2)*rad
    var s = Math.sin, c = Math.cos, E = 1 - .002516*T - .0000074*t2
    var A = (119.75+131.849*T)*rad
    var delta = 6.288774*s(a) + 1.274027*s(2*D-a) + .658314*s(2*D)
              + .213618*s(2*a) - .185116*E*s(m) - .114332*s(2*f)
              + .058793*s(2*D-2*a) + .057066*E*s(2*D-m-a)
              + .053322*s(2*D+a) + .045758*E*s(2*D-m) - .040923*E*s(m-a)
              - .03472*s(D) - .030383*E*s(m+a) + .015327*s(2*D-2*f)
              - .012528*s(a+2*f) + .01098*s(a-2*f) + .010675*s(4*D-a)
              + .010034*s(3*a) + .008548*s(4*D-2*a) - .007888*E*s(2*D+m-a)
              - .006766*E*s(2*D+m) - .005163*s(D-a) + .004987*E*s(D+m)
              + .004036*E*s(2*D-m+a) + .003994*s(2*D+2*a) + .003861*s(4*D)
              + .003665*s(2*D-3*a) - .002689*E*s(m-2*a) - .002602*s(2*D-a+2*f)
              + .00239*E*s(2*D-m-2*a) - .002348*s(D+a) + .002236*E*E*s(2*D-2*m)
              + .003958*s(A) + .001962*s(L-f) + .000318*s((53.09+479264.29*T)*rad)
    var lat = 5.128122*s(f) + .280602*s(a+f) + .277693*s(a-f) + .173237*s(2*D-f)
              + .055413*s(2*D-a+f) + .046271*s(2*D-a-f) + .032573*s(2*D+f)
              + .017198*s(2*a+f) + .009266*s(2*D+a-f) + .008822*s(2*a-f)
              + .008216*E*s(2*D-m-f) + .004324*s(2*D-2*a-f) + .0042*s(2*D+a+f)
              - .003359*E*s(2*D+m-f) + .002463*E*s(2*D-m-a+f)
              + .002211*E*s(2*D-m+f) + .002065*E*s(2*D-m-a-f)
              - .00187*E*s(m-a-f) + .001828*s(4*D-a-f) - .001794*E*s(m+f)
              - .001749*s(3*f) - .001565*E*s(m-a+f) - .001491*s(D+f)
              - .001475*E*s(m+a+f) - .00141*E*s(m+a-f) - .001344*E*s(m-f)
              - .001335*s(D-f) - .001302*s(3*a+f) + .001107*s(4*D-f)
              + .001021*s(4*D-a+f) - .002235*s(L) + .000382*s((313.45+481266.484*T)*rad)
              + .000175*(s(A-f)+s(A+f)) + .000127*s(L-a) - .000115*s(L+a)
    var km = 385000.56-20905.355*c(a)-3699.111*c(2*D-a)-2955.968*c(2*D)
           -569.925*c(2*a)+48.888*c(m)-3.149*c(2*f)+246.158*c(2*D-2*a)
           -152.138*c(2*D-m-a)-170.733*c(2*D+a)-204.586*c(2*D-m)
           -129.62*c(m-a)+108.743*c(D)+104.755*c(m+a)
    var eps = (23.439291-.0130042*T)*rad
    var lon=L+rad*delta, b=lat*rad
    var ra = Math.atan2(s(lon)*c(eps)-Math.tan(b)*s(eps),c(lon))
    var dec = Math.asin(s(b)*c(eps)+c(b)*s(eps)*s(lon))
    var sidereal = ((280.46061837+360.98564736629*ut+.000387933*t2)%360)*rad
    var centre = (1.914602-.004817*T)*s(m)+.019993*s(2*m)+.000289*s(3*m)
    var phase = (D+rad*(delta-centre+.00569))%(2*Math.PI)
    // USNO: geocentric altitude at first/last upper-limb contact, including
    // horizontal parallax, lunar semidiameter, and 34 arcminutes of refraction.
    var threshold = (Math.asin(6378.14/km)-Math.asin(1737.4/km))/rad - 34/60
    return {phase: phase<0 ? phase+2*Math.PI : phase, dec:dec, gha:sidereal-ra, threshold:threshold}
}
function moonAngle(ms) { return moonOrbit(ms).phase }

function moonPosition(ms, loc) {
    var orbit=moonOrbit(ms)
    var rad=Math.PI/180
    var h=orbit.gha+loc.lon*rad
    var hour=Math.atan2(Math.sin(h),Math.cos(h))
    var phi=loc.lat*rad
    var mean=Math.sin(phi)*Math.sin(orbit.dec)
    var swing=Math.cos(phi)*Math.cos(orbit.dec)
    var height=Math.asin(Math.max(-1,Math.min(1,mean+swing*Math.cos(hour))))/rad - orbit.threshold
    // Compress the local arc into the open sky of the right-hand window.
    // Circumpolar paths remain continuous at the lower culmination.
    var peak=90-Math.abs(loc.lat-orbit.dec/rad)-orbit.threshold
    var limit=(Math.sin(orbit.threshold*rad)-mean)/Math.max(1e-10,swing)
    var polar=1-smooth(-1,-.88,limit)
    var span=Math.acos(Math.max(-1,Math.min(1,limit)))
    var across=Math.sin(hour*.5)/Math.max(.15,Math.sin(.5*span))
    across=(1-polar)*Math.max(-1,Math.min(1,across))+polar*Math.sin(hour)
    var rise=Math.max(0,height)
    var lift=32.5*(1-Math.exp(-1.6*rise))+47*clamp(rise/Math.max(12,peak))
    return {phase:orbit.phase, altitude:height, hour:hour, x:1300+60*across*(loc.lat<0?-1:1), y:191.5-lift}
}

// Use the separate spring/summer/autumn snow cover only with an actual depth.
// The first centimetre forms patches, deeper snow fills in the landscape.
function seasonalCoverage(online, depthCm) {
    return online && depthCm>0 ? .19+.81*Math.pow(clamp(depthCm/6),.69) : 0
}

function weatherLabel(code, labels) {
    if (!valid(code)) return labels.noData
    if (code===0) return labels.clear
    if (code===1) return labels.fair
    if (code===2) return labels.cloudy
    if (code===3) return labels.overcast
    if (code===45 || code===48) return labels.fog
    if (code===56 || code===57 || code===66 || code===67) return code<=57 ? labels.iceDrizzle : labels.iceRain
    if (code>=51 && code<=55) return labels.drizzle
    if (code>=61 && code<=65) return code===65 ? labels.heavy : labels.rain
    if (code>=71 && code<=77 || code===85 || code===86) return labels.snow
    if (code>=80 && code<=82) return code===82 ? labels.heavy : labels.showers
    if (code>=95 && code<=99) return code===95 ? labels.storm : labels.hail
    return labels.noData
}
function groundDepth(data) {
    return data && valid(data.snow_depth) && data.snow_depth >= 0 ? 100*data.snow_depth : -1
}
